# Skeleton

Skeleton holds the shape of cards or table rows while the first sync or a filter change loads.

**Props:** `kind` `"card" | "row"` · `count` · `label` — what is loading, for screen readers.

- Show it only for loads over 300ms, and never beneath content that is already there. Background syncs update lists in place.
- It pulses gently (stopped under reduced motion). No shimmer gradients.
