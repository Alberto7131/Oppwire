# Slider

Slider sets a bounded number with an immediate readout: AI thresholds, batch size, rate limit and priority boosts.

**Props:** `label` · `min` · `max` · `step` · `value` + `onChange`, or `defaultValue` · `format(v)` — readout and `aria-valuetext` ("70%", "20 posts") · `hint` · `disabled`.

- The track fills with `accent` up to the value, the thumb is ringed in `accent-text`, and the readout is mono, aligned right.
- The label is the sentence the value completes: "Send to AI only if priority ≥ 3".
- Use a `TextField` when exact entry matters more than feel (a base URL, a key).
