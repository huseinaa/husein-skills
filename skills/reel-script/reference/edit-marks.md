# Edit marks (talking heads)

Open this when placing zooms. The script tells the editor (the `reel-edit` skill in this repo) where the
zooms go, so the edit follows the story instead of guessing after. Four marks, a fixed vocabulary, each a bracketed line on its own
**right before the line it applies to**. Exactly these words, so `/reel-edit` can find them.

| Mark | Where | What the edit does |
|---|---|---|
| `[hook zoom]` | The spoken hook, on the first spoken line | A slow zoom in over the hook's first ~3 s, used when the delivery benefits. **No riser, ever** |
| `[zoom in]` | A reflective moment, the slow honest line ("I used to think...", "for 3 months I...") | A slow zoom in that holds |
| `[zoom out]` | The realization that follows ("and that's when I got it") | A slow zoom back out |
| `[hard zoom]` | An emphasis line: the stressed claim, the punchline, the one word that has to hit | A hard cut in, no keyframe, hard cut back when the thought ends |

**Restraint is what makes them work** (a zoom on everything emphasises nothing):

- At most **one** `[zoom in]` / `[zoom out]` pair per reel, and only when the script really turns. A
  list or a how-to usually has none.
- `[hard zoom]` no closer than about 4 s apart, never two in a row.
- **A mark goes on a line that already lands.** If a line only works with a zoom on it, fix the line.
- Only on lines with **the face on screen**. In a DEMO or EXPLAINER reel, never on a line covered by
  B-roll or a full-screen graphic.
- They need nothing filmed: the zooms are made in the edit from the normal shot.

They go in the beat table's device column and in the record block, so they land in the script
they film from and in the saved script. A translation or dialect pass must carry bracketed lines
across untranslated.
