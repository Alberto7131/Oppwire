# Own Classifier and Feedback Loop Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Oppwire classifies posts with a local model that learns categories from the user's corrections and ordering from Save, Done and Dismiss.

**Architecture:** The keyword rules stay as the first pass. A `Learner` embeds each post with a local ONNX model, trains two small numpy logistic regressions, and refines the built-in result before the AI-provider gate. User corrections and the taste shift are applied when posts are read, so no classifier can overwrite them.

**Tech Stack:** FastAPI, SQLAlchemy, Alembic, numpy, onnxruntime, tokenizers, huggingface_hub (all already in `backend/uv.lock`), React, TypeScript.

**Spec:** `docs/superpowers/specs/2026-12-14-own-classifier-feedback-design.md`

## Global Constraints

- No new third-party package is installed. Add `numpy`, `onnxruntime`, `tokenizers`, `huggingface-hub` to `backend/pyproject.toml` since they are now imported directly; `uv lock` must not change any version.
- Embedding model: `Xenova/multilingual-e5-small`, revision `761b726dd34fb83930e26aab4e9ac3899aa1fa78`, files `onnx/model_quantized.onnx` (about 120 MB) and `tokenizer.json`.
- Post text and feedback never leave the machine. Tests download nothing.
- Without the model the app behaves as today, and corrections still apply.
- Taste: positive is saved or done, negative is dismissed and neither saved nor done, at least 5 of each, shift is -1, 0 or +1, never on noise.
- Precedence for category: user correction, then AI provider, then local model, then keyword rules.
- Work on branch `feat/own-classifier`. One commit per task. No attribution lines, no em dashes, no push.

## Review Focus

1. Offline or a half-finished download: classification continues with rules, status reads "unavailable", next start retries. (Task 3)
2. Past clicks on posts the backend no longer has must not block the feedback queue. (Task 5)
3. Undoing a dismiss that drops the count below 5 must remove every taste shift. (Task 3)
4. A bug in the learner must not stop AI-provider classification. (Task 3)
5. A post edited or re-read (new image or video text) must be embedded again, not judged on its old vector. (Task 3)

---

### Task 1: Learner maths and embedder

**Files:**
- Create: `backend/oppwire/learn/__init__.py`, `backend/oppwire/learn/model.py`, `backend/oppwire/learn/embedder.py`
- Modify: `backend/pyproject.toml`
- Test: `backend/tests/test_learn_model.py`

**Interfaces:**
- Produces: `model.fit(X: np.ndarray, y: list[str], sample_weight: np.ndarray) -> LogReg`; `LogReg.classes: list[str]`; `LogReg.proba(X: np.ndarray) -> np.ndarray` shaped `(n, len(classes))`
- Produces: `embedder.ModelUnavailable(Exception)`; `embedder.load_embedder() -> OnnxEmbedder`; `OnnxEmbedder.name = "multilingual-e5-small"`; `OnnxEmbedder.embed(texts: list[str]) -> np.ndarray` (float32, unit rows)

- [ ] **Step 1: Write the failing test**

```python
import numpy as np

from oppwire.learn.model import fit

X = np.array([[1, 0], [0.9, 0.1], [0, 1], [0.1, 0.9]], dtype=np.float32)


def test_fit_separates_classes_and_returns_probabilities():
    head = fit(X, ["a", "a", "b", "b"], np.ones(4))
    p = head.proba(X)
    assert [head.classes[i] for i in p.argmax(1)] == ["a", "a", "b", "b"]
    assert np.allclose(p.sum(1), 1)


def test_sample_weight_outvotes_a_contradicting_label():
    same = np.array([[1, 0], [1, 0]], dtype=np.float32)
    head = fit(same, ["a", "b"], np.array([1.0, 5.0]))
    assert head.classes[head.proba(same[:1]).argmax()] == "b"


def test_a_rare_class_is_not_swamped():
    Xs = np.array([[1, 0]] * 20 + [[0, 1]], dtype=np.float32)
    head = fit(Xs, ["a"] * 20 + ["b"], np.ones(21))
    assert head.classes[head.proba(Xs[-1:]).argmax()] == "b"
```

