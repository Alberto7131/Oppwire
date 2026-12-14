<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logo/oppwire-horizontal-on-dark.svg">
    <img src="assets/logo/oppwire-horizontal.svg" alt="Oppwire" width="360">
  </picture>
</h1>

<p align="center"><strong>Your feeds, filtered into opportunities.</strong></p>

> 🚧 Early development: not ready for general use. The browser extension, local backend and desktop UI exist and run together, and the desktop screens read real data, but nothing is packaged for release. Sections marked *planned* are not built yet.

Oppwire is a self-hosted desktop app that reads your social feeds and turns them into a categorised, prioritised stream of the events, opportunities and new ideas you would otherwise miss.

## Screenshots

The app running with its built-in sample data.

<p><img src="assets/screenshots/feed.png" alt="Feed with a post open in the detail panel, showing its deadline and why it matched"></p>

<table>
  <tr>
    <td width="50%"><img src="assets/screenshots/today.png" alt="Today screen: posts that need attention, sorted by deadline"></td>
    <td width="50%"><img src="assets/screenshots/calendar.png" alt="Calendar month view with event and opportunity deadlines"></td>
  </tr>
  <tr>
    <td width="50%"><img src="assets/screenshots/sources.png" alt="Sources and Sync screen with the four sources and paired browsers"></td>
    <td width="50%"><img src="assets/screenshots/ai-settings.png" alt="AI Settings screen with provider choices and image text reading"></td>
  </tr>
</table>

## Why Oppwire

Useful information is buried in noisy feeds. It is spread across platforms, hidden in videos and images, and repeated in slightly different forms. Keeping up means doomscrolling, or checking several news sites and blogs by hand.

Oppwire will do that reading for you, on your own machine, and show you what matters and why. It only informs: no application tracking, no automatic actions.

## What works today

- Chrome extension (Manifest V3) that reads posts as you scroll Instagram, LinkedIn, X and YouTube, queues them offline and sends them to the local backend
- One-time pairing code to link the extension to the desktop app; devices can be revoked
- Local backend (FastAPI + SQLite) that ingests posts and classifies them as opportunity, event, concept, news or noise, with a priority from 1 to 5
- Its own classifier: a multilingual embedding model on your machine (about 120 MB, downloaded on first run) under keyword rules for promos, deadlines and urgency. It learns categories from your corrections, and once you have kept and dismissed five posts each it moves similar ones up or down a step
- Reads the text in post images with Tesseract (install it yourself, `brew install tesseract` on macOS) or your AI provider, then classifies the post with it
- Reads video posts: YouTube captions, otherwise speech transcribed on your machine with faster-whisper (videos up to 15 minutes; the model is downloaded on first use)
- Pluggable classifier: off, built-in rules, Claude Code CLI, Anthropic API, OpenAI-compatible API or Ollama. API keys are kept in the OS keychain
- Tauri desktop app (React + Vite) with Today, Feed, Calendar, Sources, AI Settings and Preferences screens, a command palette and keyboard shortcuts

## Features (planned)

- Collects posts from your own feeds (YouTube, Instagram, LinkedIn, X in v1)
- Categorises items as events, opportunities or new concepts
- Ranks them with a tunable priority score and a visible "why this ranks here" breakdown
- Merges the same item seen on different platforms
- Extracts text from relevant videos and images (transcripts and OCR)
- Concept radar for new ideas that keep showing up
- Search, labelling and preferences
- Desktop notifications above a threshold you set
- Works without an LLM; an optional LLM plugin is planned for nicer summaries

## How it works (planned)

This is the target design. Today collection is done by the browser extension and classification by the pluggable layer above; image text, YouTube captions and speech transcription are built, as are local embeddings and the feedback-trained classifier; deduplication, entity extraction, extractive summaries and on-screen text from video frames are not.

