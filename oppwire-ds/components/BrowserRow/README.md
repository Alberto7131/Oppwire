# BrowserRow

BrowserRow is one paired browser extension: its name, version and pairing date, when it was last seen, and Revoke.

**Props:** `name` · `meta` — mono line (version · paired date) · `online` · `lastSeen` · `current` — badges "this device" · `icon` · `onRevoke` · `defaultConfirming` — for mockups.

- Revoke confirms inline ("Revoke Brave on desktop?", then a danger Revoke and Cancel), never in a modal.
- List online browsers first, then by last seen. "Pair new browser" sits above the list and opens `PairingCode` in a `Dialog`.