Note: in the second test the two rows are identical, so class balancing must be computed from summed sample weight and then must not cancel the 5:1 preference. Balance by the number of rows per class, not by their weight.

- [ ] **Step 2:** `cd backend && uv run pytest tests/test_learn_model.py -q`. Expected: import error.
- [ ] **Step 3:** Implement `model.py`: multinomial logistic regression, full-batch gradient descent, L2 penalty, each row's weight multiplied by `n / (k * rows_in_its_class)`.
- [ ] **Step 4:** Implement `embedder.py`. `hf_hub_download` with the pinned revision, `tokenizers.Tokenizer.from_file`, `onnxruntime.InferenceSession` on CPU. Prefix each text with `"query: "`, truncate to 512 tokens, batch 32, mean-pool over the attention mask, L2-normalise. Any failure to download or load raises `ModelUnavailable` with no post text in the message.
- [ ] **Step 5:** Run the tests (expected: PASS), then once with the real model:

`uv run python -c "from oppwire.learn.embedder import load_embedder as l; v=l().embed(['We are hiring','hum hiring kar rahe hain','my cat is asleep']); print(v.shape, v[0]@v[1], v[0]@v[2])"`

Expected: shape `(3, 384)` and the first similarity higher than the second.
- [ ] **Step 6:** Commit: `Add local embedder and logistic regression`

### Task 2: Feedback storage, API and read-time override

**Files:**
- Create: `backend/oppwire/migrations/versions/0005_feedback.py`
- Modify: `backend/oppwire/models.py`, `backend/oppwire/schemas.py`, `backend/oppwire/routes/admin.py`, `backend/oppwire/llm/builtin.py` (rename `_BASE` to `BASE_PRIORITY`)
- Test: `backend/tests/test_feedback.py`, `backend/tests/test_migration.py`

**Interfaces:**
- Produces: table `feedback(post_id PK FK cascade, category String(16) NULL, saved, done, dismissed Boolean, updated_at UTCDateTime)`; table `embeddings(post_id PK FK cascade, model String(128), vector LargeBinary)`; column `posts.taste Integer NOT NULL default 0`; models `Feedback`, `Embedding`, `Post.taste`
- Produces: `PUT /admin/posts/{post_id}/feedback`, body `FeedbackIn{category: Category|None, saved: bool|None, done: bool|None, dismissed: bool|None}`, 204. Only fields present in the body change (`model_fields_set`); `"category": null` removes a correction; empty body is 422; unknown post is 404
- Produces: every `classification` in `GET /admin/posts` gains `corrected: bool` and `taste: int`, with `category` and `priority` already effective

- [ ] **Step 1: Write the failing tests**

