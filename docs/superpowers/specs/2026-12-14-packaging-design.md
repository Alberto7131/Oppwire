# Packaging: signed installers, auto-update, more platforms

## Intent

A public launch: a stranger downloads Oppwire for macOS, Windows or Linux, installs it without scary warnings where possible, and gets new versions without reinstalling.

Today only an unsigned Apple Silicon build made by hand exists, there is no updater, and quitting the app leaves the backend running.

## Goals

- Quitting, crashing or updating the app always stops its backend.
- One tag push builds installers for every platform and puts them in a draft release.
- macOS builds are signed and notarized, Windows builds are signed, once the certificates exist.
- An installed app offers a new version and installs it when the user says so.

## Not in this work

Publishing the browser extension to the Chrome Web Store, bundling Tesseract, app stores (Mac, Microsoft, Flathub), ARM builds for Windows and Linux, silent updates, making the repository public or changing the licence.

## Approaches

| Approach | Trade-off |
|---|---|
| In stages | Each stage usable alone, nothing waits on certificates. |
| Mac only, finished | Quickest polished launch, no other platforms. |
| **Everything at once (chosen)** | One change covering all platforms. Signing and updating stay unproven until the certificates and a public repository exist. |

## What has to come from you

Nothing below is stored in the repository. I never see the secret values.

| What | Cost | Needed for |
|---|---|---|
| Apple Developer account, a Developer ID certificate and an app-specific password, added as GitHub secrets | $99 a year | macOS signing and notarization |
| Updater key pair: you run one command, the private key and its password become secrets, the public key becomes a repository variable that the release build puts in the app config | free | auto-update |
| Public repository with an open-source licence | free | downloads, auto-update, free build minutes, SignPath |
| SignPath Foundation application, after the repository is public | free | Windows signing |

Each signing step is skipped with a clear notice while its secret is missing, so builds work from the first day.

## Design

Items marked (my call) were not discussed; overrule any of them.

### Backend lifetime
- The app keeps a pipe open to the backend. When the pipe closes, for any reason including a crash or force quit, the backend exits (my call). Running the backend by hand is unaffected.
- The backend claims its port before reporting its token. If another process holds the port, the app says so instead of showing a connection that does not work (my call).

### Platforms
| Platform | Installer | Signed | Updates itself |
|---|---|---|---|
| macOS, Apple Silicon | `.dmg` | yes | yes |
| macOS, Intel | `.dmg` | yes | yes |
| Windows x64 | setup `.exe` | yes, through SignPath (my call) | yes |
| Linux x64 | AppImage and `.deb` (my call) | no | AppImage only |

- Intel Macs are at risk: the pinned `onnxruntime`, used by speech reading and the classifier, ships no Intel Mac package. An older version is pinned for that platform only. If that does not work, Intel is dropped and you are told.
- Each platform builds on its own GitHub Actions machine, because the frozen backend cannot be cross-compiled.
- Platform differences found on the way (paths, window chrome) are fixed as part of this work.

### Releases
- Pushing a `v*` tag builds everything and creates a **draft** release on this repository (my call). You publish it. The tag must match the app version.
- A second workflow runs the tests on all three systems for pull requests and `main`.
- Until the repository is public these runs use your paid private-repository minutes, and Mac minutes cost the most. Running them needs a push, which I ask about first.

### Auto-update
- The app checks the latest published release at start (my call). It never installs on its own:

```
 Oppwire 0.2.0 is available.        [ Update and restart ]  [ Later ]
```

- Updates are verified against the public key before installing. A failed or offline check is silent; a failed install says why and leaves the current version working.
- The check is a request to GitHub. The README's privacy section says so.

### Docs
- README: how to release, what each secret is, per-platform requirements (Tesseract, Linux keyring).
- The landing page FAQ about unsigned builds and platforms is re-checked on its launch checklist, not changed now.

## Proof

| Claim | Proven by | When |
|---|---|---|
| Backend stops with the app | automated test, plus killing the built app | during this work |
| Installers build and the backend starts on each platform | the release workflow | during this work, after you allow a push |
| Signing and notarization | a release run with your secrets, then installing on a clean Mac and Windows machine | when you have them |
| Update from one version to the next | two published releases | after the repository is public |

The roadmap line is ticked only when all four are done.

## Known limits
- A new Windows publisher can still see a SmartScreen warning until downloads build up reputation.
- Windows and Linux builds are tested by CI only; nobody has clicked through them on a real machine.

## Left to the builder
Workflow layout, installer settings, entitlements, how the update banner is wired.
