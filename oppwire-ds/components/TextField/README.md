# TextField

TextField is a labelled single-line input: plain, mono (URLs, models, numbers) or masked for API keys.

**Props:** `label` · `hint` · `error` — replaces the hint, turns the edge `status-error` · `mono` · `masked` — password input with a show toggle and key icon on the hint · `trailing` — a node inside the box (unit, button) · plus any `<input>` attribute.

- Key fields always say where the key lives: hint "Stored in OS keychain".
- Errors say the fix: "Must be between 1 and 100", not "Invalid".
- Focus draws the 2px `focus-ring` around the box.