```python
import pytest

from conftest import make_post
from oppwire.llm.base import UserPrefs
from oppwire.llm.worker import builtin_pass
from oppwire.models import Feedback
from oppwire.schemas import post_id

HIRING = "We're hiring a Rust engineer. Apply by Friday, closes soon!"   # opportunity, priority 4
CHATTY = "good morning everyone, hope you have a lovely day"             # noise, priority 1


@pytest.fixture
def ctx(client, dev, admin, app):
    class C:
        def add(self, text, n=1, classify=True):
            post = make_post(n, text=text)
            client.post("/ingest", json={"posts": [post]}, headers=dev)
            if classify:
                with app.state.session_factory() as s:
                    builtin_pass(s, UserPrefs())
            return post_id("x", post["native_id"])

        def send(self, pid, **body):
            return client.put(f"/admin/posts/{pid}/feedback", json=body, headers=admin).status_code

        def shown(self, pid):
            return next(p for p in client.get("/admin/posts", headers=admin).json()["items"] if p["id"] == pid)["classification"]

    return C()


def test_correction_wins_and_survives_reclassify(ctx, client, admin):
    pid = ctx.add(HIRING)
    assert ctx.send(pid, category="noise") == 204
    assert (ctx.shown(pid)["category"], ctx.shown(pid)["priority"], ctx.shown(pid)["corrected"]) == ("noise", 1, True)
    client.post(f"/admin/posts/{pid}/reclassify", headers=admin)
    assert ctx.shown(pid)["category"] == "noise"
    ctx.send(pid, category=None)
    assert (ctx.shown(pid)["category"], ctx.shown(pid)["corrected"]) == ("opportunity", False)


def test_correcting_from_noise_gives_the_category_its_normal_priority(ctx):
    pid = ctx.add(CHATTY)
    ctx.send(pid, category="event")
    assert ctx.shown(pid)["priority"] == 3


def test_partial_update_keeps_other_fields(ctx, app):
    pid = ctx.add(HIRING)
    ctx.send(pid, saved=True)
    ctx.send(pid, dismissed=True)
    with app.state.session_factory() as s:
        row = s.get(Feedback, pid)
        assert (row.saved, row.dismissed, row.done, row.category) == (True, True, False, None)


def test_bad_requests(ctx):
    pid = ctx.add(HIRING)
    assert ctx.send("nope", saved=True) == 404
    assert ctx.send(pid) == 422
    assert ctx.send(pid, category="spam") == 422


def test_feedback_before_classification_is_accepted(ctx):
    pid = ctx.add(HIRING, classify=False)
    assert ctx.send(pid, category="news") == 204
    assert ctx.shown(pid) is None


def test_category_filter_uses_the_correction(ctx, client, admin):
    pid = ctx.add(HIRING)
    ctx.send(pid, category="news")
    assert [p["id"] for p in client.get("/admin/posts?category=news", headers=admin).json()["items"]] == [pid]
```

Add to `test_migration.py` a `test_0005_adds_feedback_and_downgrades` in the shape of the 0004 test: after `head`, tables `feedback` and `embeddings` exist and `posts` has `taste`; after downgrade to `0004` they are gone and an inserted classification row is still there.

- [ ] **Step 2:** `uv run pytest tests/test_feedback.py tests/test_migration.py -q`. Expected: FAIL.
- [ ] **Step 3:** Write the migration (no batch mode, see the comment in 0004) and models.
- [ ] **Step 4:** Add `FeedbackIn`, the route, and `effective(classification: dict | None, corrected: str | None, taste: int) -> dict | None` in `admin.py`, called from `list_posts` after an outer join on `Feedback`. Order: apply the correction (noise gives 1, otherwise `max(priority, BASE_PRIORITY[corrected])`), then add `taste` and clamp to 1..5 unless the category is noise; the returned `taste` is the shift actually applied. The category filter becomes `func.coalesce(Feedback.category, Classification.category)`. `min_priority` keeps filtering the stored value: mark it `# shortcut:` (the app does not use it).
- [ ] **Step 5:** `uv run pytest -q`. Expected: all pass.
- [ ] **Step 6:** Commit: `Store post feedback and apply corrections when posts are read`

### Task 3: Learner and wiring

**Files:**
- Create: `backend/oppwire/learn/learner.py`, `backend/prompts/seed_posts.jsonl`
- Modify: `backend/oppwire/llm/builtin.py`, `backend/oppwire/llm/worker.py`, `backend/oppwire/main.py`, `backend/oppwire/routes/admin.py`, `backend/oppwire/routes/ingest.py`
- Test: `backend/tests/test_learner.py`

**Interfaces:**
- Consumes: `fit`, `LogReg`, `load_embedder`, `ModelUnavailable` (Task 1); `Feedback`, `Embedding`, `Post.taste` (Task 2)
- Produces: `classify_builtin(post, prefs, learned: tuple[str, float] | None = None)`. `learned` is `(category, probability)`; it replaces category and confidence unless the post is promo, avoided or under 15 characters. Priority is then worked out from that category as today
- Produces: `Learner(load=load_embedder, seeds: Path = SEED_PATH)`, `.state` in `"downloading" | "ready" | "unavailable"`, `.load() -> None` (never raises), `.step(db: Session, prefs: UserPrefs) -> dict` with keys `embedded`, `retrained`, `rescored`
- Produces: `Worker(session_factory, secrets, ..., learner=None)`; `app.state.learner`; `GET /admin/learning -> {"model": str, "corrections": int, "kept": int, "dismissed": int}`

