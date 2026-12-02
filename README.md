<h1 align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="assets/logo/oppwire-horizontal-on-dark.svg">
    <img src="assets/logo/oppwire-horizontal.svg" alt="Oppwire" width="360">
  </picture>
</h1>

<p align="center"><strong>Your feeds, filtered into opportunities.</strong></p>

> 🚧 Early development: not ready for use. Nothing is built yet; this README describes the plan.

Oppwire is a planned self-hosted desktop app that reads your social feeds and turns them into a categorised, prioritised stream of the events, opportunities and new ideas you would otherwise miss.

## Why Oppwire

Useful information is buried in noisy feeds. It is spread across platforms, hidden in videos and images, and repeated in slightly different forms. Keeping up means doomscrolling, or checking several news sites and blogs by hand.

Oppwire will do that reading for you, on your own machine, and show you what matters and why. It only informs: no application tracking, no automatic actions.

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

## How it works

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
        CLS[SetFit classifier]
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
   - classify with your own SetFit model, trained on your labels and feedback
   - score priority from relevance, urgency, trust, novelty and feedback, using a weighted formula you can tune
   - write extractive summaries
4. **Show** everything in the app: ranked feed, categories, concept radar, search, labelling, preferences, and desktop notifications above your threshold.

## Privacy

- Local-first: everything runs on your own machine.
- No server, no account, no data leaves your computer.
- Your logged-in sessions stay on your machine.
- The optional LLM plugin is off by default. If you turn it on, you choose Ollama (local) or your own API key. The core never depends on it.
- Models are downloaded on first run.

## Sources

| Source | Collection method | Status |
| --- | --- | --- |
| YouTube | Data API + captions | v1 |
| Instagram | In-app webview with your own session, browser extension as fallback | v1 |
| LinkedIn | In-app webview with your own session, browser extension as fallback | v1 |
| X | In-app webview with your own session, browser extension as fallback | v1 |
| Telegram | To be decided | Planned later |
| Discord | To be decided | Planned later |
| Email newsletters | To be decided | Planned later |
| Opportunity sites (Devfolio, Unstop, Luma) | To be decided | Planned later |

Not planned for v1: WhatsApp, application tracker, multi-user or sync, alerts outside the app.

## Tech stack

- **Desktop app:** Tauri
- **Sidecar:** Python (collectors, media pipeline, engine), listening on localhost only
- **Storage:** SQLite with sqlite-vec and FTS5
- **Media:** faster-whisper, Tesseract, ffmpeg, yt-dlp
- **NLP:** GLiNER, local embeddings, SetFit

## Roadmap

Build order:

- [ ] Core: Tauri shell, Python sidecar, SQLite schema, collector interface, engine
- [ ] Collectors: YouTube, then Instagram, LinkedIn, X
- [ ] Media pipeline
- [ ] Own classifier and feedback loop
- [ ] Full app UI and packaging (installers, optional LLM plugin)

Later: Telegram, Discord, email newsletters, opportunity sites.

## Responsible use

Collecting data from social platforms may conflict with their terms of service. Oppwire is intended for personal use on your own account and reads at a human pace. You are responsible for how you use it.

## Contributing

This is a private project. It is not open to outside contributions.

## License

Proprietary. All rights reserved. This repository is a private asset owned by its collaborators, Chethan Yadav (chethanyadav456) and Priya Yadav (prriyayadav). No licence is granted to use, copy, modify or distribute it. The licence may change if the project is opened up later.
