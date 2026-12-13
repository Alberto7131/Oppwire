// Content scripts cannot be ES modules; this classic script loads the module graph.
import(chrome.runtime.getURL('content/runner.js')).catch((e) => console.error('[oppwire] content runner failed to load', e));
