# RadioGroup

RadioGroup picks exactly one of two to five options, each with an optional hint line.

**Props:** `options` — `[{value, label, hint?, disabled?}]` · `value` + `onChange`, or `defaultValue` · `label` · `name`.

- Selected is an `accent-text` ring.
- Use it when the options need a hint or don't fit a row. AI providers use `ProviderCard`, and short view switches use `SegmentedControl`.