`step` in order, doing nothing while there is no embedder:
1. Embed up to 128 posts with no vector for this model name (text from `_view`). Rows from another model are replaced.
2. If feedback (newest `updated_at`, row count) or the newest provider classification id changed, or there is no head yet: retrain. Category labels: seeds (weight 1), each post's latest error-free provider classification (weight 1), corrections (weight 5, overriding the provider label); newest 5000 posts. Taste head only with 5 of each, else none. Recompute `posts.taste` for all embedded posts: +1 at probability >= 0.7, -1 at <= 0.3, else 0, and 0 with no head.
3. Without a retrain, set `taste` for the newly embedded posts only.
4. Rewrite in place the current `builtin` classifications of embedded posts: all of them after a retrain, otherwise those with `model IS NULL` or just embedded. Set category, priority, confidence, `model=embedder.name`; keep `provider="builtin"`.

`reclassify()` deletes the `Embedding` rows of the posts it rewrites, so media re-reads embed again. Ingest does not reclassify a changed caption, so `_apply` in `ingest.py` also deletes the row when a stored post's text differs.

`seed_posts.jsonl`: one `{"category": ..., "text": ...}` per line, at least 30 per category, written by you (not copied from real posts), with some Hindi, Telugu and romanised lines. It sits in `prompts/`, which the sidecar build already bundles.

- [ ] **Step 1: Write the failing tests**

