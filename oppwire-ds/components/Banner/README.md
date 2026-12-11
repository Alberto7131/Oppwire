# Banner

Banner is a full-width strip at the top of the content column for app-level conditions: backend offline, an extractor broken, an AI provider error, sync in progress.

**Props:** `tone` `"error" | "warn" | "info" | "ok"` · `title` — the condition, bold · `children` — what it means or what happens next · `icon` · `action` — a small `Button`.

- One banner at a time, the most severe first. It stays until the condition clears.
- Title states the fact; the body says the consequence or the fix. No exclamation marks.
