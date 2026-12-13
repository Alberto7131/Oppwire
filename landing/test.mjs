// Smoke check on the built page: run `npm run build` first.
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';

const html = readFileSync('dist/index.html', 'utf8');
const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) assert(ids.has(id), `broken anchor #${id}`);
for (const f of ['og.png', 'logo.svg', 'logo-light.svg', 'favicon.svg', 'sitemap.xml', 'robots.txt']) assert(existsSync(`dist/${f}`), `missing ${f}`);
assert(html.includes('/oppwire/releases/latest'), 'download link missing');
assert(!html.includes('<OWNER>') && !html.includes('undefined'), 'unfilled value in page');
assert(!html.includes(String.fromCharCode(0x2014)), 'em dash in copy');
assert.equal((html.match(/<h1/g) ?? []).length, 1, 'expected one h1');
console.log('ok');