```python
import json
import zlib

import numpy as np
import pytest
from sqlalchemy import select

from conftest import make_post
from oppwire.learn.embedder import ModelUnavailable
from oppwire.learn.learner import Learner
from oppwire.llm.base import UserPrefs
from oppwire.llm.worker import builtin_pass, reclassify, write_classification
from oppwire.models import Classification, Embedding, Post
from oppwire.schemas import ClassificationOut, post_id

SEEDS = {"opportunity": "hiring engineer role apply", "event": "meetup rsvp join evening",
         "concept": "tutorial explained deep dive", "news": "announced release launch today",
         "noise": "good morning lovely day"}


class FakeEmbedder:
    name = "fake"

    def embed(self, texts):
        out = np.zeros((len(texts), 256), dtype=np.float32)
        for i, t in enumerate(texts):
            for w in t.lower().split():
                out[i, zlib.crc32(w.encode()) % 256] += 1
        return out / np.maximum(np.linalg.norm(out, axis=1, keepdims=True), 1e-9)


@pytest.fixture
def seeds(tmp_path):
    path = tmp_path / "seeds.jsonl"
    path.write_text("\n".join(json.dumps({"category": c, "text": t}) for c, t in SEEDS.items() for _ in range(3)))
    return path


@pytest.fixture
def ctx(client, dev, admin, app, seeds):
    class C:
        learner = Learner(load=FakeEmbedder, seeds=seeds)
        n = 0

        def add(self, text):
            self.n += 1
            post = make_post(self.n, text=text)
            client.post("/ingest", json={"posts": [post]}, headers=dev)
            return post_id("x", post["native_id"])

        def step(self):
            with app.state.session_factory() as s:
                builtin_pass(s, UserPrefs())
                return self.learner.step(s, UserPrefs())

        def send(self, pid, **body):
            client.put(f"/admin/posts/{pid}/feedback", json=body, headers=admin)

        def current(self, pid):
            with app.state.session_factory() as s:
                return s.scalars(select(Classification).where(Classification.post_id == pid, Classification.is_current.is_(True))).one()

        def taste(self, pid):
            with app.state.session_factory() as s:
                return s.get(Post, pid).taste

    c = C()
    c.learner.load()
    return c


def test_correction_teaches_similar_posts(ctx):
    a, b = ctx.add("zorb quux blimp fandango alpha"), ctx.add("zorb quux blimp fandango beta")
    ctx.step()
    ctx.send(a, category="event")
    ctx.step()
    row = ctx.current(b)
    assert (row.category, row.provider, row.model, row.priority) == ("event", "builtin", "fake", 3)


def test_hard_rules_beat_the_model(ctx):
    pid = ctx.add("GIVEAWAY hiring engineer role apply, follow me")
    ctx.step()
    assert (ctx.current(pid).category, ctx.current(pid).priority) == ("noise", 1)


def test_taste_needs_five_of_each_and_goes_away_on_undo(ctx):
    liked = [ctx.add(f"rust compiler systems work {i}") for i in range(5)]
    hated = [ctx.add(f"crypto airdrop moon token {i}") for i in range(5)]
    fresh_good, fresh_bad = ctx.add("rust compiler systems work new"), ctx.add("crypto airdrop moon token new")
    ctx.step()
    for p in liked:
        ctx.send(p, saved=True)
    for p in hated[:4]:
        ctx.send(p, dismissed=True)
    ctx.step()
    assert ctx.taste(fresh_good) == 0
    ctx.send(hated[4], dismissed=True)
    ctx.step()
    assert (ctx.taste(fresh_good), ctx.taste(fresh_bad)) == (1, -1)
    ctx.send(hated[4], dismissed=False)
    ctx.step()
    assert (ctx.taste(fresh_good), ctx.taste(fresh_bad)) == (0, 0)


def test_provider_results_are_not_rewritten(ctx, app):
    pid = ctx.add("zorb quux blimp fandango")
    with app.state.session_factory() as s:
        write_classification(s, pid, ClassificationOut(id=pid, summary="llm", category="news", priority=2, confidence=0.9), "ollama", "m")
        s.commit()
    ctx.step()
    assert (ctx.current(pid).category, ctx.current(pid).model) == ("news", "m")


def test_reclassify_drops_the_old_vector(ctx, app):
    pid = ctx.add("meetup rsvp join evening")
    ctx.step()
    with app.state.session_factory() as s:
        reclassify(s, None, pid)
        assert s.get(Embedding, pid) is None
    assert ctx.step()["embedded"] == 1


def test_an_edited_caption_is_embedded_again(ctx, client, dev):
    ctx.add("meetup rsvp join evening")
    ctx.step()
    client.post("/ingest", json={"posts": [make_post(1, text="announced release launch today")]}, headers=dev)
    assert ctx.step()["embedded"] == 1


def test_missing_model_leaves_the_rules_in_charge(ctx, seeds):
    def broken():
        raise ModelUnavailable("offline")

    ctx.learner = Learner(load=broken, seeds=seeds)
    ctx.learner.load()
    assert ctx.learner.state == "unavailable"
    pid = ctx.add("zorb quux blimp fandango")
    assert ctx.step() == {"embedded": 0, "retrained": False, "rescored": 0}
    assert ctx.current(pid).model is None


def test_status_counts(ctx, client, admin):
    pid = ctx.add("meetup rsvp join evening")
    ctx.send(pid, category="news", saved=True)
    assert client.get("/admin/learning", headers=admin).json() == {"model": "downloading", "corrections": 1, "kept": 1, "dismissed": 0}
```

Add to `tests/test_worker.py`:

```python
async def test_a_broken_learner_does_not_stop_the_provider(ctx):
    class Broken:
        def step(self, db, prefs):
            raise RuntimeError("boom")

    ctx.worker.learner = Broken()
    ctx.ingest(HIRING)
    ctx.configure()
    await ctx.worker.run_once()
    assert ctx.provider.batches
```

