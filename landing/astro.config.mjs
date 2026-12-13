import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

// The Pages workflow sets SITE and BASE; locally the site is served from "/".
export default defineConfig({
  site: process.env.SITE || 'https://chethanyadav456.github.io',
  base: process.env.BASE || '/',
  build: { inlineStylesheets: 'always' },
  vite: {
    plugins: [tailwindcss()],
    // The dev server only serves this folder by default; the theme lives in the app.
    server: { fs: { allow: ['.', '../app/src/styles'] } },
  },
});
