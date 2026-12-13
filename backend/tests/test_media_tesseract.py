import os
import shutil
import sys

import pytest

from oppwire.media import tesseract
from oppwire.media.fetch import MediaError
from oppwire.media.tesseract import find_tesseract, parse_tsv, readable, run_tesseract

HEAD = "level\tpage_num\tblock_num\tpar_num\tline_num\tword_num\tleft\ttop\twidth\theight\tconf\ttext\n"


def word(line, n, conf, text):
    return f"5\t1\t1\t1\t{line}\t{n}\t0\t0\t1\t1\t{conf}\t{text}\n"


def test_parse_tsv_keeps_lines_and_averages_confidence():
    tsv = HEAD + word(1, 1, 90, "Apply") + word(1, 2, 80, "by") + word(2, 1, 70, "Friday")
    assert parse_tsv(tsv) == ("Apply by\nFriday", 80.0)


def test_parse_tsv_drops_words_under_40_confidence_but_counts_them_in_the_mean():
    assert parse_tsv(HEAD + word(1, 1, 12, "§¤#") + word(1, 2, 39, "~~")) == ("", 25.5)
    assert parse_tsv(HEAD + word(1, 1, 90, "20") + word(1, 2, 10, "x") + word(1, 3, 20, "y")) == ("20", 40.0)


def test_parse_tsv_ignores_layout_rows_and_blank_words():
    assert parse_tsv(HEAD + "4\t1\t1\t1\t1\t0\t0\t0\t1\t1\t-1\t\n" + word(1, 1, 95, " ")) == ("", 0.0)


def test_readable_thresholds():
    assert readable("a" * 20, 60)
    assert not readable("a" * 19, 99)
    assert not readable("a" * 40, 59)
    assert not readable("!" * 40, 99)


posix_only = pytest.mark.skipif(sys.platform == "win32", reason="the fake tesseract is a shebang script")


def _script(tmp_path, body):
    exe = tmp_path / "fake-tesseract"
    exe.write_text(f"#!{sys.executable}\n{body}")
    exe.chmod(0o755)
    return str(exe)


@posix_only
async def test_run_tesseract_passes_an_argument_list_and_cleans_up(tmp_path):
    log = tmp_path / "argv"
    exe = _script(tmp_path, "import sys\n"
                            f"open({str(log)!r}, 'w').write('\\n'.join(sys.argv[1:]))\n"
                            f"print({(HEAD + word(1, 1, 90, 'Apply'))!r})\n")
    assert await run_tesseract(b"img", exe) == ("Apply", 90.0)
    path, out, fmt = log.read_text().split("\n")
    assert (out, fmt) == ("stdout", "tsv")
    assert not os.path.exists(path)


@posix_only
async def test_run_tesseract_failure_is_a_media_error(tmp_path):
    with pytest.raises(MediaError):
        await run_tesseract(b"img", _script(tmp_path, "raise SystemExit(1)\n"))


async def test_run_tesseract_that_cannot_start_is_a_media_error(tmp_path):
    with pytest.raises(MediaError):
        await run_tesseract(b"img", str(tmp_path / "missing"))


def test_find_tesseract_falls_back_when_path_is_bare(tmp_path, monkeypatch):
    monkeypatch.setattr(shutil, "which", lambda _: None)
    assert "/opt/homebrew/bin/tesseract" in tesseract.FALLBACKS
    exe = _script(tmp_path, "")
    monkeypatch.setattr(tesseract, "FALLBACKS", (exe,))
    assert find_tesseract() == exe
    monkeypatch.setattr(tesseract, "FALLBACKS", ())
    assert find_tesseract() is None
