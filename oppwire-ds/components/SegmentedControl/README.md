# SegmentedControl

SegmentedControl switches between two to four views of the same content: Feed's list/table toggle, Calendar's month/agenda toggle, and the theme picker.

**Props:** `options` — `[{value, label?, icon?, title?}]` (icon-only options need `title`) · `value` + `onChange`, or `defaultValue` · `label` — the group's accessible name · `size` `"sm"`.

- It changes the view, never the data. Filters use `Select` and `FilterChip`.
- The selected segment is raised (`surface-raised` with a `border-strong` ring), not accent-filled.
