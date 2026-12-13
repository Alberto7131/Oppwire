# Own classifier and feedback loop

## Intent

Oppwire classifies posts with its own local model and gets better from what the user tells it, with no AI provider needed. Two things are learned: the right category (from corrections) and what the user cares about (from Save, Done and Dismiss).

Today the built-in classifier is keyword patterns (`backend/oppwire/llm/builtin.py`), Save, Done and Dismiss stay in the app, and there is no way to say a category is wrong.

## Goals

- Correcting a post fixes it at once, and similar posts follow within seconds.
- Posts like the ones the user keeps move up; posts like the ones they dismiss move down.
- Post text and feedback never leave the machine.
- The app still works if the model cannot be downloaded.

## Not in this work

SetFit and PyTorch, GLiNER, deduplication, concept radar, extractive summaries, matching interests by meaning (keyword matching stays), trust and novelty scores, a tunable formula, a "forget what you learned" button.

## Approaches

| Approach | Trade-off |
|---|---|
| **Small embedding model with a simple learner on top (chosen)** | Understands meaning, retrains in seconds, no new Python packages. One model download of roughly 100 MB. |
| Words only | No download, but needs far more examples and misses rewording and other languages. |
| SetFit fine-tuning | Possibly the most accurate, but adds PyTorch to the sidecar and training takes minutes. |

## Design

Items marked (my call) were not discussed; overrule any of them.

### Model
- A multilingual small embedding model in ONNX form (multilingual-e5-small, int8), so Hindi or Telugu posts work (my call). Pinned to one revision, downloaded on first run in the background, as the speech model already is.
- Run with `onnxruntime` and `tokenizers`, already installed for speech reading. The learners are logistic regression in `numpy`.
- One vector per post, stored in the database and recomputed when the post's text changes (including image and video text).

### Category learner
- Trained on, from strongest to weakest: the user's corrections, AI provider labels if a provider is on (my call), and a small set of example posts shipped with the app so it works on day one.
- The model replaces the keyword category only if it beats the keyword rules on a held-out set of examples. That comparison is part of the work.
- Kept as rules: avoided words and obvious promos make a post noise, ISO deadlines, urgency words and interest keywords.
- The model's probability becomes the confidence, so the existing gate still decides what goes to the AI provider.

### Taste learner
- Positive: saved or done. Negative: dismissed. Opening a post counts as neither (my call).
- The example posts stand for "neither", so a post unlike what was kept or dismissed does not move.
- Does nothing until there are at least 5 of each (my call).
- Shifts priority by -1, 0 or +1, on top of whatever classified the post, AI provider included (my call). Boost rules in the app still apply after it.

### Feedback
- `PUT /admin/posts/{id}/feedback` with any of `category`, `saved`, `done`, `dismissed`. One row per post; undo sends `false`, and a `null` category removes a correction.
- The app sends it on every such action, and sends the flags it already holds once, so past clicks count.
- A correction always wins over any classifier. It is applied when posts are read, so reclassifying or reading new image text cannot overwrite it. Correcting to noise sets priority 1; correcting from noise gives the category its normal priority.

### Relearning
- The existing worker retrains after new feedback, then rescores stored posts.

### Screens
- "Why this ranked" tab: a category control to correct the post, and a line when taste moved it ("+1, like posts you keep").
- AI Settings: what the in-house classifier has learned from (number of corrections, kept and dismissed), and whether the model is ready, downloading or unavailable.

### When things fail
- Model missing or download failed: keyword classifier, as today. Corrections still apply to the post itself. Retried on next start.
- Feedback sent while the backend is down: kept in the app and sent again.

## Testing
- A fake embedder, so tests download nothing.
- Cover: a correction survives reclassify; the taste threshold; fallback without the model; feedback undo.
- The held-out comparison runs separately, with the real model.

## Also update
- README: "What works today", the diagram and text that name SetFit, and the roadmap tick.
- The sidecar build, so the example posts are bundled.

## Known limits
- Dismiss can also mean "already seen it", which teaches the taste learner something wrong. The 5 and 5 floor and the one-step shift keep the damage small.
- The shipped examples are written by us, not real feed data, so day-one accuracy is a guess until you have corrected some posts.

## Left to the builder
Table layout and migration, model files and revision, learner settings, sample weights, file layout.