- [ ] **Step 2:** `uv run pytest tests/test_learner.py tests/test_worker.py -q`. Expected: FAIL.
- [ ] **Step 3:** Implement `learned` in `classify_builtin`, the seed file, `Learner`, and the embedding delete in `reclassify`.
- [ ] **Step 4:** Wire up. In `Worker.run_once`, call `await self._db(self.learner.step, s.prefs)` right after `builtin_pass` (so the provider gate sees the model's confidence), inside a `try` that logs `learner_error` with the exception type only. In `main.py`, build one `Learner`, pass it to `Worker`, and under `config.run_worker` start `learner.load` in a daemon thread (a download must not block startup or shutdown). Add `GET /admin/learning`; `kept` counts saved or done, `dismissed` counts dismissed and neither.
- [ ] **Step 5:** `uv run pytest -q`. Expected: all pass, no network.
- [ ] **Step 6:** Commit: `Learn categories and taste from feedback`

### Task 4: Does the model beat the keywords?

**Files:**
- Create: `backend/tests/data/holdout_posts.jsonl`, `backend/scripts/eval_classifier.py`

**Interfaces:**
- Consumes: `load_embedder`, `fit`, `classify_builtin`, `SEED_PATH`

- [ ] **Step 1:** Write at least 20 holdout posts per category in the seed format. Write them without rereading the seed file; vary wording, length and language.
- [ ] **Step 2:** The script trains the category head on the seeds only, then prints accuracy and a per-category table for (a) `classify_builtin(post, UserPrefs())` and (b) the same with `learned=`. Exit code 1 unless (b) is strictly more accurate than (a).
- [ ] **Step 3:** `cd backend && uv run python scripts/eval_classifier.py` (add the backend directory to `sys.path` inside the script). Expected: exit 0.

If it fails, you may add or fix seed lines. Never edit the holdout to make it pass. If it still loses, stop and report both numbers to the user: the spec does not allow shipping the model's category then.
- [ ] **Step 4:** Commit: `Check the local model against the keyword rules`

### Task 5: App sends feedback

**Files:**
- Create: `app/src/lib/feedbackSync.ts`
- Modify: `app/src/data/backend.ts`, `app/src/data/store.tsx`, `app/src/data/types.ts`
- Test: `app/src/lib/feedbackSync.test.ts`

**Interfaces:**
- Produces: `FeedbackPatch = { saved?: boolean; done?: boolean; dismissed?: boolean; category?: Category | null }`
- Produces: `feedbackSync(box: { load(): Outbox; save(o: Outbox): void }, send: (id: string, p: FeedbackPatch) => Promise<unknown>)` returning `{ add(id, p): void; flush(): Promise<boolean> }` where `Outbox = Record<string, FeedbackPatch>` and `true` means something was sent
- Produces: store `correct(id: string, category: Category): void`; `Post.classifier.corrected?: boolean`, `.taste?: number`; `backend.getLearning()`

- [ ] **Step 1: Write the failing tests**

```ts
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { feedbackSync, type Outbox } from './feedbackSync.ts';

const box = () => { let v: Outbox = {}; return { load: () => v, save: (n: Outbox) => { v = n; } }; };
const fail = (status?: number) => async () => { throw Object.assign(new Error('no'), { status }); };

test('merges patches for one post and sends once', async () => {
  const b = box(), sent: unknown[] = [];
  const s = feedbackSync(b, async (id, p) => { sent.push([id, p]); });
  s.add('a', { saved: true }); s.add('a', { done: true });
  assert.equal(await s.flush(), true);
  assert.deepEqual(sent, [['a', { saved: true, done: true }]]);
  assert.deepEqual(b.load(), {});
});

test('keeps the patch while the backend is down', async () => {
  const b = box(), s = feedbackSync(b, fail());
  s.add('a', { dismissed: true });
  assert.equal(await s.flush(), false);
  assert.deepEqual(b.load(), { a: { dismissed: true } });
});

test('drops a post the backend does not have and carries on', async () => {
  const b = box(), sent: string[] = [];
  const s = feedbackSync(b, async (id) => { if (id === 'gone') await fail(404)(); sent.push(id); });
  s.add('gone', { saved: true }); s.add('b', { saved: true });
  await s.flush();
  assert.deepEqual(sent, ['b']);
  assert.deepEqual(b.load(), {});
});

test('a change made while sending is not lost', async () => {
  const b = box(), sent: unknown[] = [];
  const s = feedbackSync(b, async (_, p) => { sent.push(p); if (sent.length === 1) s.add('a', { dismissed: false }); });
  s.add('a', { dismissed: true });
  await s.flush(); await s.flush();
  assert.deepEqual(sent, [{ dismissed: true }, { dismissed: false }]);
  assert.deepEqual(b.load(), {});
});
```

- [ ] **Step 2:** `cd app && npm test`. Expected: FAIL.
- [ ] **Step 3:** Implement. Flushes run one at a time. A 4xx other than 401 drops the entry; anything else keeps it and stops the flush.
- [ ] **Step 4:** Wire in. `backend.ts`: `api` errors carry `status`; add `putFeedback`, `getLearning`, and pass `corrected` and `taste` through `toPost`. `store.tsx`: the outbox is persisted with `getSetting`/`setSetting` under `feedbackOutbox`. In live mode `setFlag` adds `saved`, `done` and `dismissed` changes (not `seen` or `notes`) and flushes; `correct` adds the category, updates that post in `livePosts` at once, flushes, then refetches. Each poll tick flushes before fetching. Once only (`feedbackBackfilled`), queue every stored flag that has `saved`, `done` or `dismissed` true.
- [ ] **Step 5:** `npm test && npm run typecheck`. Expected: pass.
- [ ] **Step 6:** Commit: `Send feedback from the app to the backend`

### Task 6: Screens

**Files:**
- Modify: `app/src/ui/types.ts`, `app/src/ui/WhyRanked.tsx`, `app/src/ui/DetailPanel.tsx`, `app/src/data/view.ts`, `app/src/app/Shell.tsx`, `app/src/screens/AiSettings.tsx`

**Interfaces:**
- Consumes: `store.correct`, `backend.getLearning`, `Post.classifier.corrected/taste` (Task 5)
- Produces: `WhyRankedProps` gains `category?: Category; taste?: number; onCorrect?: (c: Category) => void`; `DetailPanelProps` gains `onCorrect?: (c: Category) => void`

- [ ] **Step 1:** `WhyRanked`: a "Category" row holding the existing `ui/Select` (label "Category", the five categories with the labels `CategoryChip` uses, `selected={[category]}`), only when `onCorrect` is given. Under Priority, when `taste` is 1 show "+1, like posts you keep", when -1 show "-1, like posts you dismiss". `view.ts` passes `taste` through `why`.
- [ ] **Step 2:** `view.ts`: a corrected post reads "Classified by: your correction" with no confidence. `Shell.tsx`: `onCorrect` calls `store.correct` and toasts "Category updated" (mock mode: toast only).
- [ ] **Step 3:** `AiSettings`: a section "In-house classifier" above Provider, with this copy:
  - `Learned from {corrections} corrections, {kept} kept and {dismissed} dismissed. Ordering starts learning after 5 kept and 5 dismissed.`
  - ready: `The local model is ready.`
  - downloading: `Downloading the local model (about 120 MB). Keyword rules are used until then.`
  - unavailable: `The local model could not be loaded. Keyword rules are used, and it is tried again at the next start.`
- [ ] **Step 4:** `npm run typecheck`, then `npm run vite` and in the browser check: the control opens, is usable by keyboard, fits the detail panel at narrow width in both themes, and AI Settings shows the section.
- [ ] **Step 5:** Run the app for real (`npm run dev`): correct one post, confirm a similar one follows within about 10 seconds.
- [ ] **Step 6:** Commit: `Add category correction and classifier status`

### Task 7: Build and docs

**Files:**
- Modify: `README.md`, and `app/scripts/build-sidecar.sh` only if Step 1 needs it

- [ ] **Step 1:** `cd app && npm run sidecar`, start the built binary with a temporary `OPPWIRE_DATA_DIR`, and confirm its log has no `learner_error` and the model loads. If imports are missing, add the `--collect-*` flag to the build script.
- [ ] **Step 2:** README: in "What works today" add the local model and feedback; replace "SetFit" in the diagram, the engine steps and the tech stack with what was built; say the model (about 120 MB) is downloaded on first run; tick "Own classifier and feedback loop".
- [ ] **Step 3:** `cd backend && uv run pytest -q`, `cd app && npm test && npm run typecheck`. Expected: pass.
- [ ] **Step 4:** Commit: `Document the local classifier`
