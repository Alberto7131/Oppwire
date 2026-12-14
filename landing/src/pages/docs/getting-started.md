---
layout: ../../layouts/Docs.astro
title: Getting started
description: Install Oppwire, load the extension and pair it.
---

# Getting started

## Install the app

Download the installer for your system from the [releases page](https://github.com/chethanyadav456/oppwire/releases/latest). Builds cover macOS (Apple Silicon and Intel), Windows and Linux (AppImage and `.deb`). The builds are not yet signed by a registered developer, so your system warns you on first launch:

- **macOS:** open the app once, then go to **System Settings > Privacy & Security** and click **Open Anyway**.
- **Windows:** in the SmartScreen box, click **More info**, then **Run anyway**.
- **Linux:** make the AppImage executable with `chmod +x`.

### Or build from source

You need Node 22+, Rust (via rustup), Python 3.12 with [uv](https://docs.astral.sh/uv/).

```sh
git clone https://github.com/chethanyadav456/oppwire.git
cd oppwire/app && npm install
npm run tauri:build
```

## Optional: Tesseract

Reading text in images needs Tesseract.

- macOS: `brew install tesseract`
- Debian or Ubuntu: `sudo apt install tesseract-ocr`
- Windows: use the UB Mannheim installer

On Linux you also need a Secret Service keyring (GNOME Keyring or KWallet) to store API keys.

## Load the extension

The extension needs a Chromium browser, version 123 or newer.

1. Download [oppwire-extension.zip](https://github.com/chethanyadav456/oppwire/releases/latest/download/oppwire-extension.zip).
2. Unzip it into a folder you will keep. The browser loads it from there every time.
3. Open `chrome://extensions` and turn on **Developer mode**.
4. Click **Load unpacked** and choose the unzipped folder.

If you build from source, choose the repository's `extension/` folder instead. To update, replace the folder's files and click the reload button on the extension.

## Pair the two

1. In the app, open **Sources** and click **Pair new browser**. You get a 6-digit code.
2. Click the Oppwire icon in the browser toolbar, then **Pair**.
3. Enter the code.

A code works once and expires after 5 minutes. You can pair several browser profiles and remove any of them from **Sources**.

Now scroll one of your feeds. Posts appear in the app.
