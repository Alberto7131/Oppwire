"""Reads image text with the user's Tesseract install."""
from __future__ import annotations

import asyncio
import shutil
import tempfile
from pathlib import Path

from .fetch import MediaError

TIMEOUT = 60
# An app launched from the desktop has a bare PATH, so look where installers put it.
FALLBACKS = ("/opt/homebrew/bin/tesseract", "/usr/local/bin/tesseract", "/usr/bin/tesseract",
             r"C:\Program Files\Tesseract-OCR\tesseract.exe")
MIN_WORD_CONF = 40  # below this, words are mostly noise from art or a script with no language data
MIN_CHARS, MIN_CONF = 20, 60


def find_tesseract() -> str | None:
    return next((p for p in (shutil.which("tesseract"), *FALLBACKS) if p and Path(p).is_file()), None)


def parse_tsv(tsv: str) -> tuple[str, float]:
    """Returns (text of the trusted words, mean confidence 0 to 100 over every word, so junk drags it down)."""
    lines: dict[tuple[str, ...], list[str]] = {}
    confs: list[float] = []
    for row in tsv.splitlines()[1:]:
        cols = row.split("\t")
        if len(cols) < 12 or cols[0] != "5" or not cols[11].strip():
            continue
        try:
            conf = float(cols[10])
        except ValueError:
            continue
        if conf < 0:
            continue
        confs.append(conf)
        if conf >= MIN_WORD_CONF:
            lines.setdefault(tuple(cols[1:5]), []).append(cols[11].strip())
    return "\n".join(" ".join(words) for words in lines.values()), sum(confs) / len(confs) if confs else 0.0


def readable(text: str, conf: float) -> bool:
    return conf >= MIN_CONF and sum(c.isalnum() for c in text) >= MIN_CHARS


async def run_tesseract(data: bytes, exe: str) -> tuple[str, float]:
    with tempfile.TemporaryDirectory(prefix="oppwire-ocr-") as tmp:
        image = Path(tmp) / "image"
        image.write_bytes(data)
        try:
            proc = await asyncio.create_subprocess_exec(exe, str(image), "stdout", "tsv",
                                                        stdout=asyncio.subprocess.PIPE, stderr=asyncio.subprocess.DEVNULL)
            try:
                out, _ = await asyncio.wait_for(proc.communicate(), TIMEOUT)
            finally:
                if proc.returncode is None:  # timed out or the app is shutting down
                    proc.kill()
                    await proc.wait()
        except TimeoutError:
            raise MediaError("Tesseract timed out.") from None
        except OSError as e:
            raise MediaError(f"Tesseract could not run ({type(e).__name__}).") from None
    if proc.returncode != 0:
        raise MediaError("Tesseract could not read the image.")
    return parse_tsv(out.decode("utf-8", "replace"))
