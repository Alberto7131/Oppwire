# SyncIndicator

SyncIndicator is the title bar's sync and backend health readout. Clicking it opens Sources & Sync.

**Props:** `state` `"idle" | "syncing" | "queued" | "offline"` · `count` — posts in flight or queued · `detail` — mono suffix ("2m ago", "retry 12s") · `title` · `onClick`.

- It sits at the right of the title bar on `bg`. Idle is quiet (a green check, "Synced 2m ago"). Offline gets an `status-error-subtle` fill and also raises a `Banner`.
- Queued means posts are waiting on the backend or an AI rate limit. Name the reason in `detail`.
