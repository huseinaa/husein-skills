---
name: reel-edit
description: Edit filmed talking-head takes into a finished vertical reel (Instagram Reels, YouTube Shorts, TikTok). Joins the takes, cuts the dead air, cleans and levels the voice, writes captions from the real audio synced to each word, picks an edit style (CLEAN, PUNCH, EXPLAINER, DEMO, OFFER), adds a text hook, branded graphics, animations on every concrete beat (steps, problem and solution, costs, tools merging, checklists, hand-drawn story sketches) from ready templates, real screen recordings, B-roll, zooms and a cover, all inside the safe zone, and exports a 1080x1920 file or lays it all into the user's own Open Recorder project. Can also study reels the user likes and learn their style without copying them. Use when the user gives a recorded video, a folder of takes or an Open Recorder project and asks to edit it, caption it, add a hook, graphics, animations or B-roll, make a cover, learn a style from reference reels, or types /reel-edit.
---

# /reel-edit

Takes in, finished reel out. The words are the speaker's: this skill owns everything on screen.

## How to call it

The only required input is the video, the reel's folder or the user's Open Recorder project. Everything else has
a default.

```
/reel-edit "Reels/My first reel"
/reel-edit "talk.mp4" style=explainer hook="Your app is not ready"
/reel-edit references https://www.instagram.com/reel/... https://www.instagram.com/reel/...
```

**A reel folder** holds the camera takes, in any number, joined in the order they were filmed. Takes are the
`.mov` files (iPhone); in a folder with no `.mov` (Android `.mp4`), every video is a take. A video whose name
starts with `broll` is B-roll, and the rest of its name says what it shows. Images in the folder can be used as
pop-in visuals.

| Input | Values | Default |
|---|---|---|
| `style=` | `clean` · `punch` · `explainer` · `demo` · `offer` (or a combo) | picked from the transcript, stated in one line |
| `hook=` | the on-screen hook text | 3 written, best one used |
| script | paste the script | none. Only a spelling guide and a source for the hook |
| `broll=` | files or a folder, one line on what each shows | the non-take videos in the folder |
| `captions=` | `en` · `ar` (Arabic letters, English terms kept Latin) · other | `caption_language` in the brand |
| `cta=` | `follow` · `send` · a keyword | follow |
| `cover=` | the cover title, or `off` | a cover is always made |

**Never stall on a missing input.** Pick the default, say which one in one line, deliver the video. The user
iterates on the result ("make the list slower", "change the hook"), which is cheap.

## Your own setup: `local/`

`local/` is never committed, so an update never touches it. Read these first when they exist:

- **`local/WORKFLOW.md`**: the user's own process. Where their scripts and takes live, where finished reels are
  filed, their call-to-action lines, their layout calls, extra steps. **Where it disagrees with this file, it wins.**
- **`local/brand.json`**, laid over `brand.json`: colours, fonts, logo, follow line, caption language, browser,
  the Remotion project for animations. If neither has the user's values and the user has a brand, ask once.
- **`local/style.md`**: what was learned from their reference reels ([style-learning.md](reference/style-learning.md)).
- **`local/logos/`**: logos that are in no public icon set. **`local/sfx/`**: their sound effects.
- **`deltas.md`** (skill root, git-ignored): what the user changed in past edits. Apply its lessons.

Order of authority: the user's request now, then `local/WORKFLOW.md` and `deltas.md`, then this file and the
reference files, then `local/style.md`.

## The files, and when to open each

| File | Open it |
|---|---|
| `reference/cutting.md` | Step 1: joining takes, cuts.txt, the voice chain, blurring private details |
| `reference/captions.md` | Step 2, and before timing any visual |
| `reference/styles.md` | Step 3: picking the style, the visual idea bank |
| `reference/animation.md` | Step 3 and 4: the coverage rule, the animation templates, `animate.py` |
| `reference/layouts.md` | Step 4: edit.py, light mode, the layouts table, the face box, hard layout rules |
| `reference/natural-editing.md` | Before rendering: the 15-rule purpose audit |
| `reference/cover.md` | Step 6 |
| `reference/variations.md` | A YouTube copy, three hook versions, a reel too long for one build |
| `reference/open-recorder.md` | Step 8, and whenever the user already has an Open Recorder project |
| `reference/cut-review.md` | Learning from what the user changed in Open Recorder |
| `reference/style-learning.md` | The user gives reels they like |
| `templates/remotion/` | The animation templates (`kit.tsx` and one file per template) |
| `examples/light-mode/edit.py` | The default edit.py to copy the structure of |

`S` below = this skill's `scripts/` folder. Work dir: `<reel folder>/.reel-edit/` (or where `local/WORKFLOW.md` says).

---

## What a finished reel looks like

Apply these silently; they are why the steps exist.

- **Something to look at on every concrete beat.** No stretch over about 8 s with only the face and captions.
  Each named thing lands on its word: a pill, a real screen, an animation, real B-roll.
- **The real thing, or an honest drawing.** Real apps, sites, files and receipts as proof; animations and sketches
  explain ideas and retell the speaker's own story. Never a fake screenshot, result or testimonial.
- **The face for the point.** Opinions and punchlines on the full face; nothing over the eyes or mouth.
- **Timed on the audio.** Captions and visuals start on the word's onset, never on the script or Whisper's guess.
- **Calm by default.** No zoom schedule, no quota, no riser. A visual earns its place or goes.

