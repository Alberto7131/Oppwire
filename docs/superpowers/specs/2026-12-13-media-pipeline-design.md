# Media pipeline: design

Date: 2026-12-13. Status: awaiting approval.

## Intent

Opportunities and deadlines are often hidden in images and videos. Turn that media into text so those posts are classified and ranked like any other, on the user's machine unless they choose otherwise.

Success: a post whose deadline exists only on a poster shows up with the right category, and with the deadline when an AI provider is on (see Limits).

## Goals

- Read text in images, YouTube captions, and speech in videos.
- Process every post with media except spam.
- Let the user choose how images are read: Tesseract, their AI provider, or Tesseract with the provider as fallback.

## Non-goals

- Reading on-screen text from video frames.
- Bundling external tools into the installer.
- Keeping downloaded media. Temporary files are deleted after reading.
- Entity extraction, embeddings, deduplication or a new classifier.

## Anti-goals

- The feed waiting on media processing.
- Images or audio leaving the machine without the user having chosen that.
- Using the user's browser login without them turning it on.

## Approaches

| Approach | Trade-off | |
|---|---|---|
| Second loop inside the backend | Least new code. A crash in transcription affects the backend | **Chosen** |
| Separate media process | Isolates crashes and memory, adds packaging and a shared database | Rejected |
| Extension grabs media in the browser | No expired links or login walls, but large extension work and hard video capture | Rejected |

## How it works

1. Ingest is unchanged. Posts are classified from their caption immediately.
2. A media loop picks unprocessed posts that have media, newest first. It skips blocked authors, avoided keywords and obvious promos. A "link in bio" caption does not count as promo, here or in the built-in classifier, since event posters rely on it. Blocked authors are app-only today, so the app will send them with the media settings.
3. It reads the media and stores the text on the post, apart from the caption.
4. If it found text, the post is reclassified. Classifiers see the caption followed by the media text.

One failed post never stops the loop. After two failed attempts a post is marked unreadable, and fresh media links from a later ingest reset it.

### Stage 1: images

- Settings: reader (`tesseract`, `ai`, `tesseract_then_ai`), default `tesseract`.
- Fallback triggers when Tesseract returns under 20 readable characters or mean confidence under 60.
- AI reading works with the Anthropic, OpenAI-compatible and Ollama providers, given a model that accepts images. With the Claude Code CLI provider, or with no provider, Tesseract is used and the settings screen says so.
- AI image reads have their own hourly cap, default 30.
- If Tesseract is needed and missing, posts wait without using up an attempt and the settings screen says why.

### Stage 2: YouTube captions

- Fetched with `yt-dlp`. Uploaded captions first, then automatic ones. No video download.

### Stage 3: speech

- `yt-dlp` downloads audio from the post link, `faster-whisper` transcribes it on the CPU. Default model `base`, downloaded on first use. Videos over 15 minutes are skipped.
- The extension must flag video posts on Instagram and LinkedIn, which it does not today.
- Browser cookies: off by default. When the user picks a browser, cookies are used only to retry a download that failed because it needs a login. The setting warns that the platform may flag the account. Oppwire does not store the cookies.
- When cookies are off, or the retry fails, the post says its video could not be read.

## Changes

- **Database:** on `posts`, add `media_text`, `media_status`, `media_error`, `media_attempts` (migration `0003`).
- **API:** `GET/PUT /admin/settings/media` with tool availability; posts include media text and status.
- **App:** a "Media reading" section in AI Settings (on/off per source, image reader, cookie browser, which tools were found). The detail panel shows the media text, labelled by where it came from.

## Safety limits

Media links come from feed content, so they are untrusted:

- Fetch `https` only, from the known media hosts of the four platforms, including after redirects.
- Cap images at 10 MB.
- Give `yt-dlp` only post links on the four platforms.
- Run tools with argument lists, never a shell string.

## Limits

- The built-in classifier only reads dates written as `2026-12-20`. A poster saying "Apply by 20 Dec" gets a deadline only when an AI provider is on.
- Old Instagram and LinkedIn image links expire. On first run only the last 7 days are processed.
- Tesseract must be installed by the user. `yt-dlp` and `faster-whisper` are backend dependencies, which makes the packaged app noticeably larger.
- Transcription on an 8 GB machine is slow, especially with a local Ollama model running.

## Left to the builder

Module layout, how `yt-dlp` is called inside the packaged backend, finding tools when the app is launched without a shell `PATH`, the post text length sent to providers (1500 characters today, needs raising), and UI details within the existing design system.
