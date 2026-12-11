# SourceRow

SourceRow is one platform on Sources & Sync: name, last synced, posts today, extractor health, and an on/off switch.

**Props:** `source` · `lastSynced` (`"2m ago"`) · `postsToday` · `health` `"ok" | "degraded" | "broken"` + `healthLabel` · `enabled` + `onToggle`, or `defaultEnabled`.

- Stack the four rows in one `surface-raised` box, always in the order LinkedIn, X, Instagram, YouTube.
- Turned off, the stats dim, "Paused" replaces the time and health reads Off. The switch applies at once.
- A degraded or broken row also raises the matching `Banner` at the top of the screen.
