# Variations

Open this for a YouTube copy, three hook versions, or a reel too long for one build.

## The YouTube copy (only when the reel ends on a comment-a-keyword ask)

A keyword ask only works where your comment automation runs. Set `YOUTUBE_END` in edit.py to 0.3 s
after the last word before the ask (the ask starts at its lead-in, not at the keyword; use the
quietest point of a shorter gap), then `python S/build.py <workdir> --youtube`. Check the last second
shows no keyword card and its last 4 s of audio does not contain the ask. Follow, save and send asks
stay; no second copy needed.

## Three hook versions

Film three openings and one body. Edit version A in full (openings B and C dropped in cuts.txt), then
`python S/variants.py <workdir-A> B <opening take> --from .. --to ..` builds B and C with the same
body, moving every body time by the difference. Rewrite only the opening's captions, the hook text
and any card that belonged to A's opening, then render and build. Check a frame of each version at
the same three body moments: they must match. Only the winner needs a cover and a YouTube copy.

## A reel too long for one build

**A reel too long for one ffmpeg graph** (about 60 s and up with many visuals): build it in chunks with
`python S/chunked.py <workdir> <cut1> [<cut2> ...] [--youtube]`. Each cut must sit in the middle of a
full-face stretch, never within 0.1 s of a light screen starting or ending (the face would jump between
its box and full screen at the join). Every face-box layout and cut-out counts. The script refuses a cut that breaks this.
