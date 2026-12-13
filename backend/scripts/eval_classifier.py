"""Does the local model, trained on the seed posts alone, beat the keyword rules? Exit code 1 if it does not.

    cd backend && uv run python scripts/eval_classifier.py
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

import numpy as np

BACKEND = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(BACKEND))

from oppwire.learn.embedder import load_embedder  # noqa: E402
from oppwire.learn.learner import SEED_PATH  # noqa: E402
from oppwire.learn.model import fit  # noqa: E402
from oppwire.llm.base import PostView, UserPrefs  # noqa: E402
from oppwire.llm.builtin import classify_builtin  # noqa: E402


def read(path: Path) -> list[dict]:
    return [json.loads(line) for line in path.read_text(encoding="utf-8").splitlines() if line.strip()]


def main() -> int:
    seeds, holdout = read(SEED_PATH), read(BACKEND / "tests" / "data" / "holdout_posts.jsonl")
    embedder = load_embedder()
    head = fit(embedder.embed([s["text"] for s in seeds]), [s["category"] for s in seeds], np.ones(len(seeds)))
    probabilities = head.proba(embedder.embed([h["text"] for h in holdout]))
    right: dict[str, list[int]] = {}
    for item, row in zip(holdout, probabilities):
        post = PostView(id="eval", source="x", text=item["text"])
        best = int(row.argmax())
        rules = classify_builtin(post, UserPrefs()).category
        model = classify_builtin(post, UserPrefs(), learned=(head.classes[best], float(row[best]))).category
        score = right.setdefault(item["category"], [0, 0, 0])
        score[0] += rules == item["category"]
        score[1] += model == item["category"]
        score[2] += 1
    total = np.array(list(right.values())).sum(axis=0)
    print(f"{'category':<13}{'rules':>8}{'model':>8}{'posts':>8}")
    for category, (rules, model, n) in right.items():
        print(f"{category:<13}{rules:>8}{model:>8}{n:>8}")
    print(f"{'accuracy':<13}{total[0] / total[2]:>8.0%}{total[1] / total[2]:>8.0%}{total[2]:>8}")
    return 0 if total[1] > total[0] else 1


if __name__ == "__main__":
    sys.exit(main())
