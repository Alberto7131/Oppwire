import { clearToken, getSettings, setStatus, setToken } from './settings.js';

export async function checkHealth(fetchImpl = globalThis.fetch.bind(globalThis)) {
  const { port } = await getSettings();
  try {
    const r = await fetchImpl(`http://127.0.0.1:${port}/health`);
    await setStatus({ backend: r.ok ? 'ok' : 'error' });
    return r.ok ? { ok: true } : { ok: false, error: `HTTP ${r.status}` };
  } catch (e) {
    await setStatus({ backend: 'down' });
    return { ok: false, error: e?.message ?? 'unreachable' };
  }
}

export async function pair(code, fetchImpl = globalThis.fetch.bind(globalThis)) {
  const { port } = await getSettings();
  const r = await fetchImpl(`http://127.0.0.1:${port}/pair`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ code: code.trim(), device_name: `Chrome (${navigator.platform || 'unknown'})` }),
  });
  if (!r.ok) {
    const msg = r.status === 429 ? 'Too many wrong codes, wait a minute.' : r.status === 400 ? 'Invalid or expired code.' : `Pairing failed (${r.status}).`;
    throw new Error(msg);
  }
  await setToken((await r.json()).token);
  await setStatus({ authFailed: false, failures: 0, backoffUntil: 0, lastError: null });
}

export const unpair = () => clearToken();
