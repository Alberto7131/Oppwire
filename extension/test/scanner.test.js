import assert from 'node:assert/strict';
import { beforeEach, test } from 'node:test';
import { JSDOM } from 'jsdom';
import { createScanner } from '../content/scanner.js';

class FakeIO {
  static last;
  constructor(cb) { this.cb = cb; this.targets = new Set(); this.disconnected = false; FakeIO.last = this; }
  observe(n) { this.targets.add(n); }
  disconnect() { this.disconnected = true; }
  view(node, extra = {}) { this.cb([{ target: node, isIntersecting: true, intersectionRatio: 1, intersectionRect: { height: 500 }, ...extra }]); }
}
class FakeMO {
  static last;
  constructor(cb) { this.cb = cb; this.disconnected = false; FakeMO.last = this; }
  observe() {}
  disconnect() { this.disconnected = true; }
}

let doc, frames, timers, sent, parsed;
const raf = (fn) => frames.push(fn);
const runFrames = () => { while (frames.length) frames.shift()(); };
const later = (fn) => timers.push(fn);
const extractor = {
  siteId: 'x', version: '1',
  findPostNodes: (root) => [...root.querySelectorAll('article')],
  parse(node) { parsed.push(node.id); return node.dataset.bad ? null : { source: 'x', native_id: node.id, extractor_version: '1' }; },
};
const add = (id, attrs = '') => { doc.body.insertAdjacentHTML('beforeend', `<article id="${id}" ${attrs}></article>`); return doc.getElementById(id); };
const make = () => createScanner({ extractor, root: doc.body, send: (p) => sent.push(...p), IO: FakeIO, MO: FakeMO, raf, later });

beforeEach(() => { doc = new JSDOM('<body></body>').window.document; frames = []; timers = []; sent = []; parsed = []; });

test('observes nodes but parses nothing until they are scrolled into view', () => {
  add('a'); add('b');
  make();
  assert.equal(FakeIO.last.targets.size, 2);
  runFrames();
  assert.deepEqual(parsed, []);
  assert.deepEqual(sent, []);
});

test('parses a node once it is viewed, and never re-sends it', () => {
  const a = add('a');
  make();
  FakeIO.last.view(a); runFrames();
  FakeIO.last.view(a); runFrames();
  assert.deepEqual(sent.map((p) => p.native_id), ['a']);
});

test('ignores barely-visible nodes', () => {
  const a = add('a');
  make();
  FakeIO.last.view(a, { intersectionRatio: 0.05, intersectionRect: { height: 20 } }); runFrames();
  FakeIO.last.cb([{ target: a, isIntersecting: false, intersectionRatio: 0, intersectionRect: { height: 0 } }]); runFrames();
  assert.deepEqual(parsed, []);
});

test('a tall post counts as viewed by visible height even if the ratio is small', () => {
  const a = add('a');
  make();
  FakeIO.last.view(a, { intersectionRatio: 0.1, intersectionRect: { height: 400 } }); runFrames();
  assert.equal(sent.length, 1);
});

test('picks up nodes added later via the mutation observer, batched in one frame', () => {
  make();
  const a = add('a'); const b = add('b');
  FakeMO.last.cb(); FakeMO.last.cb();
  assert.equal(frames.length, 1, 'multiple mutations coalesce into one scan frame');
  runFrames();
  assert.equal(FakeIO.last.targets.size, 2);
  FakeIO.last.cb([{ target: a, isIntersecting: true, intersectionRatio: 1, intersectionRect: { height: 500 } },
                  { target: b, isIntersecting: true, intersectionRatio: 1, intersectionRect: { height: 500 } }]);
  assert.equal(frames.length, 1, 'both reads happen in a single frame');
  runFrames();
  assert.equal(sent.length, 2);
});

test('retries an unhydrated node up to 3 times then gives up', () => {
  const a = add('a', 'data-bad="1"');
  make();
  FakeIO.last.view(a); runFrames();
  for (let i = 0; i < 5; i++) { timers.splice(0).forEach((t) => t()); runFrames(); }
  assert.equal(parsed.length, 3);
  assert.deepEqual(sent, []);
});

test('a throwing extractor does not escape', () => {
  const a = add('a');
  createScanner({ extractor: { ...extractor, parse() { throw new Error('selector broke'); } }, root: doc.body, send: () => {}, IO: FakeIO, MO: FakeMO, raf, later });
  FakeIO.last.view(a);
  assert.doesNotThrow(runFrames);
});

test('skips nodes removed from the DOM before the frame runs', () => {
  const a = add('a');
  make();
  FakeIO.last.view(a);
  a.remove();
  runFrames();
  assert.deepEqual(parsed, []);
});

test('stop() disconnects both observers', () => {
  make().stop();
  assert.ok(FakeIO.last.disconnected && FakeMO.last.disconnected);
});
