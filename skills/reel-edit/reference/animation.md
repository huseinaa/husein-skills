# Animations

Open this when planning the beats (Step 3) and before writing the lanes or edit.py. A talking head with
captions and a text pill is not edited yet: every concrete thing the speaker says gets something to look at,
landing on the word that names it.

## The coverage rule

- **No stretch over about 8 s without a visual.** A text pill alone does not count, captions do not count.
  Opinions and punchlines stay on the face, but they are short: the line before and after them carries a visual.
- **Every concrete beat gets one**: a number of steps, a cost (time, money), a problem, its solution, a list of
  tools, an order of work, a chain of cause and effect, a story moment, a place, a named product.
- **An animation starts on the first word of its sentence**, not on the noun: the heading or the empty card
  shows the topic first, then each item lands on its own word.
- **Every element lands on its word's onset** (`reel_edit/onset.py`), never on Whisper's start time.
- **Alternate the two forms** below so the reel never shows the same layout three times in a row, and keep at
  least one full-face stretch between two full-frame animations.
- Plan them in the beat table: time, words, template, form. Check every one against the purpose test in
  [natural-editing.md](natural-editing.md): it explains, shows or adds to the delivery, or it goes.

## The two forms

| Form | What it is | Use it for | Placed as |
|---|---|---|---|
| **Overlay** | Cards on a transparent ground under the captions (y 1600 to 1900 of 2560), over the speaker's own full-screen clip | Small, quick beats: 1 to 3 cards, a short chain | a full-frame clip above the speaker's clip |
| **Full frame** | A light ground with the drawing from y 850 to 1770 of 2560, the speaker's face in a rounded box at the top (x 560, y 372, 320x416) | Bigger ideas that need room: many items, a process, a story | a full-frame clip, the speaker's own clip cut into the face box above it |

Captions stay where they are over an overlay; over a full-frame animation they drop to the low line
(y ~1850 of 2560). Top pills and hooks are not shown over a full-frame animation (the face box is there).

## The templates (`templates/remotion/`)

| Template | Form | The line it fits | Main props |
|---|---|---|---|
| `Steps` | overlay | "3 steps", "5 mistakes": a list announced before it is explained | `items`, `highlight`, `highlightAt`, `tag`, `blur` |
| `ProblemSolution` | overlay | "what solves this problem?" | `problem`, `solution`, `solveAt` |
| `Cards` | overlay | a cost (your time, your money), a place, a label; cards swap by `group` | `cards[{label, icon, tone, at, group, badge}]` |
| `Flow` | overlay | A → B → C ("a problem, then software, then the solution") | `items[{label, icon/logo, tone, at}]` |
| `Merge` | full | many tools for one job, the cost of it, then one product that replaces them | `heading`, `tools`, `billsAt`, `messAt`, `drains`, `startMessy`, `mergeAt`, `product`, `chips` |
| `Checklist` | full | an order of work ("plan the logic before the UI"), a setup list | `heading`, `cross`, `rows[{label, icon, at, doneAt}]`, `allDoneAt`, `last` |
| `Sketch` | full | a story or a "before" with no real footage: a stick figure, things drawn in around them, chaos, a time jump | `figure`, `items`, `chaos`, `calendar` |

Rules that hold for all of them:
- **Blur what is announced but not yet explained** (`Steps`, `blur: true`), so the viewer stays for it. Labels
  such as "Most important" stay sharp.
- **Real logos for real products**: `logo` names a file in `local/logos/` (wins) or a simple-icons slug,
  downloaded once in its brand colour. Never a generic chat bubble for a product that has a logo. A product
  with no logo anywhere: put one in `local/logos/<name>.png` before rendering.
- Icons are lucide names (`Clock`, `DollarSign`, `Search`, `Users`). Tones: `neutral`, `accent`, `cost`, `good`.
- `*word*` in a heading or label = that word in the bright brand colour. `{n}` in a `Merge` heading = the tools
  shown so far.
- Never invented proof: an animation explains an idea or retells the speaker's own story. Numbers, results and
  screenshots that claim something real come from real footage.

## A story moment: real B-roll first, then Sketch

When the speaker tells a story ("I was running my sales on 7 apps", "5 months ago"), use **real B-roll of the
speaker** if it exists (a photo or clip of them at work, in the moment): full screen, their face box placed where
it covers no face in the photo (`corner(path)` in an edit.py, an explicit box in a lanes script). Only when there
is none, draw it with `Sketch`. Never an AI image of the speaker.

## Making them

1. Write `<workdir>/anim.json` in reel time:

   ```json
   {"anims": [
     {"id": "steps", "template": "Steps", "start": 4.35, "end": 8.915,
      "props": {"items": ["Find a problem", "Brainstorm it", "Plan the logic"], "highlightAt": 7.31}},
     {"id": "solve", "template": "ProblemSolution", "start": 34.32, "end": 36.55,
      "props": {"problem": {"label": "The problem"}, "solution": {"label": "The solution"}, "solveAt": 35.34}}
   ]}
   ```

   `start` and `end` are the window on the reel's timeline; every time inside props (`at`, `out`, `until`, any
   key ending in `At` or `Until`) is a reel time too and is moved to the shot's clock for you.
2. `python S/animate.py <workdir> --stills` renders two check stills per animation into `<workdir>/anim/check/`.
   Lay each one over a frame of the reel at the same time and look: nothing over the face, nothing under the
   captions, nothing overlapping.
3. `python S/animate.py <workdir>` renders them (overlays as VP9 WebM with alpha, which Open Recorder's editor
   plays; full frames as MP4) and writes `<workdir>/anim/placement.json`. `--only id1,id2` re-renders some.
4. Place them. In an Open Recorder project: `or_project.animation_clips(placement, user_clips, add_media)`
   returns the overlay clips, the full-frame clips and the face-box clips; put them in `pack_lanes` as visuals,
   top first `[overlays, faces, fulls]` ([open-recorder.md](open-recorder.md)). The build.py path is not wired for
   these files yet: there, use the components in [styles.md](styles.md).
5. A sound on each arrival: a pop when cards land, a click on each check, a ding on the reveal (the solution, the
   product, the lit step). Never two within 0.25 s.

Needs a Remotion project with `remotion`, `@remotion/bundler`, `@remotion/renderer` and `lucide-react`, named in
`local/brand.json` as `"remotion": {"dir": ..., "subdir": ...}`. animate.py copies the templates there, fetches the
fonts once (the brand's Latin font and Caveat for the hand-drawn one) and renders with one browser.

## A new shape

When no template fits a beat, write a new one in the same folder from `kit.tsx` (same ground, cards, shadows,
fonts, timing helpers), register it in `Entry.tsx`, add it to `OVERLAY` or `FULL` in animate.py, and add a row to
the table above. A shape used once can live in the reel's own Remotion folder instead.
