# Packaging Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Installers for macOS, Windows and Linux built by one tag push, signed when certificates exist, self-updating, with a backend that never outlives the app.

**Architecture:** The shell holds a pipe to the backend and the backend exits when it closes. A release workflow builds each platform natively, signs what it has secrets for, and a final job writes `latest.json` and creates a draft release. The updater is compiled in but only switched on by build-time config.

**Tech Stack:** Tauri 2 (updater and process plugins), GitHub Actions, PyInstaller, Python 3.12, Node 22.

**Spec:** `docs/superpowers/specs/2026-12-14-packaging-design.md`

## Global Constraints

- No secret value is ever committed, printed or asked for. Every signing step is skipped with a `::notice::` while its secret is empty.
- `onnxruntime<=1.23.2` applies only to `sys_platform == 'darwin' and platform_machine == 'x86_64'`. Other platforms keep the locked version.
- Runners: `macos-15` (arm64), `macos-15-intel`, `windows-latest`, `ubuntu-22.04`.
- `latest.json` platform keys: `darwin-aarch64`, `darwin-x86_64`, `windows-x86_64`, `linux-x86_64`.
- The app never installs an update without a click.
- Work on branch `feat/packaging`, one commit per task, no attribution lines, no em dashes. Never push without asking.
- Do not touch `~/.oppwire` or processes you did not start.

## Review Focus

1. A second copy of the app, or a leftover backend, holds the port: a clear message, and the running one is unaffected. (Task 1)
2. The app goes away while the backend is downloading a model or transcribing: it still exits within seconds. (Task 1)
3. An update download fails halfway: the app keeps working. (Task 6)
4. A tag that does not match the app version: the release fails before building. (Task 4)
5. One platform fails to build or sign: no draft release with a `latest.json` pointing at files that are not there. (Tasks 4, 5)

---

### Task 1: The backend stops with the app

**Files:**
- Create: `backend/oppwire/lifetime.py`, `backend/tests/test_lifetime.py`
- Modify: `backend/oppwire/__main__.py`

**Interfaces:**
- Produces: `lifetime.bind(port: int) -> socket.socket` (raises `OSError` when taken; `SO_REUSEADDR` except on Windows)
- Produces: `lifetime.watch(stream, stop: Callable[[], None], hard_exit: Callable[[], None], grace: float = 3.0) -> None`: reads `stream` until end of file, then `stop()`, waits `grace`, `hard_exit()`
- Produces: env `OPPWIRE_EXIT_WITH_PARENT=1` turns the watcher on; a taken port prints `OPPWIRE_ERROR=Port {port} is already in use. Another copy of Oppwire may be running.` to stdout, prints no token, exits 1

- [ ] **Step 1: Write the failing tests**

```python
import io
import os
import socket
import subprocess
import sys
import time
from pathlib import Path

from oppwire.lifetime import watch

BACKEND = Path(__file__).parents[1]


def free_port() -> int:
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        return s.getsockname()[1]


def start(tmp_path, port, **env):
    return subprocess.Popen([sys.executable, "-m", "oppwire"], cwd=BACKEND, stdin=subprocess.PIPE, stdout=subprocess.PIPE, text=True,
                            env=os.environ | {"OPPWIRE_DATA_DIR": str(tmp_path), "OPPWIRE_PORT": str(port), "HF_HUB_OFFLINE": "1"} | env)


def test_watch_stops_then_forces_the_exit():
    calls = []
    watch(io.StringIO(""), lambda: calls.append("stop"), lambda: calls.append("exit"), grace=0)
    assert calls == ["stop", "exit"]


def test_closing_the_pipe_stops_the_backend(tmp_path):
    port = free_port()
    proc = start(tmp_path, port, OPPWIRE_EXIT_WITH_PARENT="1")
    try:
        assert proc.stdout.readline().startswith("OPPWIRE_ADMIN_TOKEN=")
        time.sleep(1)
        assert proc.poll() is None
        proc.stdin.close()
        proc.wait(timeout=10)
    finally:
        proc.kill()


def test_a_taken_port_is_reported_instead_of_a_token(tmp_path):
    with socket.socket() as taken:
        taken.bind(("127.0.0.1", 0))
        taken.listen()
        proc = start(tmp_path, taken.getsockname()[1])
        out, _ = proc.communicate(timeout=30)
    assert proc.returncode == 1
    assert out.startswith("OPPWIRE_ERROR=Port ") and "OPPWIRE_ADMIN_TOKEN" not in out
```

