import { getSettings, setStatus } from './settings.js';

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
