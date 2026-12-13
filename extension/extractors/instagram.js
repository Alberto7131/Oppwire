import selectors from './instagram.selectors.json' with { type: 'json' };
import { abs, first, iso, makePost, outermost, readText } from './common.js';

export const extractor = {
  siteId: 'instagram',
  version: '2',
  findPostNodes: (root) => outermost([...root.querySelectorAll(selectors.postNode)]),
  parse(node) {
    const link = first(node, selectors.permalink);
    const m = link?.getAttribute('href')?.match(new RegExp(selectors.permalinkPattern));
    if (!m) return null; // sponsored units and suggestion carousels have no permalink
    // Posts have no <header>: the author is the first profile link with visible text (avatar links have none).
    const profile = new RegExp(selectors.profilePattern);
    const author = [...node.querySelectorAll(selectors.authorLink)]
      .find((l) => profile.test(l.getAttribute('href')) && l.textContent.trim()); // textContent skips img alt
    const name = readText(author);
    // Instagram's class names are generated; the caption is reliably the longest text run that is not the name.
    const text = [...node.querySelectorAll(selectors.caption)]
      .map(readText)
      .filter((t) => t !== name)
      .sort((a, b) => b.length - a.length)[0] ?? '';
    const url = abs(link.getAttribute('href'), node);
    const video = first(node, selectors.video);
    const hasVideo = video || m[0].startsWith('/reel/'); // the backend reads videos from the post link, not this url
    return makePost(extractor, {
      native_id: m[1],
      author: name,
      author_url: abs(author?.getAttribute('href'), node),
      text,
      media: [
        ...[...node.querySelectorAll(selectors.image)].map((i) => ({ type: 'image', url: abs(i.getAttribute('src'), node) })),
        ...(hasVideo ? [{ type: 'video', url: abs(video?.getAttribute('poster'), node) ?? url }] : []),
      ].filter((x) => x.url),
      url,
      posted_at: iso(first(node, selectors.time)?.getAttribute('datetime')),
    });
  },
};