```mermaid
flowchart LR
    subgraph Sources
        YT[YouTube]
        IG[Instagram]
        LI[LinkedIn]
        X[X]
    end

    subgraph Media["Media pipeline (relevant media only)"]
        CAP[YouTube captions first]
        STT[faster-whisper]
        OCR[Tesseract OCR]
    end

    subgraph Engine["Engine (no LLM required)"]
        NORM[Normalise + dedupe]
        ENT[Entity extraction<br/>rules + GLiNER]
        EMB[Local embeddings]
        CLS[Classifier on the embeddings]
        PRI[Priority score]
        SUM[Extractive summary]
    end

    DB[(SQLite<br/>sqlite-vec + FTS5)]
    APP[Tauri app<br/>feed, categories, radar,<br/>search, notifications]

    Sources --> Media --> NORM --> ENT --> EMB --> CLS --> PRI --> SUM --> DB --> APP
    Sources --> NORM
```

1. **Collect** posts from your feeds.
2. **Media to text**, only for relevant media. YouTube captions are used first when available. Otherwise audio is transcribed with faster-whisper, and on-screen text from video frames and image posts is read with Tesseract, using ffmpeg and yt-dlp.
3. **Engine**, with no LLM required:
   - normalise and deduplicate
   - extract entities with rules (URLs, dates, deadlines, hashtags, mentions) and GLiNER with custom labels
   - compute local embeddings for relevance to your interests, clustering and the concept radar
   - classify with a small model on top of the embeddings, trained on your corrections and feedback (built)
   - score priority from relevance, urgency, trust, novelty and feedback, using a weighted formula you can tune
   - write extractive summaries
4. **Show** everything in the app: ranked feed, categories, concept radar, search, labelling, preferences, and desktop notifications above your threshold.

## Privacy

- Local-first: everything runs on your own machine.
- No Oppwire server, no account. The backend listens on `127.0.0.1` only and accepts requests only from the paired extension and the app.
- Your logged-in sessions stay in your own browser.
- The classifier is off by default. If you turn it on, you choose a local option (built-in rules, Ollama, Claude Code CLI) or your own API key. With a hosted provider, post text is sent to that provider. The core never depends on it.
- Models (classifier and speech) are downloaded from Hugging Face the first time they are needed. Your posts and feedback are not sent with them.
- A released build asks GitHub at start whether there is a newer version. It installs nothing until you click.

## Sources

| Source | Collection method | Status |
| --- | --- | --- |
| YouTube | Browser extension (Data API + captions planned) | Extractor built |
| Instagram | Browser extension | Extractor built |
| LinkedIn | Browser extension | Extractor built |
| X | Browser extension | Extractor built |
| Telegram | To be decided | Planned later |
| Discord | To be decided | Planned later |
| Email newsletters | To be decided | Planned later |
| Opportunity sites (Devfolio, Unstop, Luma) | To be decided | Planned later |

Not planned for v1: WhatsApp, application tracker, multi-user or sync, alerts outside the app.

## Tech stack

Built:

- **Desktop app:** Tauri 2, React 18 + Vite + TypeScript
- **Backend (Tauri sidecar):** Python 3.12, FastAPI, SQLAlchemy + Alembic, SQLite, listening on localhost only
- **Collector:** Chrome extension, Manifest V3, plain JavaScript
- **Classification:** multilingual-e5-small (ONNX) with logistic regression trained on your feedback, keyword rules, and optional LLM providers

Planned:

- **Storage:** sqlite-vec and FTS5
- **Media:** faster-whisper, Tesseract, ffmpeg, yt-dlp
- **NLP:** GLiNER

## Roadmap

Build order:

- [x] Core: Tauri shell, Python sidecar, SQLite schema, ingest API
- [x] Collectors: browser extension for YouTube, Instagram, LinkedIn, X
- [x] Pluggable LLM classification with a built-in fallback
- [x] Connect the UI screens to real data
- [x] Media pipeline: image text, YouTube captions, video speech
- [x] Own classifier and feedback loop
- [ ] Packaging polish: code signing, auto-update, installers for more platforms

Later: Telegram, Discord, email newsletters, opportunity sites.

## Development

