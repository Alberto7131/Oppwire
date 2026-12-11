# DeadlineChip

DeadlineChip counts down to an extracted deadline or event start, colored by urgency.

**Props:** `daysLeft` — whole days (negative = past) · `hoursLeft` — use with `daysLeft: 0` for the last day · `verb` `"Closes" | "Starts"` (default Closes) · `date` — absolute date shown as its title.

- ≤ 3 days `status-error`, ≤ 7 days `status-warn`, later `text-muted`, past: dashed and faint ("Closed").
- The number is mono; the words stay sans: "Closes in **3 days**".
- Every post with a deadline shows one; it is what the Needs-attention strip sorts by.
