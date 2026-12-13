// Drives scrolling in the window the scheduler opened; parsing stays in scanner.js. Never solves or bypasses
// a login wall or captcha: it detects them and stops.
export const SPEED_PROFILES = {
  slow: { step: [0.5, 0.7], wait: [2200, 4200] },
  normal: { step: [0.6, 0.8], wait: [1200, 2600] },
  fast: { step: [0.7, 0.9], wait: [600, 1400] },
}; // step is a fraction of the viewport (always < 1 so every post passes through view), wait is ms

const CAPTCHA_URL = /captcha|challenge|checkpoint|\/sorry\//i;
const CAPTCHA_DOM = 'iframe[src*="captcha" i], iframe[src*="recaptcha" i], iframe[src*="hcaptcha" i], #captcha, [data-testid="ocfEnterTextTextInput"]';
const LOGIN_URL = { x: /\/(i\/flow\/)?login/i, instagram: /\/accounts\/login/i, linkedin: /\/(login|authwall|uas\/login)/i, youtube: /accounts\.google\.com/i };
// shortcut: login-wall DOM markers are best effort and can drift with site redesigns, update when a run mislabels a stop
const LOGIN_DOM = { x: '[data-testid="loginButton"]', instagram: 'input[name="username"]', linkedin: 'form.login__form, .authwall-join-form', youtube: 'a[href*="accounts.google.com/ServiceLogin"]' };

/** Returns a stop reason if the page is a login wall or a captcha/challenge, else null. */
export function detectBlock(site, loc, doc) {
  if (CAPTCHA_URL.test(loc.pathname + loc.search) || doc.querySelector(CAPTCHA_DOM)) return 'captcha or challenge detected';
  if (LOGIN_URL[site]?.test(loc.href) || (site !== 'youtube' && doc.querySelector(LOGIN_DOM[site]))) return 'logged out';
  return null;
}

export function createAutoScroller({
  site, target, speed = 'normal', getSeen, finish,
  win = window, doc = document, sleep = (ms) => new Promise((r) => setTimeout(r, ms)),
  rand = Math.random, now = Date.now, maxStalls = 8, maxSteps = 600, userIdleMs = 15_000,
}) {
  const profile = SPEED_PROFILES[speed] ?? SPEED_PROFILES.normal;
  const between = ([a, b]) => a + rand() * (b - a);
  let collected = 0;
  let stopped = false;
  let lastUser = -Infinity;

  // Our own scrollBy never fires wheel/key/mouse events, so a trusted one means a person took over.
  const onUser = (e) => { if (e.isTrusted) lastUser = now(); };
  const EVENTS = ['wheel', 'keydown', 'mousedown', 'touchstart'];
  EVENTS.forEach((n) => win.addEventListener(n, onUser, { capture: true, passive: true }));

  const end = (reason) => {
    if (stopped) return;
    stopped = true;
    EVENTS.forEach((n) => win.removeEventListener(n, onUser, { capture: true }));
    finish(reason, collected);
  };

  async function loop() {
    let stalls = 0; let steps = 0;
    let lastSeen = getSeen(); let lastHeight = 0;
    while (!stopped) {
      // Paused: a person is using this window, or it is hidden (rendering, and so lazy loading, is frozen).
      if (now() - lastUser < userIdleMs || doc.hidden) { await sleep(1000); continue; }
      const block = detectBlock(site, win.location, doc);
      if (block) return end(block);
      if (collected >= target) return end('target reached');
      if (steps++ >= maxSteps) return end('step limit reached');
      win.scrollBy({ top: Math.round(between(profile.step) * win.innerHeight) });
      await sleep(between(profile.wait));
      const seen = getSeen(); const height = doc.scrollingElement?.scrollHeight ?? 0;
      if (seen > lastSeen || height > lastHeight) {
        stalls = 0; lastSeen = seen; lastHeight = height;
        await sleep(between([300, 800])); // new content arrived: let it settle and be parsed
      } else if (++stalls >= maxStalls) return end('end of feed or no new posts');
    }
  }

  return {
    onCollected(n) { collected = n; },
    status: () => (stopped ? 'stopped' : now() - lastUser < userIdleMs || doc.hidden ? 'paused' : 'running'),
    collected: () => collected,
    start() { loop().catch((e) => end(`error: ${e?.message ?? e}`)); },
    stop(reason) { end(reason); },
  };
}
