#!/usr/bin/env bash
# Freezes the Python backend into src-tauri/binaries/oppwire-backend-<target-triple> (the name Tauri expects).
set -euo pipefail
cd "$(dirname "$0")/../.."
triple="$(rustc -vV | sed -n 's/^host: //p')"
ext=""; case "$triple" in *windows*) ext=".exe";; esac
cd backend  # PyInstaller resolves relative --add-data against --specpath, so the paths below are absolute
uv run --with pyinstaller pyinstaller --noconfirm --clean --onefile --name oppwire-backend \
  --add-data "$PWD/prompts:prompts" --add-data "$PWD/oppwire/migrations:oppwire/migrations" \
  --collect-submodules uvicorn --collect-submodules keyring.backends --collect-submodules alembic \
  --collect-submodules yt_dlp --collect-all yt_dlp_ejs --collect-data faster_whisper --collect-all ctranslate2 \
  --distpath ../app/src-tauri/binaries --workpath /tmp/oppwire-pyi --specpath /tmp/oppwire-pyi \
  sidecar_entry.py
mv "../app/src-tauri/binaries/oppwire-backend$ext" "../app/src-tauri/binaries/oppwire-backend-$triple$ext"
echo "sidecar built: app/src-tauri/binaries/oppwire-backend-$triple$ext"
