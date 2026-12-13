import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { installChrome } from './helpers.js';

const data = installChrome();
const { setSettings } = await import('../lib/settings.js');
const sched = await import('../background/scheduler.js');

let opened, removed, alarms, nextTab;
beforeEach(async () => {
  for (const k of Object.keys(data)) delete data[k];
  opened = []; removed = []; alarms = new Map(); nextTab = 100;
  Object.assign(globalThis.chrome, {
    windows: {
      create: async ({ url }) => { opened.push(url); return { id: 7, tabs: [{ id: ++nextTab }] }; },
      remove: async (id) => removed.push(['window', id]),
    },
    tabs: { create: async ({ url }) => { opened.push(url); return { id: ++nextTab }; }, remove: async (id) => removed.push(['tab', id]) },
    alarms: {
      get: async (n) => alarms.get(n),
      create: async (n, o) => alarms.set(n, { name: n, ...o }),
      clear: async (n) => alarms.delete(n),
    },
  });
  await setSettings({ auto: { enabled: true, sites: { x: { enabled: true, target: 2 }, youtube: { enabled: true, target: 9 } } } });
});

test('refuses to start when Auto-Scroll is off or nothing is selected', async () => {
  await setSettings({ auto: { enabled: false } });
  assert.equal((await sched.startRun()).ok, false);
});

test('runs enabled platforms one after another in one window and records results', async () => {
  assert.equal((await sched.startRun()).ok, true);
  assert.deepEqual(opened, ['https://x.com/home']);
  assert.equal((await sched.startRun()).ok, false, 'no second run while one is active');

  assert.deepEqual(await sched.hello(999), { active: false }, 'other tabs are never driven');
  assert.deepEqual(await sched.hello(101), { active: true, target: 2, speed: 'normal', collected: 0 });
  assert.equal(await sched.addCollected(101, 2), 2);

  await sched.finishSite(101, 'target reached', 2);
  assert.deepEqual(opened.at(-1), 'https://www.youtube.com/');
  assert.deepEqual(removed, [['tab', 101]]);

  await sched.finishSite(102, 'logged out', 0);
  const run = await sched.getRun();
  assert.equal(run.state, 'done');
  assert.deepEqual(run.results.x, { collected: 2, status: 'done', reason: 'target reached' });
  assert.deepEqual(run.results.youtube, { collected: 0, status: 'stopped', reason: 'logged out' });
  assert.deepEqual(removed.at(-1), ['window', 7]);
});

test('stopRun ends the run, closes the window and records why', async () => {
  await sched.startRun();
  await sched.stopRun();
  const run = await sched.getRun();
  assert.equal(run.state, 'stopped');
  assert.equal(run.reason, 'stopped by user');
  assert.deepEqual(removed.at(-1), ['window', 7]);
});

test('the periodic alarm follows the settings and is not reset by unrelated changes', async () => {
  await setSettings({ auto: { everyHours: 6 } });
  await sched.syncAlarms();
  assert.equal(alarms.get(sched.RUN_ALARM).periodInMinutes, 360);
  alarms.get(sched.RUN_ALARM).marker = 1;
  await sched.syncAlarms();
  assert.equal(alarms.get(sched.RUN_ALARM).marker, 1);
  await setSettings({ auto: { everyHours: 0 } });
  await sched.syncAlarms();
  assert.equal(alarms.has(sched.RUN_ALARM), false);
});

test('a "running" state left over from a previous browser session is cleared on start', async () => {
  await sched.startRun();
  await sched.onBrowserStart();
  assert.equal((await sched.getRun()).state, 'stopped');
});
