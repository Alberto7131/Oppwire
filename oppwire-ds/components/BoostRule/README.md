# BoostRule

BoostRule is one priority rule on Preferences: "If deadline < 7 days → +2 priority", with how often it fired, an on/off switch and delete.

**Props:** `condition` — the rule in mono, as the user would read it · `boost` — signed integer, shown as `+2` in `accent-text` or `-1` in `status-error` · `matches` — hits this week · `disabled` · `onToggle` · `onDelete`.

- Apply rules top to bottom, and clamp the result to 1–5.
- The hit count is there to check the rule is doing something. Zero hits for a week is a hint to remove it.
- Editing opens the condition builder (field, operator, value). This row only displays the rule.
