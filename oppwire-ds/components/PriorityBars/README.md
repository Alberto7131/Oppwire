# PriorityBars

PriorityBars shows a post's 1–5 priority as five small bars: readable at a glance, never loud.

**Props:** `value` 0–5 · `showValue` — appends `P4` in mono (tables, detail panel).

- Filled bars are `priority-on`, empty `priority-off`. Priority never uses accent or status colors; urgency belongs to `DeadlineChip`.
- Exposes "Priority N of 5" to assistive tech.
