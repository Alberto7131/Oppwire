// Finds post nodes as the page grows and parses a node only after it has actually been scrolled into view.
// No scrolling, clicking or navigation is ever performed here.
const MAX_ATTEMPTS = 3;
const RETRY_MS = 1500;

export function createScanner({
  extractor, root, send,
  IO = IntersectionObserver, MO = MutationObserver,
  raf = requestAnimationFrame, later = setTimeout,
}) {
  const seen = new Set(); // in-page dedupe; the service worker keeps the durable one
  const observed = new WeakSet();
  const attempts = new WeakMap();
  const visible = new Set();
  let scanQueued = false;
  let parseQueued = false;

  const isViewed = (e) => e.isIntersecting && (e.intersectionRatio >= 0.3 || e.intersectionRect.height >= 300);

  const io = new IO((entries) => {
    for (const e of entries) if (isViewed(e)) visible.add(e.target);
    scheduleParse();
  }, { threshold: [0, 0.1, 0.3, 0.6] });

  function scheduleParse() {
    if (parseQueued || visible.size === 0) return;
    parseQueued = true;
    raf(() => { // all DOM reads for this frame happen together
      parseQueued = false;
      const batch = [...visible];
      visible.clear();
      const out = [];
      for (const node of batch) {
        if (!node.isConnected) continue;
        let post = null;
        try { post = extractor.parse(node); } catch { /* a broken selector must never break the host page */ }
        if (!post) {
          const n = (attempts.get(node) ?? 0) + 1;
          attempts.set(node, n);
          if (n < MAX_ATTEMPTS) later(() => { visible.add(node); scheduleParse(); }, RETRY_MS); // still hydrating
          continue;
        }
        const key = `${post.source}:${post.native_id}:${post.extractor_version}`;
        if (seen.has(key)) continue;
        seen.add(key);
        out.push(post);
      }
      if (out.length) send(out);
    });
  }

  function scan() {
    for (const node of extractor.findPostNodes(root)) {
      if (observed.has(node)) continue;
      observed.add(node);
      io.observe(node);
    }
  }

  const mo = new MO(() => {
    if (scanQueued) return;
    scanQueued = true;
    raf(() => { scanQueued = false; scan(); });
  });
  mo.observe(root, { childList: true, subtree: true });
  scan();

  return { stop() { mo.disconnect(); io.disconnect(); visible.clear(); } };
}
