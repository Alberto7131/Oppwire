# PairingCode

PairingCode shows the one-time 6-digit code that pairs a browser extension, with a 5-minute countdown and the steps to use it.

**Props:** `code` — 6 digits, shown as two groups of three · `secondsLeft` · `totalSeconds` (default 300) · `steps` — up to three short sentences · `onCopy` · `onRegenerate`.

- Set the code in `mono-code`. The bar drains in `accent` and turns `status-warn` in the last minute. At zero the code is struck through, "Expired" shows, and New code becomes the primary action.
- The parent ticks `secondsLeft` once a second, and the bar animates linearly between ticks.
- Show it in a modal over Sources & Sync. Close it automatically, with a `Toast` ("Browser paired"), once the extension connects.