Requirements: Node 22+, Rust (via rustup), Python 3.12 with [uv](https://docs.astral.sh/uv/). Tesseract for reading image text.

```sh
# Desktop app + backend (starts vite and the Python backend for you)
cd app && npm install
PATH=$HOME/.cargo/bin:$PATH npm run dev

# Tests
cd backend && uv run pytest
cd app && npm test
cd extension && npm test

# Release build: freezes the backend with PyInstaller, then bundles the app (.app and .dmg)
cd app && npm run tauri:build
```

Load the extension from `extension/` via `chrome://extensions` (Developer mode, Load unpacked), then generate a pairing code in the app and enter it in the popup that opens from the extension icon in the toolbar.

Both `npm run dev` and `tauri build` fail if `app/src-tauri/binaries/oppwire-backend-<target-triple>` is missing. `npm run sidecar` builds the real one; for dev only, an empty file with that name is enough (`touch app/src-tauri/binaries/oppwire-backend-aarch64-apple-darwin` on Apple Silicon). A local build is unsigned. On Windows, build the sidecar from Git Bash with `bash scripts/build-sidecar.sh`.

What the installed app needs besides itself: Tesseract for text in images (`brew install tesseract`, `apt install tesseract-ocr`, or the UB Mannheim installer on Windows), and on Linux a Secret Service keyring (GNOME Keyring or KWallet) to store API keys.

## Releasing

1. Set the new version in `app/src-tauri/tauri.conf.json`, `app/src-tauri/Cargo.toml`, `app/package.json`, `backend/pyproject.toml` and `backend/oppwire/__init__.py`, then run `npm install` in `app/`, `cargo check` in `app/src-tauri/` and `uv lock` in `backend/` so the lockfiles follow.
2. Push a tag `vX.Y.Z`. The Release workflow builds macOS (Apple Silicon and Intel), Windows and Linux (AppImage and `.deb`) and leaves a **draft** release.
3. Try the installers, then publish the draft. Installed apps see only published releases.

A manual run of the workflow builds the same files without creating a release.

Downloads and updates work only while the repository is public. A `.deb` install does not update itself.

### Signing

Each part is skipped, with a notice on the run, until its secrets exist (repository Settings, Secrets and variables, Actions). Never commit any of them.

| Name | Kind | What it is |
| --- | --- | --- |
| `APPLE_CERTIFICATE` | secret | Your "Developer ID Application" certificate exported as `.p12`, then `base64 -i certificate.p12` |
| `APPLE_CERTIFICATE_PASSWORD` | secret | The password you set when exporting it |
| `APPLE_SIGNING_IDENTITY` | secret | Its full name, from `security find-identity -v -p codesigning` |
| `APPLE_ID`, `APPLE_PASSWORD`, `APPLE_TEAM_ID` | secrets | For notarization: your Apple ID, an app-specific password, and the team ID |
| `TAURI_SIGNING_PRIVATE_KEY`, `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` | secrets | The update key: `npx tauri signer generate -w ~/.tauri/oppwire.key` in `app/` |
| `UPDATER_PUBKEY` | variable | The contents of `~/.tauri/oppwire.key.pub` |
| `SIGNPATH_API_TOKEN` | secret | Windows signing, from your SignPath project |
| `SIGNPATH_ORGANIZATION_ID`, `SIGNPATH_PROJECT_SLUG`, `SIGNPATH_POLICY_SLUG` | variables | Also from SignPath |

Keep a copy of the update key somewhere safe: if it is lost, installed apps can never be updated again.

SignPath Foundation signs open-source projects for free once the repository is public. It asks for a published code signing policy and a credit line, and each release is approved by hand: approve both requests (programs, then installer) within an hour of each, or the Windows build fails.

Signing a build on your own Mac fails if a `xattr` installed by Python comes first on your `PATH`; put `/usr/bin` ahead of it.

## Responsible use

Collecting data from social platforms may conflict with their terms of service. Oppwire is intended for personal use on your own account and reads at a human pace. You are responsible for how you use it.

## Contributing

This is a private project. It is not open to outside contributions.

## License

Proprietary. All rights reserved. This repository is a private asset owned by its collaborators, Chethan Yadav (chethanyadav456) and Priya Yadav (prriyayadav). No licence is granted to use, copy, modify or distribute it. The licence may change if the project is opened up later.
