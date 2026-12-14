import assert from 'node:assert/strict';
import { test } from 'node:test';
import { installUpdate, showUpdate } from './update.ts';

const run = async (failAt?: string) => {
  const log: string[] = [];
  const step = (name: string) => async () => { log.push(name); if (name === failAt) throw new Error(name); };
  const done = installUpdate({ download: step('download'), install: step('install') }, { stop: step('stop'), start: step('start') });
  await done.catch((e: Error) => log.push(`failed:${e.message}`));
  return log;
};

test('downloads first, stops the backend only to install', async () => assert.deepEqual(await run(), ['download', 'stop', 'install']));
test('a failed download leaves the backend running', async () => assert.deepEqual(await run('download'), ['download', 'failed:download']));
test('a failed install starts the backend again', async () => assert.deepEqual(await run('install'), ['download', 'stop', 'install', 'start', 'failed:install']));

test('only a lost backend outranks the update banner, and nothing does while installing', () => {
  assert.equal(showUpdate('0.2.0', false, false), true); // a broken extractor must not hide the release that fixes it
  assert.equal(showUpdate('0.2.0', false, true), false);
  assert.equal(showUpdate('0.2.0', true, true), true);
  assert.equal(showUpdate(null, false, false), false);
});
