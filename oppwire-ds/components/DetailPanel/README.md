# DetailPanel

DetailPanel is the right-hand panel that slides in when a post is selected. It holds the header, title and deadline, the main actions, and tabs for Summary, Original, Why this ranked and Notes.

**Props:** `post` — `{source, author, seenAgo, title?, summary, original, category, priority, daysLeft?, hoursLeft?, deadlineVerb?, date?, media?, moreMedia?, notes?, saved?, why: WhyRankedProps}` · `defaultTab` · `overlay` — adds `shadow-panel` (1280 layout) · `onClose`, `onOpen`, `onSave`, `onDone`, `onDismiss`, `onReclassify`.

- It's `detail-panel-width` wide, on `surface` with a `border` edge. At 1440 it pushes the list, and under 1360 it overlays with `overlay`.
- The Summary tab ends with a one-line "Matched: … · in-house · 92%" note. The full breakdown is in Why this ranked.
- Open original is the only primary button. Esc closes the panel and returns focus to the list.
