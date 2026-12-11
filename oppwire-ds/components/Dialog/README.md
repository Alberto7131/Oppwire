# Dialog

Dialog is a centred modal for one focused task: pairing a browser, editing a boost rule, confirming a destructive action.

**Props:** `title` · `description` · `children` — the body · `footer` — buttons, right-aligned, primary last · `size` `"sm"` · `onClose` · `contained` — keeps it inside its parent (previews and mockups only).

- The scrim is `#0000008c` in dark and a light ink scrim in light, behind `surface-raised` with `shadow-popover`.
- Esc and the close button dismiss it, and focus returns to the control that opened it.
- One dialog at a time, and never one for routine confirmations: those happen in place (see `BrowserRow`).
