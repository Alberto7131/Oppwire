import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';

// A content script's module graph is fetched from web pages' context: any file it imports that is not listed in
// web_accessible_resources is refused by Chrome and the whole script silently never runs (this broke all extraction).
const manifest = JSON.parse(readFileSync(new URL('../manifest.json', import.meta.url), 'utf8'));
const patterns = manifest.web_accessible_resources.flatMap((r) => r.resources);
const covered = (path) => patterns.some((p) => (p.endsWith('/*') ? path.startsWith(p.slice(0, -1)) && !path.slice(p.length - 1).includes('/') : p.endsWith('/*.js') ? path.startsWith(p.slice(0, -4)) && path.endsWith('.js') : p === path));

function graph(entry, seen = new Set()) {
  if (seen.has(entry)) return seen;
  seen.add(entry);
  if (!entry.endsWith('.js')) return seen;
  const src = readFileSync(new URL(`../${entry}`, import.meta.url), 'utf8');
  for (const m of src.matchAll(/(?:from|import)\s+['"](\.[^'"]+)['"]/g)) {
    const dir = entry.split('/').slice(0, -1);
    const parts = [...dir];
    for (const seg of m[1].split('/')) { if (seg === '..') parts.pop(); else if (seg !== '.') parts.push(seg); }
    graph(parts.join('/'), seen);
  }
  return seen;
}

test('every module the content script imports is web accessible, and the manifest does not use a dynamic url', () => {
  const missing = [...graph('content/runner.js')].filter((f) => !covered(f));
  assert.deepEqual(missing, []);
  assert.ok(manifest.web_accessible_resources.every((r) => !r.use_dynamic_url), 'use_dynamic_url makes Chrome refuse the nested imports');
});

test('the content script loader entry itself is registered', () => {
  assert.deepEqual(manifest.content_scripts[0].js, ['content/loader.js']);
});
