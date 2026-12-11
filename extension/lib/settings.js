// All durable state lives in chrome.storage.local. No module-level mutable state anywhere in the extension.
export const SITES = ['instagram', 'linkedin', 'x', 'youtube'];
export const DEFAULT_PORT = 47821;
const store = () => globalThis.chrome.storage.local;

export async function getSettings() {
  const { settings = {} } = await store().get('settings');
  const sites = Object.fromEntries(SITES.map((s) => [s, settings.sites?.[s] ?? true]));
  return { port: settings.port ?? DEFAULT_PORT, sites };
}

export async function setSettings(patch) {
  const cur = await getSettings();
  const next = { ...cur, ...patch, sites: { ...cur.sites, ...patch.sites } };
  await store().set({ settings: next });
  return next;
}

export async function getToken() {
  return (await store().get('token')).token ?? null;
}
export const setToken = (token) => store().set({ token });
export const clearToken = () => store().remove('token');

const STATUS_DEFAULT = { backend: 'unknown', failures: 0, backoffUntil: 0, lastError: null, lastFlushAt: null, authFailed: false };
export async function getStatus() {
  return { ...STATUS_DEFAULT, ...(await store().get('status')).status };
}
export async function setStatus(patch) {
  const next = { ...(await getStatus()), ...patch };
  await store().set({ status: next });
  return next;
}
