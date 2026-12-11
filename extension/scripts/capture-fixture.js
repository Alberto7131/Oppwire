/**
 * Saves the current page as a scrubbed HTML fixture. Run it in the page's DevTools console
 * (paste the file), then move the download to extension/test/fixtures/<site>/<name>.html.
 *
 * Scripts, styles, forms' values and meta/link tags are removed. Post text, names and URLs from YOUR feed
 * stay in the file: review it and replace anything private before committing.
 */
(() => {
  const doc = document.documentElement.cloneNode(true);
  doc.querySelectorAll('script, noscript, style, link, meta, iframe, svg, template').forEach((n) => n.remove());
  doc.querySelectorAll('input, textarea').forEach((n) => { n.removeAttribute('value'); n.textContent = ''; });
  doc.querySelectorAll('*').forEach((n) => {
    for (const a of [...n.attributes]) if (/^on/i.test(a.name) || a.name === 'nonce' || a.name === 'style') n.removeAttribute(a.name);
  });
  const html = `<!doctype html>\n<!-- captured ${new Date().toISOString()} from ${location.origin}${location.pathname} -->\n${doc.outerHTML}`;
  const a = Object.assign(document.createElement('a'), {
    href: URL.createObjectURL(new Blob([html], { type: 'text/html' })),
    download: `${location.hostname.replace(/^www\./, '')}-${Date.now()}.html`,
  });
  document.body.append(a);
  a.click();
  a.remove();
  console.log(`saved ${html.length} bytes`);
})();
