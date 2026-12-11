// Content scripts cannot be ES modules; this classic script loads the module graph.
import(chrome.runtime.getURL('content/runner.js'));
