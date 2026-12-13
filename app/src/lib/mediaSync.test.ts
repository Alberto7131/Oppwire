import assert from 'node:assert/strict';
import { test } from 'node:test';
import type { MediaSettings, MediaView } from '../data/types';
import { mediaSync } from './mediaSync.ts';

const settings: MediaSettings = { images: true, reader: 'tesseract', captions: true, speech: true, cookie_browser: 'none', max_ai_images_per_hour: 30, blocked_authors: [] };

function server(delays: number[] = []) {
  let stored = settings;
  const puts: MediaSettings[] = [];
  const view = (): MediaView => ({ settings: stored, tools: { tesseract: true }, ai_reading: false, last_error: null });
  const sleep = () => new Promise((r) => setTimeout(r, delays.shift() ?? 0));
  const api = mediaSync(
    async () => { const v = view(); await sleep(); return v; },
    async (s) => { await sleep(); puts.push(s); stored = s; return view(); },
  );
  return { api, puts, stored: () => stored };
}

test('overlapping updates keep each other even when the first is slow', async () => {
  const s = server([5, 20, 0, 0]);
  await Promise.all([s.api.update({ blocked_authors: ['old'] }), s.api.update({ blocked_authors: ['old', 'new'] }), s.api.update({ reader: 'ai' })]);
  assert.deepEqual(s.stored(), { ...settings, reader: 'ai', blocked_authors: ['old', 'new'] });
});

test('nothing is written when nothing changes', async () => {
  const s = server();
  await s.api.update({ blocked_authors: [] });
  assert.equal(s.puts.length, 0);
});

test('a read waits for the writes before it', async () => {
  const s = server([10, 10]);
  void s.api.update({ images: false });
  assert.equal((await s.api.read()).settings.images, false);
});

test('a failed write does not block the next one', async () => {
  let fail = true;
  const api = mediaSync(
    async () => ({ settings, tools: { tesseract: true }, ai_reading: false, last_error: null }),
    async (next) => { if (fail) { fail = false; throw new Error('offline'); } return { settings: next, tools: { tesseract: true }, ai_reading: false, last_error: null }; },
  );
  await assert.rejects(api.update({ images: false }));
  assert.equal((await api.update({ images: false })).settings.images, false);
});
