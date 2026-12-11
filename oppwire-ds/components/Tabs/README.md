# Tabs

Tabs split one panel into sections: the detail panel (Summary, Original, Why this ranked, Notes) and Preferences sections.

**Props:** `items` — `[{value, label, count?}]` · `value` + `onChange`, or `defaultValue` · `label`.

- The underline is 2px `accent-text`. Labels stay `text-muted` until selected.
- Use tabs for sections of one thing, and `SegmentedControl` for alternative views of a list.
