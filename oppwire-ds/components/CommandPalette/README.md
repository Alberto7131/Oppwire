# CommandPalette

CommandPalette (⌘K) jumps to any post, screen or action from the keyboard.

**Props:** `groups` — `[{label, items:[{label, icon? | source?, hint?, kbd?}]}]` · `activeIndex` — the highlighted item across all groups · `defaultQuery` · `placeholder`.

- Groups in order: Posts (matching titles, with a mono "P5 · 3d" hint), Go to, Actions. Typing filters every group, and an empty result says "No matches for “…”".
- It's centred in the window, 560px wide, on `shadow-popover`. The highlighted item is `surface-selected`, and the footer lists ↑ ↓ ⏎ esc.
- The parent owns open/close (⌘K, esc) and arrow-key movement, and passes `activeIndex`.