- [ ] **Step 2:** `cd backend && uv run pytest tests/test_lifetime.py -q`. Expected: FAIL.
- [ ] **Step 3:** Implement. `__main__.main`: bind first (before `create_app`, so a second copy does not migrate or start workers), then print the token, then run `uvicorn.Server(uvicorn.Config(app, ...)).run(sockets=[sock])`. Under the env flag start `watch(sys.stdin, ...)` in a daemon thread, `stop` setting `server.should_exit = True` and `hard_exit` calling `os._exit(0)`.
- [ ] **Step 4:** `uv run pytest -q`. Expected: all pass.
- [ ] **Step 5:** Commit: `Stop the backend when the app goes away`

### Task 2: The shell uses it

**Files:**
- Modify: `app/src-tauri/src/main.rs`, `app/src/data/backend.ts` (only if the error message does not reach the banner)

**Interfaces:**
- Consumes: the env flag and `OPPWIRE_ERROR=` line (Task 1)
- Produces: Tauri commands `stop_backend()` and `start_backend()`; after `start_backend`, `backend.connect()` yields the new token

- [ ] **Step 1:** Spawn with `stdin(Stdio::piped())` and `OPPWIRE_EXIT_WITH_PARENT=1`, keeping the `ChildStdin` with the `Child`. Stopping (on `RunEvent::Exit` and in `stop_backend`): drop the stdin, wait up to 5 s with `try_wait`, then `kill`. An `OPPWIRE_ERROR=` line becomes `Phase::Failed` with its text. `start_backend` sets `Phase::Starting` and spawns again.
- [ ] **Step 2:** `cd app/src-tauri && PATH=$HOME/.cargo/bin:$PATH cargo check`. Expected: no errors.
- [ ] **Step 3:** `npm run tauri:build`, start the built `.app` with a temporary `OPPWIRE_DATA_DIR` and `OPPWIRE_PORT=47995` (run the binary inside the bundle directly), then `kill -9` the app process. Expected within 10 s: nothing listens on 47995.
- [ ] **Step 4:** Commit: `Tie the backend's life to the app window`

### Task 3: Builds on every platform

**Files:**
- Create: `backend/scripts/smoke_sidecar.py`, `app/src-tauri/entitlements.plist`, `.github/workflows/ci.yml`
- Modify: `backend/pyproject.toml`, `backend/uv.lock`, `app/scripts/build-sidecar.sh`, `app/src-tauri/tauri.conf.json`

**Interfaces:**
- Produces: `python smoke_sidecar.py <binary>`: starts it with a temporary data dir and free port, waits for `/health`, closes stdin, expects exit within 30 s; exit code 0 only if all of that happened

- [ ] **Step 1:** Pin in `pyproject.toml`: add `"onnxruntime<=1.23.2; sys_platform == 'darwin' and platform_machine == 'x86_64'"` beside `"onnxruntime"`, run `uv lock`. Expected: the only version added is an older `onnxruntime` under that marker. Check with `git diff uv.lock | grep '^[+-]version'`.
- [ ] **Step 2:** Write the smoke script (standard library only) and run it on the local sidecar after `npm run sidecar`. Expected: exit 0.
- [ ] **Step 3:** `build-sidecar.sh`: use a `mktemp -d` work directory instead of `/tmp/oppwire-pyi`; when `APPLE_SIGNING_IDENTITY` is set, pass `--codesign-identity` and `--osx-entitlements-file`. `entitlements.plist` grants `com.apple.security.cs.disable-library-validation`; reference it as `bundle.macOS.entitlements`.
- [ ] **Step 4:** `ci.yml`, on pull requests, pushes to `main` and manual dispatch: matrix over the four runners, running backend `uv run pytest -q`, app `npm test` and `npm run typecheck`, extension `npm test` (Linux only). Linux installs `libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf` and runs `cargo check`.
- [ ] **Step 5:** Commit: `Build and test on macOS, Windows and Linux`

### Task 4: Release helpers

**Files:**
- Create: `app/scripts/release.mjs`, `app/scripts/release.test.mjs`
- Modify: `app/package.json` (add `scripts/*.test.mjs` to `test`)

