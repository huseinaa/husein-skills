# Learn a style from reference reels

Open this when the user gives reels they like and asks the skill to learn from them.

The user gives 3 to 5 reels they like (links or video files). The skill studies how they are edited
and keeps the lessons, so their own reels borrow the taste, not the content.

```
python S/references.py <link or file> <link or file> ...     # --out <folder>, default local/references
```

For each reel it downloads the video (links need `yt-dlp`: `pip install yt-dlp`; if a download fails,
for example behind a login, it says so and the user downloads the file themselves and passes it), then
writes into `<out>/<name>/`: `sheet.jpg` (one frame per second with the safe box drawn), `words.txt`
(the transcript with word times), and `analysis.md` (duration, cuts and average shot length, speaking
pace, pauses, loudness). It ends with `<out>/summary.md`, the numbers side by side.

Then:

1. **Look at every contact sheet** and read every `analysis.md`. Note what each reel does with text
   (where, how big, how many words, how long it stays), captions, what is shown on screen and when,
   B-roll and full screens, the face, pacing and cuts, and sound.
2. **Write the patterns into `local/style.md`**, each one with the reels it was seen in. **A pattern
   needs at least 2 of the reels.** One reel's habit is not a rule.
3. **Take inspiration, never copy.** Record how they edit, never what they say or show: no hook lines,
   no graphics, no music, no branding, no exact layouts or colors of theirs. The user's own brand and
   look stay theirs. Copying is what makes reels look like everyone else's.
4. **The user's own rules win.** A pattern that disagrees with `deltas.md`, `local/WORKFLOW.md` or the
   rules above is written down as "not adopted" with the reason, and the user's rule stays. Show the
   user the new `local/style.md` and let them strike anything they do not want.
5. Every later edit reads `local/style.md` at Step 0 and uses it where it fits the reel.
