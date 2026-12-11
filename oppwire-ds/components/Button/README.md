# Button

Buttons trigger one action: primary (lime), secondary (outlined), ghost (quiet, for toolbars and card actions) or danger (revoking browsers, clearing data).

**Props:** `variant` `"primary" | "secondary" | "ghost" | "danger"` (default secondary) · `size` `"md" | "sm"` (32 / 26px) · `icon` — a Lucide name from `Icon` · `iconOnly` — square button; pass `aria-label` · `kbd` — a shortcut hint rendered as `Kbd` · plus any `<button>` attribute (`onClick`, `disabled`, `title`).

- Use at most one `primary` per screen or dialog: Test connection, Pair new browser, Continue.
- Card and table row actions are `ghost` + `iconOnly` + `size="sm"` with a `title` naming the shortcut ("Save  s").
- `danger` stays outlined; never a solid red button. Confirm destructive actions in place ("Revoke Chrome on laptop?").
- Labels are sentence-case verbs: "Sync now", not "SYNC" or "Click to sync".