**Interfaces:**
- Produces: `checkVersions(tag: string, root: string): string`: the version, or throws naming every file that differs among `app/src-tauri/tauri.conf.json`, `app/src-tauri/Cargo.toml`, `app/package.json`, `backend/pyproject.toml`, `backend/oppwire/__init__.py`
- Produces: `latestJson(version: string, repo: string, dir: string, now: Date): object`: reads `*.sig` in `dir`; throws unless all four platforms are present
- Produces: CLI `node release.mjs check <tag>` and `node release.mjs latest <version> <repo> <dir>` (writes `<dir>/latest.json`)
- Asset names: `Oppwire-{version}-macos-arm64.app.tar.gz`, `-macos-x64.app.tar.gz`, `-windows-x64-setup.exe`, `-linux-x64.AppImage`, each with `.sig`; plus `-macos-arm64.dmg`, `-macos-x64.dmg`, `-linux-x64.deb`

- [ ] **Step 1: Write the failing tests**

```js
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { checkVersions, latestJson } from './release.mjs';

const root = fileURLToPath(new URL('../../', import.meta.url));
const assets = ['macos-arm64.app.tar.gz', 'macos-x64.app.tar.gz', 'windows-x64-setup.exe', 'linux-x64.AppImage'];
const dirWith = (names) => {
  const dir = mkdtempSync(join(tmpdir(), 'rel-'));
  for (const n of names) { writeFileSync(join(dir, `Oppwire-1.2.3-${n}`), 'x'); writeFileSync(join(dir, `Oppwire-1.2.3-${n}.sig`), `sig-of-${n}\n`); }
  return dir;
};

test('a tag that matches every declared version passes', () => assert.equal(checkVersions('v0.1.0', root), '0.1.0'));
test('a tag that does not match names the files', () => assert.throws(() => checkVersions('v9.9.9', root), /tauri\.conf\.json/));

test('latest.json covers the four platforms with signatures and release urls', () => {
  const j = latestJson('1.2.3', 'o/r', dirWith(assets), new Date('2027-01-02T03:04:05Z'));
  assert.equal(j.version, '1.2.3');
  assert.equal(j.pub_date, '2027-01-02T03:04:05.000Z');
  assert.deepEqual(Object.keys(j.platforms).sort(), ['darwin-aarch64', 'darwin-x86_64', 'linux-x86_64', 'windows-x86_64']);
  assert.deepEqual(j.platforms['windows-x86_64'], {
    signature: 'sig-of-windows-x64-setup.exe', url: 'https://github.com/o/r/releases/download/v1.2.3/Oppwire-1.2.3-windows-x64-setup.exe',
  });
});

test('a missing platform is an error, not a partial file', () => {
  assert.throws(() => latestJson('1.2.3', 'o/r', dirWith(assets.slice(1)), new Date()), /darwin-aarch64/);
});
```

