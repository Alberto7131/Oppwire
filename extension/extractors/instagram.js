import selectors from './instagram.selectors.json' with { type: 'json' };
import { abs, first, iso, makePost, outermost, readText } from './common.js';

export const extractor = {
  siteId: 'instagram',
  version: '1',
  findPostNodes: (root) => outermost([...root.querySelectorAll(selectors.postNode)]),
  parse(node) {
    const link = first(node, selectors.permalink);
    const m = link?.getAttribute('href')?.match(new RegExp(selectors.permalinkPattern));
    if (!m) return null; // sponsored units and suggestion carousels have no permalink
    const inHeader = (el) => el.closest(selectors.header);
    // Instagram's class names are generated; the caption is reliably the longest non-header text run.
    const text = [...node.querySelectorAll(selectors.caption)]
      .filter((el) => !inHeader(el))
      .map(readText)
      .sort((a, b) => b.length - a.length)[0] ?? '';
    const author = first(node, selectors.authorLink);
    return makePost(extractor, {
      native_id: m[1],
      author: readText(author),
      author_url: abs(author?.getAttribute('href'), node),
      text,
      media: [...node.querySelectorAll(selectors.image)].filter((i) => !inHeader(i))
        .map((i) => ({ type: 'image', url: abs(i.getAttribute('src'), node) })).filter((x) => x.url),
      url: abs(link.getAttribute('href'), node),
      posted_at: iso(first(node, selectors.time)?.getAttribute('datetime')),
    });
  },
};
