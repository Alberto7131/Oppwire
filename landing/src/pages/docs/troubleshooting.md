---
layout: ../../layouts/Docs.astro
title: Troubleshooting
description: Fixes for common problems.
---

# Troubleshooting

## The extension says the backend is not reachable

Make sure the app is running and that **Backend port** in the popup matches it. The default is `47821`.

## Port already in use

Another copy of Oppwire may be running. Quit it, or start the app with the `OPPWIRE_PORT` environment variable set to another port, then enter the same port in the popup.

## Pairing fails

- Codes work once and expire after 5 minutes. Generate a new one.
- After several wrong codes, wait a minute.
- "Already paired" means this browser profile is paired. Remove it under **Sources** first.

## No posts arrive

Check that the site is on in the popup, reload the feed tab after installing or updating the extension, and scroll. Platforms change their pages often: if one source stops working, [open an issue](https://github.com/chethanyadav456/oppwire/issues).

## Image text is not read

Install Tesseract. **AI Settings** shows whether it was found.

## Updates

A `.deb` install does not update itself. Download the new package instead.
