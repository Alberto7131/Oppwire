# Icon

Icon renders a Lucide glyph at 16px with a 1.75 stroke in `currentColor`.

**Props:** `name` — briefcase, at-sign, camera, play, external-link, bookmark, x, check, clock, calendar, triangle-alert, wifi-off, inbox, refresh-cw, key-round, cpu, search, chevron-down, eye-off, link, circle-check, circle-x, info, radio · `size` (default 16) · `spin` — rotates (syncing only; stops under reduced motion) · `title` — gives it an accessible name; omit for decorative icons.

- Color it through the parent's `color`: `text-muted` by default, `text` on hover, a status token for status.
- Source glyphs are generic on purpose: never swap in a platform logo.
