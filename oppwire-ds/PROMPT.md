Implement the Oppwire desktop UI from the design system in `design/oppwire-ds/`.

## Context
Oppwire is a self-hosted, privacy-first "calm intelligence inbox". It's a Tauri v2 desktop app with a Python backend and SQLite. A browser extension collects posts from LinkedIn, X, Instagram and YouTube, and the backend categorises them (Opportunity, Event, Concept, News, Noise) and gives each a priority from 1 to 5. The window is 1440×900 and must also work at 1280×800. Dark is the primary theme and light the secondary.

## Source of truth: read these first, in this order
1. `design/oppwire-ds/README.md`: the brand book. Its colour, type, layout, states, motion, keyboard, voice and iconography rules are requirements.
2. `design/oppwire-ds/tokens.json` and `tokens.css`: every colour, size, radius, shadow and font. tokens.css already has the `@font-face` rules and the `[data-theme="dark"|"light"]` blocks.
3. `design/oppwire-ds/components/index.d.ts`: the props API for all 42 components.
4. `design/oppwire-ds/components/bundle.js` and `bundle.css`: the reference implementation. It's plain React 18 with `React.createElement`, and every component is in the one file.
5. `design/oppwire-ds/components/<Name>/README.md`: usage rules per component. `preview.html` shows the intended look and sample data.
6. `design/oppwire-ds/assets/`: logos and reference icons. `fonts/` holds Geist and JetBrains Mono as woff2.

## Step 0: inspect before changing anything
- Map the repo: the Tauri config, the frontend folder and framework, the package manager, the backend API (routes, models, how the frontend talks to it), and any existing UI.
- If a frontend framework already exists, use it. If there's no frontend yet, scaffold React 18 + TypeScript + Vite as the Tauri v2 frontend.
- Don't modify the Python backend or the extension. Tell me if the UI needs an endpoint that doesn't exist.
- Post a short plan (files to add, the order of the steps below) and then continue.

## Step 1: foundations
- Copy `tokens.css`, `fonts/` and `components/bundle.css` into the frontend's styles folder. Keep `tokens.css` next to `fonts/` so its relative `url("fonts/…")` paths still work. Import them globally, `tokens.css` first.
- Bundle the fonts locally. No Google Fonts or any other CDN: the app must work offline, and the Tauri CSP should allow only `'self'` for fonts, styles and scripts.
- Theme: set `data-theme` on `<html>`. The default is dark, the choices are dark, light and system (system follows `prefers-color-scheme` live), and the choice is stored in local settings.
- Never hard-code a colour, size or radius in new code. Use only `var(--token)`. If a value is missing, stop and tell me, and don't invent one.

