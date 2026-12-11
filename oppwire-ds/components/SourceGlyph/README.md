# SourceGlyph

SourceGlyph marks where a post came from with a generic glyph, tinted in the platform's colour on a matching tile, plus the platform's name.

**Props:** `source` `"linkedin" | "x" | "instagram" | "youtube"` · `withName` — shows the name as text (otherwise it is screen-reader only).

- Glyph map: LinkedIn `briefcase` / `source-linkedin`, X `at-sign` / `source-x`, Instagram `camera` / `source-instagram`, YouTube `play` / `source-youtube`, each on its `-subtle` tile. The glyphs are stand-ins, not logos. The colour makes a source quick to spot, and the name confirms it.
- Use `withName` in tables, filters and Sources & Sync; cards show the glyph alone, the name is in its title.
