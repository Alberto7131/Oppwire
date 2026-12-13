// The one pairing flow: a stable per-install instance id, pair / unpair, and the headers every backend request carries.
import { clearToken, getSettings, getToken, setStatus, setToken } from './settings.js';

const lock = (fn) => (globalThis.navigator?.locks ? navigator.locks.request('oppwire-instance', fn) : fn());

/** Generated once per extension install (so once per browser profile) and kept in chrome.storage.local. */
export function getInstanceId() {
  return lock(async () => {
    const store = globalThis.chrome.storage.local;
    const { instanceId } = await store.get('instanceId');
    if (instanceId) return instanceId;
    const id = crypto.randomUUID();
    await store.set({ instanceId: id });
    return id;
  });
}

export async function authHeaders() {
  return { authorization: `Bearer ${await getToken()}`, 'x-oppwire-instance': await getInstanceId() };
}

export function browserName() {
  const brands = (navigator.userAgentData?.brands ?? []).map((b) => b.brand);
  for (const name of ['Microsoft Edge', 'Brave', 'Opera', 'Vivaldi']) if (brands.includes(name)) return name.replace('Microsoft ', '');
  return /Firefox/.test(navigator.userAgent) ? 'Firefox' : 'Chrome';
}

export async function pair(code, profileLabel, fetchImpl = globalThis.fetch.bind(globalThis)) {
  const { port } = await getSettings();
  const instance = await getInstanceId();
  const r = await fetchImpl(`http://127.0.0.1:${port}/pair`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      code: code.trim(), extension_instance_id: instance, browser: browserName(),
      profile_label: profileLabel?.trim() || `Profile ${instance.slice(0, 4)}`,
    }),
  });
  if (!r.ok) {
    const msg = r.status === 409 ? 'This browser profile is already paired.' : r.status === 429 ? 'Too many wrong codes, wait a minute.'
      : r.status === 400 ? 'Invalid or expired code.' : `Pairing failed (${r.status}).`;
    throw new Error(msg);
  }
  await setToken((await r.json()).token);
  await setStatus({ authFailed: false, failures: 0, backoffUntil: 0, lastError: null });
}

/** Tells the backend first so this profile can pair again; always clears the local token even if the backend is down. */
export async function unpair(fetchImpl = globalThis.fetch.bind(globalThis)) {
  try {
    const { port } = await getSettings();
    if (await getToken()) await fetchImpl(`http://127.0.0.1:${port}/unpair`, { method: 'POST', headers: await authHeaders() });
  } catch { /* backend unreachable: the app's Unpair button can still release this profile */ }
  await clearToken();
}
