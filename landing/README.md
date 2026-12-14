# Oppwire landing page

Astro + Tailwind CSS. Static output, no backend. Needs Node 22.12+.

```sh
cd landing
npm install
npm run dev       # http://localhost:4321
npm run build     # writes dist/
npm test          # smoke check on dist/
npm run preview
```

## Before you publish

The copy describes the finished, open-source v1. None of this is true in the repo today, so do it first:

- [ ] Make the GitHub repository public (until then the repo, download and licence links 404, and the stars badge shows an error)
- [ ] Publish a GitHub Release (the docs and app link to its `oppwire-extension.zip`)
- [ ] Turn on private vulnerability reporting (Settings, Code security); `SECURITY.md` depends on it
- [ ] Re-read the docs (`src/pages/docs/`) against the released app
- [ ] Ship what the page claims: media transcription and OCR, the in-house classifier and prioritisation, in-app alerts
- [ ] Set `WAITLIST_ACTION` (the form currently says the waitlist is not open)
- [ ] Re-check the FAQ answers on operating systems and unsigned builds

## Where to change things

| What | Where |
|---|---|
| Copy, sample alerts, FAQ | `src/content/site.ts` |
| Docs pages (Markdown) and their sidebar order | `src/pages/docs/`, `docs.groups` in `src/content/site.ts` |
| Repo owner, download and other links | `OWNER` and `links` in `src/content/site.ts` |
| Waitlist endpoint | `WAITLIST_ACTION` in `src/content/site.ts` |
| Colours, fonts, radii (dark and light) | `../app/src/styles/tokens.css`, shared with the app, so changes affect both |
| Card, chip and nav styles in the mockups | `../app/src/styles/bundle.css`, also shared |
| Tailwind colour names, page-only styles | `src/styles/global.css` |
| Logo and favicons | `public/logo.svg` (dark), `public/logo-light.svg`, `public/favicon.*` |
| Social preview image | `scripts/og.html`, re-render with the command at the top of the file (the headline is typed there too) |

LinkedIn's mark comes from `simple-icons` v13 (installed as `linkedin-icon`), because later versions removed it. Check LinkedIn's brand guidelines before launch.

## Deploy

**GitHub Pages:** in the repository settings set Pages > Source to "GitHub Actions", then run the "Deploy landing page" workflow from the Actions tab. It is manual on purpose. The workflow passes the right `SITE` and `BASE`.

**Cloudflare Pages:** root directory `landing`, build command `npm run build`, output `dist`, and set `SITE` to your domain (for example `https://oppwire.example`). The whole repository must be checked out, because the styles are imported from `../app`.

On a GitHub project site (served under `/Oppwire/`), crawlers ignore `robots.txt`, since they only read it at the domain root.
