# Toast

Toast confirms a completed action or reports a short-lived result, bottom right, for 5 seconds.

**Props:** `tone` `"neutral" | "ok" | "warn" | "error"` · `title` · `children` — one line of detail · `action` — e.g. Undo · `onClose` — pass a function (or `null` for the static mockup) to show the close button.

- Dismiss and mark-done get an Undo action. Errors that need a decision use a `Banner` instead.
- Floats on `shadow-popover`; stack at most three.
