import { extractorForHost } from '../extractors/index.js';
import { getSettings } from '../lib/settings.js';
import { createScanner } from './scanner.js';

const extractor = extractorForHost(location.hostname);
let scanner = null; // content-script-local only; the page can be reloaded at any time

async function sync() {
  const enabled = (await getSettings()).sites[extractor.siteId];
  if (enabled && !scanner) {
    scanner = createScanner({
      extractor,
      root: document.body,
      send: (posts) => chrome.runtime.sendMessage({ type: 'posts', posts }).catch(() => {}),
    });
  } else if (!enabled && scanner) {
    scanner.stop();
    scanner = null;
  }
}

if (extractor) {
  sync();
  chrome.storage.onChanged.addListener((c) => { if (c.settings) sync(); });
}
