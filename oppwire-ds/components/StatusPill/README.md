# StatusPill

StatusPill reports the health of an extractor, the sync backend or an AI provider with an icon and a word.

**Props:** `status` `"ok" | "degraded" | "broken" | "offline" | "syncing" | "idle"` · `children` — overrides the default word ("Backend offline", "Syncing 14").

- ok `status-ok`, degraded `status-warn`, broken/offline `status-error`, syncing/idle neutral. The icon and word carry the meaning; color only confirms it.
- Syncing spins its icon (none under reduced motion). Pair a broken pill with a `Banner` that says what to do.
