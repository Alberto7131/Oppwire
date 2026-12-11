# ProviderCard

ProviderCard is one option in AI Settings' provider choice: icon, name, a one-line description, and its model and connection status.

**Props:** `name` · `description` · `icon` — an `Icon` name · `selected` · `meta` — mono line (model, "default") · `status` / `statusLabel` → `StatusPill` · `onSelect`.

- Render the set inside an element with `role="radiogroup"`; each card is a radio. Off is first and the default.
- Selected: `accent-subtle` fill, `accent-text` edge and radio.
- Cloud options say in their description that post text leaves the machine.
