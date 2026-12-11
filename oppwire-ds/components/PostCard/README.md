# PostCard

PostCard is the unit of Today and Feed: source, author, an AI summary, category, priority, deadline and tags, with actions on hover.

**Props:** `source` · `author` · `seenAgo` (`"2h"`) · `summary` — 1–2 lines, clamped · `title` — optional headline above the summary · `category` · `priority` 1–5 · `daysLeft` / `hoursLeft` / `deadlineVerb` → `DeadlineChip` · `tags` — up to 3 · `isNew` — lime unread dot · `saved` · `state` `"default" | "hover" | "selected" | "dismissed"` (hover is for static mockups; real hover is CSS) · `compact` — one-line summary for dense lists · handlers `onSelect`, `onOpen`, `onSave`, `onDismiss`, `onDone`, `onUndo`.

- Clicking the card selects it and opens the detail panel; the selected card is `surface-selected` with a `border-strong` edge, and j/k move that selection.
- Actions (open original, save, dismiss, mark done) appear on hover, focus and selection; each `title` names its key.
- Dismissed collapses to one dashed line with Undo for the session, then leaves the list.
- No avatars, like counts, reactions or follower numbers: the author name is enough.
