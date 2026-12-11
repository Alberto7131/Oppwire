import selectors from './youtube.selectors.json' with { type: 'json' };
import { abs, first, makePost, outermost, readText } from './common.js';

export const extractor = {
  siteId: 'youtube',
  version: '1',
  findPostNodes: (root) => outermost([...root.querySelectorAll(selectors.postNode)]),
  parse(node) {
    const link = [...node.querySelectorAll(selectors.link)].find((a) => new RegExp(selectors.idPattern).test(a.getAttribute('href') ?? ''));
    const m = link?.getAttribute('href').match(new RegExp(selectors.idPattern));
    if (!m) return null; // ads, shelves, channel cards
    const titleEl = first(node, selectors.title);
    const title = readText(titleEl) || titleEl?.getAttribute('title') || '';
    const snippet = readText(first(node, selectors.snippet));
    const channel = first(node, selectors.channel);
    return makePost(extractor, {
      native_id: m[1],
      author: readText(channel),
      author_url: abs(channel?.getAttribute('href'), node),
      text: [title, snippet].filter(Boolean).join('\n'),
      media: [{ type: 'image', url: `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` }],
      url: abs(`/watch?v=${m[1]}`, node),
    });
  },
};
