# FeedTable

FeedTable is Feed's dense table view: one 32px row per post with source, author and summary, category, priority, deadline and when it was seen.

**Props:** `rows` — `[{id?, source, author, summary, category, priority, daysLeft?, hoursLeft?, deadlineVerb?, seenAgo, isNew?, dismissed?}]` · `selectedIndex` · `onSelect(index)` · `density` `"comfortable"` (40px rows).

- Default density: Today uses `PostCard`, and Feed opens in the list view (compact `PostCard`s). The table is the toggle for scanning and sorting.
- j/k move the selected row (`surface-selected` with a `border-strong` ring). Enter opens the detail panel, and s/d/e act on the row.
- The summary is a single truncated line in `text-muted`. A missing deadline shows "—" in `text-faint`.
- Column headers sort on click. The default sort is priority, then deadline.
