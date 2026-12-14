import assert from 'node:assert/strict';
import { test } from 'node:test';
import { installUpdate } from './update.ts';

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