## Step 2: components
- Port every component from `bundle.js` into typed components, one file each under `src/ui/` (or the framework's equivalent), with props exactly as in `index.d.ts`. Keep the `ow-` class names and `bundle.css` so the result matches the design system pixel for pixel. Don't restyle anything, and don't switch to Tailwind or a CSS-in-JS library.
- Icons: replace the inline SVG map with `lucide-react`, using the same glyph names, pinned to an exact version, at 16px with a 1.75 stroke in `currentColor`. Sources use generic glyphs tinted with the `source-*` tokens (LinkedIn briefcase, X at-sign, Instagram camera, YouTube play). Never use platform logos.
- Logos come from `assets/Logos/`. Use `oppwire-horizontal-on-dark.svg` in dark, `oppwire-horizontal.svg` in light, and `oppwire-symbol.svg` in the collapsed sidebar.
- Add a dev-only route `/kitchen-sink` that renders every component with the sample data from its `preview.html`, with a dark/light toggle. I'll use it to compare against the design system.

## Step 3: app shell and layout
- Title bar (`--titlebar-height`): a Tauri overlay title bar with `data-tauri-drag-region` that keeps the macOS traffic lights, and on the right the `SyncIndicator`, which opens Sources & Sync.
- Sidebar on `--bg` with `NavItem`s in this order: Today, Feed, Calendar, Saved, then a gap, then Sources & Sync, AI Settings, Preferences. It is `--sidebar-width` wide and collapses to `--sidebar-collapsed` automatically below a 1360px window, or with ⌘\ / Ctrl+\.
- `DetailPanel` (`--detail-panel-width`) slides in from the right over 200ms ease-out when a post is selected. At 1360px and wider it pushes the content column narrower. Below 1360px it overlays the list with the `overlay` prop. Esc closes it and returns focus to the selected row.
- One `Banner` at a time sits at the top of the content column, most severe first: backend offline, extractor broken, AI provider error, sync in progress.

## Step 4: keyboard (one keymap hook, inactive while focus is in a text field)
- j/k: move the selection in any post list or table (the selected item gets the `selected` state).
- Enter: open the detail panel. Esc: close it.
- s save · d dismiss (shows an Undo toast) · e mark done · o open the original in the default browser through the Tauri shell API.
- ⌘K / Ctrl+K: `CommandPalette`. g then t, f or c: go to Today, Feed or Calendar.
- Every icon-only button gets a `Tooltip` naming its key.

## Step 5: screens (mock data first, then the real API)
Put a typed data layer in `src/data/`, with interfaces for Post, Source, PairedBrowser, Provider, BoostRule and Preferences. Use mock fixtures (realistic Hyderabad hackathons, internships, grants and meetups, like the previews) until each backend endpoint exists. Wire up the real endpoints that already exist. Don't fake ones that don't: list them for me instead.
1. **Today:** a "Needs attention" strip of 3–5 top `PostCard`s sorted by deadline, then sections for Opportunities, Events, Concepts and News (each header in the `overline` style with a `CategoryChip` count), then a collapsed "142 low-priority posts hidden" row at the bottom. When nothing needs attention, show the `EmptyState` "You're all caught up".
2. **Feed:** a filter bar (search `TextField`; `Select`s for Source, Category, Priority and Date; `FilterChip`s for Has deadline and Saved; Clear), and a `SegmentedControl` switching between list (compact `PostCard`s) and `FeedTable`, remembered per screen.
3. **Calendar:** month (`CalendarCell` grid, Monday first) or agenda (`AgendaRow`s grouped by day), colour by category.
4. **Saved:** the Feed list, filtered to saved posts.
5. **Sources & Sync:** `SourceRow` ×4; paired browsers as `BrowserRow`s; "Pair new browser" opens a `Dialog` with `PairingCode` (5-minute countdown that the parent ticks every second, then expiry and a new code), which closes with a "Browser paired" toast when the extension connects; queue and backend health.
6. **AI Settings:** `ProviderCard`s in a radiogroup, in this order: Off (default), Claude subscription (via the Claude Code CLI), Anthropic API key, OpenAI-compatible, Local (Ollama / LM Studio). Below them, a form for the chosen provider: model, base URL, a masked key `TextField` with the hint "Stored in OS keychain" (the key itself is stored and read by the backend or Rust side, never kept in frontend state or localStorage), threshold `Slider`s, batch size and rate limit, and Test connection with success / not logged in / model missing results. Show this privacy note whenever a cloud provider is selected: "With cloud providers, post text is sent to that provider."
7. **Preferences:** `ChipInput`s for keywords, topics, locations and role types, plus the blocked tone for blocked authors and keywords; `BoostRule` list with Add rule; theme `RadioGroup`.
8. **Onboarding (first run):** a `Stepper` over Welcome → Install & pair → Pick interests → AI provider. Each step can be skipped.

The states each need to exist and be reachable from the kitchen sink or a dev toggle: empty (no posts yet / not paired), loading (`Skeleton`, only after 300ms), backend offline, extractor broken, AI provider error, and all caught up.

## Rules
- UI copy follows the README's voice: sentence case, no emoji, no exclamation marks, numbers and times in the mono styles, deadlines as "Closes in 3 days".
- Accessibility: keep every `:focus-visible` ring and ARIA role from the reference components, honour `prefers-reduced-motion`, and keep all text at 4.5:1 contrast (the tokens already meet this, so don't override them).
- No like, heart or follower patterns, and no infinite-scroll aesthetics.
- Work on a branch `feat/ui-design-system` and commit at the end of each step.

## Done when
- `npm run build` (or the repo's equivalent) and the type check pass with no errors, and the app launches with `cargo tauri dev`.
- `/kitchen-sink` matches the design system previews in both themes.
- All 8 screens render at 1440×900 and 1280×800 in dark, and Today, Feed and AI Settings also in light.
- Report what you built, which backend endpoints are still mocked, and anything in the design system you couldn't follow.
