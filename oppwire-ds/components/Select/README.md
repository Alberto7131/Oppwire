# Select

Select is a compact dropdown for the Feed filter bar and settings: a label, the current value in `accent-text`, and a menu of options with checks.

**Props:** `label` · `options` — `[{value, label, meta?, leading?}]` (`meta` is a mono count, `leading` a node such as `SourceGlyph`) · `multiple` · `selected` + `onChange`, or `defaultSelected` · `valueLabel` — overrides the summary ("≥ 3", "Last 7 days") · `icon` · `defaultOpen` — for static mockups.

- Summaries: none means the label alone. One or two values are named; three or more read "3 selected".
- The menu floats on `shadow-popover`, and single-select closes when an option is picked.
- Priority range and date range are Selects with preset options ("≥ 3", "Last 7 days") and a "Custom…" last item.
