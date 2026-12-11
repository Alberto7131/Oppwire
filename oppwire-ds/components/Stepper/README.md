# Stepper

Stepper shows where the user is in first-run onboarding: Welcome, Install & pair, Pick interests, AI provider.

**Props:** `steps` — labels · `current` — zero-based index.

- Done steps get an `accent-text` check, the current step is a lime disc with `on-accent` numerals, and later steps are outlined.
- Place it at the top of the onboarding card, above the `display` title. Skipping a step ("Skip for now") still advances it.
