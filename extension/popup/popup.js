import { checkHealth, pair, unpair } from '../lib/api.js';
import { flush, queuedCount } from '../lib/queue.js';
import { SITES, getSettings, getStatus, getToken, setSettings } from '../lib/settings.js';

const $ = (id) => document.getElementById(id);
const refreshBadge = () => chrome.runtime.sendMessage({ type: 'refresh' }).catch(() => {});

async function render() {
  const [token, status, settings, queued, health] = await Promise.all([getToken(), getStatus(), getSettings(), queuedCount(), checkHealth()]);
  $('port').value = settings.port;
  $('queued').textContent = queued;
  $('pair-section').hidden = !!token && !status.authFailed;
  $('unpair').disabled = !token;
  let text; let cls = 'bad';
  if (!health.ok) text = `Backend not reachable on port ${settings.port} (${health.error}). Is the Oppwire app running?`;
  else if (!token) text = 'Backend is up, but this browser is not paired.';
  else if (status.authFailed) text = 'Backend rejected this browser (revoked?). Pair again.';
  else { text = `Connected${status.lastFlushAt ? `, last sync ${new Date(status.lastFlushAt).toLocaleTimeString()}` : ''}.`; cls = 'ok'; }
  $('status').textContent = text;
  $('status').className = cls;
  $('sites').replaceChildren(...SITES.map((s) => {
    const label = document.createElement('label');
    const box = document.createElement('input');
    box.type = 'checkbox';
    box.checked = settings.sites[s];
    box.addEventListener('change', () => setSettings({ sites: { [s]: box.checked } }));
    label.append(box, ` ${s}`);
    return label;
  }));
}

$('save-port').addEventListener('click', async () => {
  const port = Number($('port').value);
  if (Number.isInteger(port) && port >= 1024 && port <= 65535) { await setSettings({ port }); await render(); }
});
$('pair').addEventListener('click', async () => {
  $('pair-msg').textContent = '';
  try { await pair($('code').value); $('code').value = ''; await refreshBadge(); } catch (e) { $('pair-msg').textContent = e.message; }
  await render();
});
$('flush').addEventListener('click', async () => { await flush({ force: true }); await refreshBadge(); await render(); });
$('unpair').addEventListener('click', async () => { await unpair(); await refreshBadge(); await render(); });

render();
setInterval(render, 5000);
