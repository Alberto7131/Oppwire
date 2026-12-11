import { extractor as instagram } from './instagram.js';
import { extractor as linkedin } from './linkedin.js';
import { extractor as x } from './x.js';
import { extractor as youtube } from './youtube.js';

export const extractors = { instagram, linkedin, x, youtube };

export function extractorForHost(hostname) {
  const h = hostname.toLowerCase();
  if (h === 'x.com') return x;
  if (h.endsWith('instagram.com')) return instagram;
  if (h.endsWith('linkedin.com')) return linkedin;
  if (h.endsWith('youtube.com')) return youtube;
  return null;
}