## Step 0: Context (every run)

Read `local/WORKFLOW.md`, the brand, `deltas.md`, `local/style.md`, and the user's script or notes for this reel
(order of takes, spelling, the text hook, where B-roll goes). Before a new reel, run
`python S/openrecorder.py --pending` and `--learn` what it lists ([cut-review.md](reference/cut-review.md)).
First run on a machine: `python S/doctor.py`.

## Step 1: Assemble and cut

`assemble.py` joins the takes, `transcribe.py` gives word times, `cuts.txt` trims each take at its start and end
(never inside a sentence), and the voice is levelled to -14 LUFS on every take. Then transcribe the final master
again: **every caption and visual is timed on that transcript.** Details: [cutting.md](reference/cutting.md).
When the user already cut the takes in their own project, their cut is the cut: skip to Step 2.

## Step 2: Captions from the audio, never from the script

3 to 4 words, one line, one height for the whole reel, one key term in the accent colour, each starting on its
first word's onset. Unclear words are re-decoded and listed in the report. Details: [captions.md](reference/captions.md).

## Step 3: Style, hook, beat plan

1. **Style** in one line ([styles.md](reference/styles.md)).
2. **Hook**: 7 words max, two lines max, a white pill at the top, complementing the spoken first line. Write 3,
   use the best, list the other two.
3. **Beat plan**: walk the transcript line by line and give every concrete beat its visual: a pill, a real screen
   or recording, real B-roll, or an animation template ([animation.md](reference/animation.md)). Note for each:
   time, words, visual, layout. Check the coverage rule (no stretch over ~8 s without one) and vary the layouts.
4. **Zooms** only from the script's marks (`[hook zoom]`, `[zoom in]`, `[zoom out]`, `[hard zoom]`) or when the
   delivery benefits. **No riser, ever.**

## Step 4: Build the visuals

- Animations: write `anim.json`, check stills, render with `python S/animate.py <workdir>`
  ([animation.md](reference/animation.md)).
- Everything else: edit.py from `examples/light-mode/edit.py` and the components in `scripts/reel_edit/components.py`
  ([layouts.md](reference/layouts.md)), or, in the user's own Open Recorder project, a lanes script
  ([open-recorder.md](reference/open-recorder.md)).

## Step 5: Render, build, check

```
python S/render.py <workdir>    # every visual and caption to PNG (re-render some: ... id1 id2 caps)
python S/build.py  <workdir>    # the video; prints loudness (target -14 LUFS, true peak <= -1 dBTP)
python S/check.py  <workdir>    # contact sheets with the safe box drawn, and the first-frame check
```

In an Open Recorder project, export a preview with Open Recorder's own exporter (no window) instead.
**Look at every check sheet before reporting**: nothing outside the safe box, no caption over a graphic, nothing
jumping between states, every caption one line, frame one the real picture. **No flashes at any switch** (3 frames
before to 4 after every layout edge). Long reels: [variations.md](reference/variations.md).

## Step 6: Cover

A smiling frame, the logo, the video's title (not the hook) on boxes: [cover.md](reference/cover.md).

## Step 7: YouTube copy

Only when the reel ends on a comment-a-keyword ask: the same reel cut before the ask
([variations.md](reference/variations.md)).

## Step 8: Open Recorder

Hand the edit to the user's editor so they can fix it and the skill learns from what they change, or lay it into
the project they already cut. Check before every rebuild that they did not save changes since.
[open-recorder.md](reference/open-recorder.md).

## Step 9: Report

Lead with the file. Then: path and size, loudness, cover path and title (+2 alternates), style and why, hook (+2
alternates), the beat plan as a short table (visuals, animations, zooms, any script mark dropped), words to check
with timestamps, anything skipped or assumed, the takes used and any dropped.

---

## Hard rules

- Everything inside the safe box: x 90 to 1350, y 360 to 1920 on the 1440x2560 master.
- Never fake proof; never invent scarcity, results or testimonials. Missing asset: stay on the face, report it.
- Real logos for real products ([animation.md](reference/animation.md)).
- Voice above every sound effect. No background music unless the user supplies it.
- Never open a window on the user's machine while they may be recording their desktop: everything headless.
- Never overwrite the raw takes or a project the user already changed.

## Learning from feedback

When the user corrects an edit: fix it, then add the lesson to `deltas.md` (date, reel, what they said, the rule it
implies). The second time the same lesson comes up, write it into `local/WORKFLOW.md` (or into a reference file, if
it would help everyone) as a rule. Explicit instructions to update the skill apply immediately.

## Setup notes

- ffmpeg, Python with `faster-whisper playwright pillow numpy`, Microsoft Edge or Google Chrome (`"browser"` in the
  brand), the Whisper **small** model in `~/.cache/faster-whisper-small`. `yt-dlp` only for reference reels.
- Animations need Node and a Remotion project (`remotion`, `@remotion/bundler`, `@remotion/renderer`,
  `lucide-react`), set in `local/brand.json` as `"remotion": {"dir": ..., "subdir": ...}`.
- Fonts, icons and logos are fetched once and kept in `~/.cache/reel-edit/`; a graphic is never rendered with a
  fallback font.
- Personal files live in `local/` and next to it in `deltas.md`, `history/` and `assets/sfx/`. All git-ignored.
