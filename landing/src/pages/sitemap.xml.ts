import type { APIRoute } from 'astro';
import { docs } from '../content/site';

export const GET: APIRoute = ({ site }) => {
  const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
  const paths = ['', 'privacy/', 'terms/', 'cookies/', 'disclaimer/', ...docs.groups.flatMap((g) => g.pages.map((p) => (p.slug ? `docs/${p.slug}/` : 'docs/')))];
  const urls = paths.map((p) => `<url><loc>${new URL(base + p, site).href}</loc></url>`).join('');
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls}</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
