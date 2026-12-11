# WhyRanked

WhyRanked explains a post's priority: matched interests, boost rules that fired, and which classifier decided (in-house or an AI provider, its model and its confidence).

**Props:** `priority` · `matched` — strings, shown as `Tag`s · `boosts` — fired rules, mono · `classifier` (`"in-house"`, `"Claude subscription"`, …) · `model` · `confidence` (0–100) · `onReclassify`.

- This is the one place the full classifier and confidence line shows, alongside the priority-bar `Tooltip`.
- Reclassify re-runs the post through the current provider and shows the new result in place.
