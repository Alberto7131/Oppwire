import { checkHealth } from '../lib/api.js';
import { trace } from '../lib/log.js';
import { getInstanceId } from '../lib/pairing.js';
import { FLUSH_THRESHOLD, enqueue, flush, queuedCount } from '../lib/queue.js';
import { SITES, getStatus, getToken } from '../lib/settings.js';
import * as auto from './scheduler.js';

// MV3: every listener is registered synchronously at top level; no state is kept in globals.
const ALARM = 'oppwire-flush';
const RED = '#d93025';
const GREEN = '#188038';

async function updateBadge() {
  const [n, token, status] = await Promise.all([queuedCount(), getToken(), getStatus()]);
  const bad = !token || status.authFailed || status.backend === 'down' || status.backend === 'error';
  await chrome.action.setBadgeText({ text: n > 999 ? '999+' : n ? String(n) : '' });
  await chrome.action.setBadgeBackgroundColor({ color: bad ? RED : GREEN });
  // Red with an empty count would be invisible, so show "!" when unpaired or broken and nothing is queued.
  if (bad && !n) await chrome.action.setBadgeText({ text: '!' });
}

async function ensureAlarm() {
  if (!(await chrome.alarms.get(ALARM))) await chrome.alarms.create(ALARM, { periodInMinutes: 1 });
}

async function runFlush(opts) {
  const result = await flush(opts);
  await updateBadge();
  return result;
}

const validPost = (p) => p && typeof p === 'object' && SITES.includes(p.source) && typeof p.native_id === 'string';

chrome.runtime.onInstalled.addListener(() => { getInstanceId(); ensureAlarm(); updateBadge(); auto.syncAlarms(); });
chrome.runtime.onStartup.addListener(() => { ensureAlarm(); updateBadge(); auto.onBrowserStart().then(auto.syncAlarms); });
chrome.alarms.onAlarm.addListener((a) => {
  if (a.name === ALARM) runFlush();
  else if (a.name === auto.RUN_ALARM || a.name === auto.STARTUP_ALARM) auto.startRun();
  else if (a.name === auto.TIMEOUT_ALARM) auto.onTimeout();
});
chrome.storage.onChanged.addListener((changes) => {
  if (changes.token || changes.status) updateBadge();
  if (changes.settings) auto.syncAlarms();
});
chrome.tabs.onRemoved.addListener(auto.onTabRemoved);

chrome.runtime.onMessage.addListener((msg, sender, respond) => {
  if (sender.id !== chrome.runtime.id) return false;
  (async () => {
    if (msg?.type === 'posts' && Array.isArray(msg.posts)) {
      await ensureAlarm(); // the worker may have been evicted and restarted by this very message
      const fresh = msg.posts.filter(validPost).slice(0, 200);
      trace('5 service worker received', { from: sender.tab?.url, posts: msg.posts.length, valid: fresh.length });
      const added = await enqueue(fresh);
      trace('6 queued', { added, duplicates: fresh.length - added });
      const collected = await auto.addCollected(sender.tab?.id, added); // null unless this is the Auto-Scroll tab
      if ((await queuedCount()) >= FLUSH_THRESHOLD) await runFlush();
      else await updateBadge();
      respond({ ok: true, added, collected });
    } else if (msg?.type === 'flush-now') {
      respond(await runFlush({ force: true }));
    } else if (msg?.type === 'auto-run') {
      respond(await auto.startRun());
    } else if (msg?.type === 'auto-stop') {
      respond(await auto.stopRun());
    } else if (msg?.type === 'auto-hello' && sender.tab) {
      respond(await auto.hello(sender.tab.id));
    } else if (msg?.type === 'auto-done' && sender.tab) {
      await auto.finishSite(sender.tab.id, String(msg.reason ?? 'stopped'), Number(msg.collected) || 0);
      respond({ ok: true });
    } else if (msg?.type === 'refresh') {
      await checkHealth();
      await updateBadge();
      respond({ ok: true });
    }
  })().catch((e) => respond({ ok: false, error: String(e?.message ?? e) }));
  return true; // async response
});

ensureAlarm();
