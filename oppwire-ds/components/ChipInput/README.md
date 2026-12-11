# ChipInput

ChipInput edits a list of short values in place: keywords, topics, locations, role types, and blocked authors or keywords.

**Props:** `label` · `value` + `onChange`, or `defaultValue` — string array · `placeholder` · `hint` · `tone` `"block"` — blocked items, set in `status-error` with a ban icon.

- Enter or comma adds the typed value, Backspace on an empty input removes the last chip, and duplicates are ignored.
- Chips are mono and lowercase as typed. Place names keep their capitals.
- Blocked lists always say what blocking does ("Matching posts go straight to Noise.").
