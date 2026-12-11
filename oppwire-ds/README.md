Oppwire is a calm intelligence inbox. It is a self-hosted desktop app (Tauri, 1440×900 and 1280×800) that collects posts from LinkedIn, X, Instagram and YouTube, then sorts and ranks them so opportunities, events and new concepts surface without doomscrolling. Build every screen as a quiet, dense tool in the spirit of Linear, Superhuman and Raycast. Never make it look like a social feed.

## Content fundamentals

- **Voice:** plain, specific and unhurried. State what happened and what to do next. Write "Applications close Friday", not "Don't miss out!".
- **Person:** speak to the user as *you* ("You're all caught up"). The app never says *I* or *we*, except in privacy notes, where it says *Oppwire*.
- **Casing:** sentence case everywhere: buttons, headings, menu items ("Pair new browser", "Test connection"). Section overlines use the `overline` style, set in uppercase with CSS.
- **Numbers:** counts, countdowns, timestamps, codes, model names and URLs are set in the mono family (`mono`, `mono-sm`, `mono-stat`). Use relative time in lists ("seen 2h ago") and absolute dates in the detail panel ("Fri 18 Dec, 23:59 IST").
- **Deadlines:** write them as "Closes in 3 days", "Starts in 11h" or "Closed". Never write "Hurry" or "Last chance", and never use exclamation marks.
- **AI copy:** say which model made a call and why ("Matched: hackathon, Hyderabad, deadline < 14 days · in-house classifier"). Never call it "magic". Use no sparkle glyphs.
- **Privacy:** state privacy plainly where it applies: "With cloud providers, post text is sent to that provider." and "Stored in OS keychain".
- **No emoji** in UI copy, and no like, heart or follower metaphors.

Real copy to reuse: *142 low-priority posts hidden* · *You're all caught up* · *Backend offline. Retrying in 12s* · *LinkedIn extractor degraded. Some posts may be missing text.* · *Not logged in. Run `claude login` on this machine.*

## Visual foundations

### Color

- Dark is the primary theme (`data-theme="dark"`) and light is the secondary. Every color token has both values.
- Grounds go `bg` (window, sidebar) → `surface` (content column, detail panel) → `surface-raised` (cards, inputs, popovers). Hover uses `surface-hover`. The selected card or keyboard cursor row uses `surface-selected` with a `border-strong` outline.
- Text has three steps: `text` for primary, `text-muted` for summaries and secondary text, and `text-faint` for timestamps and placeholders. All three hold 4.5:1 on every ground in both themes.
- There is **one accent**: lime `accent`. It fills primary buttons, the active nav marker, the switch's on track and the unread dot, and always carries `on-accent` ink. Lime is never used as text in light mode. Use `accent-text` (forest `#14532D` in light, lime in dark) for links and active labels. Give each screen at most one `accent`-filled button.
- `brand-forest`, `brand-lime`, `brand-ink` and `brand-paper` are the logo colors. Use them for marks, the cover and the onboarding hero only, not for UI states.
- **Categories** each have a text/dot token and a `-subtle` fill: `cat-opportunity` (amber), `cat-event` (blue), `cat-concept` (violet), `cat-news` (teal) and `cat-noise` (grey). A category always shows its word as well as its color.
- **Status** uses `status-ok`, `status-warn` and `status-error`, each with a `-subtle` fill. A status always carries a word ("OK", "Degraded", "Broken") or an icon, never color alone. Deadline urgency reuses them: 3 days or less is `status-error`, 7 days or less is `status-warn`, and anything later is `text-muted`.
- **Sources** each have a platform colour, used only on the source tile: `source-linkedin` (blue), `source-x` (ink, which flips per theme), `source-instagram` (magenta) and `source-youtube` (red). Each glyph sits on its `-subtle` tile and is never used as text. YouTube red is not a status colour.
- Priority runs from 1 (lowest) to 5 (highest). Classifier confidence appears only in the detail panel's "Why this ranked" tab and in the priority bars' `Tooltip`, never on the card.
- Priority is shown as five small bars. Filled bars use `priority-on`, empty ones `priority-off`, and the bars stay grey at every level. Priority stays readable without competing with deadlines.

### Type

