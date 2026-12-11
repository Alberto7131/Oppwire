# MediaStrip

MediaStrip shows a post's images and video as 88px thumbnails in the detail panel.

**Props:** `items` — `[{kind: "image" | "video", src?, alt, duration?}]` · `more` — count past the visible tiles.

- Thumbnails load from Oppwire's local cache, never from the platform. Without a cached file, the tile shows a neutral image or play glyph.
- Video shows its duration in mono. Clicking a tile opens the original post.
