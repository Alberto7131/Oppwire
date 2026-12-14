---
layout: ../../layouts/Docs.astro
title: Architecture and development
description: How Oppwire is built and how to work on it.
---

# Architecture and development

## Architecture

| Folder | What it is |
| --- | --- |
| `app/` | Tauri 2 desktop app, React and Vite |
| `backend/` | Python 3.12, FastAPI, SQLAlchemy, SQLite. Runs as a Tauri sidecar |
| `extension/` | Manifest V3 extension, plain JavaScript |
| `landing/` | This website, Astro |

The extension pairs once, then posts batches to the backend. Background workers read media and classify. The app reads results over the local API.

## Run it

```sh
cd app && npm install
npm run sidecar   # builds the backend binary the app needs
npm run dev
```

## Test it

```sh
cd backend && uv run pytest
cd app && npm test
cd extension && npm test
```

## Contribute

Read [CONTRIBUTING.md](https://github.com/chethanyadav456/oppwire/blob/main/CONTRIBUTING.md) first. A broken site extractor, under `extension/extractors/`, is a good first fix.