- [ ] **Step 2:** `cd app && npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement with `node:fs` only.
- [ ] **Step 4:** `npm test`. Expected: PASS.
- [ ] **Step 5:** Commit: `Add version check and update manifest for releases`

### Task 5: Release workflow

**Files:**
- Create: `.github/workflows/release.yml`
- Modify: `.gitignore` (`app/src-tauri/tauri.updater.conf.json`)

**Interfaces:**
- Consumes: `release.mjs` (Task 4), `smoke_sidecar.py` (Task 3)
- Secrets: `APPLE_CERTIFICATE`, `APPLE_CERTIFICATE_PASSWORD`, `APPLE_SIGNING_IDENTITY`, `APPLE_ID`, `APPLE_PASSWORD`, `APPLE_TEAM_ID`, `TAURI_SIGNING_PRIVATE_KEY`, `TAURI_SIGNING_PRIVATE_KEY_PASSWORD`, `SIGNPATH_API_TOKEN`
- Variables: `UPDATER_PUBKEY`, `SIGNPATH_ORGANIZATION_ID`, `SIGNPATH_PROJECT_SLUG`, `SIGNPATH_POLICY_SLUG`

Jobs, triggered by `v*` tags and manual dispatch (a manual run builds everything but creates no release):

1. `check`: `node app/scripts/release.mjs check $TAG`.
2. `build` (needs `check`, four runners, `fail-fast: false`):
   - On macOS with `APPLE_CERTIFICATE`: import it into a temporary keychain **before** the sidecar build.
   - With both updater values: write `tauri.updater.conf.json` = `bundle.createUpdaterArtifacts: true`, `plugins.updater.pubkey`, `plugins.updater.endpoints: ["https://github.com/${{ github.repository }}/releases/latest/download/latest.json"]`, and pass it with `--config`.
   - `npm ci`, `npm run sidecar`, `smoke_sidecar.py`, `npx tauri build`.
   - Windows with SignPath configured, instead of one build: `tauri build --no-bundle`, upload the two `.exe` files, submit (`signpath/github-action-submit-signing-request`, pinned to its newest release tag, `output-artifact-directory` set), copy the signed files back, `tauri bundle`, sign the installer the same way, then regenerate its `.sig` with `tauri signer sign`.
   - Copy outputs to the asset names from Task 4 and upload them as a workflow artifact.
3. `release` (needs `build`, tags only, `permissions: contents: write`): download all artifacts, run `release.mjs latest` when the updater values exist, then `gh release create "$TAG" --draft --generate-notes dist/*`.

- [ ] **Step 1:** Write the workflow. Secrets reach steps only through `env:`; none is echoed.
- [ ] **Step 2:** `npx --yes @action-validator/cli` is not installed here, so check syntax with `python3 -c 'import yaml'` if available, else read it through once against the job list above. Record which was done.
- [ ] **Step 3:** Commit: `Build a draft release from a version tag`

### Task 6: In-app update

**Files:**
- Create: `app/src/lib/update.ts`, `app/src/lib/update.test.ts`, `app/src/app/useUpdate.ts`
- Modify: `app/src/app/Shell.tsx`, `app/src-tauri/Cargo.toml`, `app/src-tauri/src/main.rs`, `app/src-tauri/capabilities/default.json`, `app/package.json`

**Interfaces:**
- Consumes: `stop_backend`, `start_backend` (Task 2)
- Produces: `installUpdate(update: { download(): Promise<void>; install(): Promise<void> }, backend: { stop(): Promise<void>; start(): Promise<void> }): Promise<void>`
- Produces: `useUpdate(): { version: string | null; busy: boolean; error: string | null; install(): void; later(): void }`

- [ ] **Step 1: Write the failing tests**

```ts
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { installUpdate } from './update.ts';

const run = async (failAt?: string) => {
  const log: string[] = [];
  const step = (name: string) => async () => { log.push(name); if (name === failAt) throw new Error(name); };
  const done = installUpdate({ download: step('download'), install: step('install') }, { stop: step('stop'), start: step('start') });
  await done.catch((e: Error) => log.push(`failed:${e.message}`));
  return log;
};

test('downloads first, stops the backend only to install', async () => assert.deepEqual(await run(), ['download', 'stop', 'install']));
test('a failed download leaves the backend running', async () => assert.deepEqual(await run('download'), ['download', 'failed:download']));
test('a failed install starts the backend again', async () => assert.deepEqual(await run('install'), ['download', 'stop', 'install', 'start', 'failed:install']));
```

- [ ] **Step 2:** `cd app && npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement `installUpdate`, then the hook: `check()` once at start in Tauri only, errors ignored; `install` calls `installUpdate` with the two commands (and `backend.connect()` after `start`), then `relaunch()`. Add `@tauri-apps/plugin-updater`, `@tauri-apps/plugin-process`, the two crates, and permissions `updater:default`, `process:allow-restart`. Register the updater plugin only when `context.config().plugins.0` has `updater`.
- [ ] **Step 4:** Banner in `Shell` with the existing `Banner` and `Button`: title `Oppwire {version} is available.`, buttons `Update and restart` and `Later`; while busy the first reads `Updating…` and is disabled; on failure the body shows the error. An existing connection banner takes priority.
- [ ] **Step 5:** `npm test && npm run typecheck && cargo check`, then check the banner in the browser by faking the hook's value temporarily (do not commit that).
- [ ] **Step 6:** Commit: `Offer updates inside the app`

### Task 7: Docs

**Files:**
- Modify: `README.md`

- [ ] **Step 1:** Add "Releasing": bump the five version files, tag, review the draft, publish; a table of every secret and variable from Task 5 and how to get it (including `npx tauri signer generate`); what each platform needs (Tesseract; a Secret Service keyring on Linux). Add the update check to Privacy. Leave the roadmap line unticked.
- [ ] **Step 2:** `cd backend && uv run pytest -q`, `cd app && npm test && npm run typecheck`, `cd extension && npm test`. Expected: pass.
- [ ] **Step 3:** Commit: `Document releasing`

## After the tasks

Ask before pushing. Then run `ci.yml` and a manual `release.yml` run, fix what Windows, Linux and Intel turn up, and report that signing and updating are still unproven.