- **Geist** (`--font-sans`) is the UI face. **JetBrains Mono** (`--font-mono`) is the data face and the wordmark's face: the wordmark is JetBrains Mono Medium. Never retype the wordmark; use the logo SVG.
- The scale is dense. `body` 14/20 is the default, `body-sm` 13/18 is for tables and metadata, and `label` 12/16 is for chips and controls. `title` 15/22 sets card authors and panel headings, `title-lg` 20/28 sets screen titles, and `display` 28/34 is for onboarding and empty states only.
- `mono-code` is reserved for the pairing code. `mono-stat` sets counts in headers.

### Spacing, radius and layout

- Spacing runs `space-2` to `space-64` on a 4px rhythm, with 2px and 6px half steps for chip internals. Cards use `space-16` padding and `space-20` gaps. The content column uses `space-24` padding.
- Radii stay small and technical. Use `radius-xs` for chips and kbd keys, `radius-sm` for controls, `radius-md` for cards and `radius-lg` for panels and modals. `radius-full` is only for the switch, dots and the unread marker.
- The layout is sidebar (`sidebar-width`, collapsible to `sidebar-collapsed`), then content, then detail panel (`detail-panel-width`, which slides in when a post is selected). The title bar is `titlebar-height`, controls are `control-height` and `control-height-sm`, and list rows are `row-height` and `row-height-dense`.
- **At 1440:** the detail panel pushes the content column narrower. **At 1280, or any window under 1360px:** the sidebar collapses automatically and the panel overlays the list on `shadow-panel`. Esc closes the panel and returns focus to the selected row.
- **Density:** Today uses full `PostCard`s. Feed opens in the list view (compact cards) and toggles to `FeedTable`. The user's choice is remembered per screen.

### Borders, shadows and depth

- Separate areas with hairlines in `border`, not shadows. Control edges such as inputs, switches and unselected provider cards use `border-strong` (3:1).
- Only floating layers cast shadows: `shadow-popover` for menus, toasts and the command palette, and `shadow-panel` for the detail panel when it overlays at 1280.

### States and motion

- **Hover:** fill with `surface-hover` and reveal the card's action buttons. **Selected:** `surface-selected` plus a `border-strong` outline. **Dismissed:** 50% opacity and a one-line "Dismissed · Undo" row. **Disabled:** 40% opacity and no hover.
- **Focus:** a 2px solid `focus-ring` outline with a 2px offset, on everything focusable. It holds 3:1 or better on every surface.
- **Motion:** hover fades take 120ms ease-out, and the detail panel slides in over 200ms ease-out. There are no bounces and no infinite-scroll loaders. Syncing shows a rotating `refresh-cw` icon at 1 revolution per second, and none of it plays with reduced motion.
- **Keyboard-first:** show `Kbd` hints for j/k (move), s (save), d (dismiss), o (open original), e (mark done) and ⌘K (command palette).

## Iconography

- Icons come from **Lucide** (ISC licence), drawn at 16px with a 1.75 stroke in `currentColor`. Use the `Icon` component in code. The files under Assets › Icons are reference copies, inked `#7C8A82` so they show in the viewer.
- Sources use **generic glyphs tinted in each platform's colour**: LinkedIn → `briefcase` in `source-linkedin`, X → `at-sign` in `source-x`, Instagram → `camera` in `source-instagram`, YouTube → `play` in `source-youtube`. Each sits on a 22px `-subtle` tile with the platform's name beside it or in its title. Official platform marks are added only from files supplied out of each platform's brand resources, never redrawn.
- There are no emoji, no sparkle "AI" glyphs, and no hearts or likes.

## Logo

- The mark is a forest ring broken at the top right, with a lime signal dot. On light grounds, use `oppwire-horizontal.svg`, which has a `brand-ink` wordmark. On dark grounds, use `oppwire-horizontal-on-dark.svg`. Use `oppwire-stacked-black.svg` for single-ink print.
- Use `oppwire-symbol.svg` for the collapsed sidebar and the favicon. Keep clear space equal to the dot's diameter on every side.
- **App icon:** the symbol, in its own colours, centred on a `brand-paper` rounded square (the macOS squircle, a 22% corner on Windows and Linux) at about 60% of the tile. Paper keeps the forest ring visible in both OS themes.
- **Tray and menu-bar icon:** the symbol as one ink with the dot kept, drawn as a template image so the OS tints it. No lime in the menu bar.
- Don't recolor the dot away from lime, rotate the ring or set the wordmark in Geist.
