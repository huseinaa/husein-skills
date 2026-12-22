# Layouts: edit.py, light mode, the face box

Open this for Step 4, whenever a visual needs a place on screen. Animations have their own file:
[animation.md](animation.md).

## Write edit.py

**Start from `examples/light-mode/edit.py`. It is the default look** (set 10 Nov 2026 from two reference
reels the user picked: "the style is good ... use my brand identity"). Copy its structure, not its
content. The contract is at the top of `scripts/reel_edit/project.py`, the components are in
`scripts/reel_edit/components.py`. Use the components before writing new HTML, and build anything new
from the same tokens. `examples/sitemap-tutorial/edit.py` (cards under the chin, the face in a circle) is
the previous look, kept for when the user asks for it.

### The default look: light mode

The talking head with captions, and **two kinds of visuals**, each starting on the word that names it:

1. **A white pill at the top, over the face** (`top_pill`), for a name, a label or a number being said:
   the tool ("Supabase"), the concept ("Responsive", "WebView"), a count ("20+ automations"), a step
   ("2 ways"). An icon on a blue tile (`icon("globe", 60, "#fff")` from lucide.dev, or
   `brand_logo("supabase", 60, "#fff")` from simple-icons for a real app), the bold label, and when it
   helps a `tag()` beside it ("1+ year", "Open Source") or a second icon with an arrow. **Its states
   change in place** (`motion="in"`, then `"quick"`, last `"quick-out"`): "Free" becomes "Free → Paid
   Plan", a check appears. Short: 1 to 5 s. The hook (`hook_card`) and the CTA (`follow_card`,
   `send_card`, `keyword_card`) are the same white pill.
2. **A light screen for anything worth seeing** (`light(panel(...))`): the light background, the thing in
   a white panel in the top part (`PANEL_BOX`), and **the face shrinking from full screen into a tall
   rounded rectangle under it** (`FACE_BOX`, 600x780), then growing back when the screen ends. build.py
   does the shrink and the grow (0.4 s each, eased) and moves the captions into the box. **The face is
   always this vertical rectangle on a split, never a wide square** (a square crops a talking face badly;
   `face_square()` only when the user asks for it). Use it for
   the real thing: a screen recording (`screen(clip)` over `light(panel("", bare=True))`), a screenshot,
   a chat, a file, a diagram of how something works, a set of items (`box()` each, `dim=True` for the ones
   not said yet so nothing jumps), a price table. Several per reel, each 2 to 6 s, with the face full
   screen between them for opinions and punchlines. Two light screens back to back keep the face in the
   box (the panel crossfades). **Two light screens only a few frames apart must meet** (end the first
   where the second starts): otherwise the face grows and shrinks again for a split second.
3. **The other layouts below**, mixed in so a reel never shows the same layout over and over.
4. **The CTA pill** (`keyword_card`): "Comment KEYWORD" centered with the line under it, no icon by
   default (`icon_name=` adds one only when asked).

What makes it look neat: white cards with soft blue-tinted shadows and generous radius, one blue
accent, icons on tiles, bold Inter, a faint dot grid on diagram panels (`panel(..., dots=True)`), and
everything big enough to read on a phone. **Fill the panel**: headings 60 px or more, labels 44 px or
more, boxes 300 px or more. Box labels are centered, including ones that wrap to two lines. A pill's
`tag()` only when it fits cleanly inside the pill; a tag that sticks out goes.

- **Zoom into the part of a screenshot being talked about.** When the speaker names one option of an
  app (the AI panel, the face circle, the timeline), show a short clip of the real screenshot easing in
  on that part from the word, not the full static view. When they describe a specific window (a recorder
  bar, a settings menu), show that window itself, not the app's home screen.

- **Show the real thing.** The user's own site, page, app or file, never a mock-up. **An app or a site is
  a screen recording of it being used, not a still:** record it headlessly with Playwright
  (`record_video_dir`, the configured browser, 1280x800, never a visible window: the user may be
  recording their desktop) and do the real thing in it (upload a file, type, play, scroll a site to the
  bottom and back). Trim the clip from the moment the page is ready. A local JS build runs from a scratch
  copy over `python -m http.server` (ES modules do not load from file://). A still screenshot only for a
  file's text or when nothing moves. An app or brand gets its real logo (`brand_logo`), in its brand
  color. Never an emoji, never invented proof. If the thing named does not exist, say so and ask; do not
  draw a fake. A diagram is fine for how something works (a phone, an arrow, a website), never as proof.
- **A file is shown as itself.** In a `browser()` window inside the panel with its real URL, its real text
  in monospace, browser colors (tags `#881280`, attribute names `#994500`, values `#1A1AA6`), long lines
  running off the edge. When the speaker says what matters, a second state makes those lines bold.
  Headless Edge hangs on its own XML viewer, so lay the text out in HTML yourself.
- **Captions** go inside the face box during a light screen, by themselves, still one line. Over the face they stay
  at y 1700; a caption that starts while a `broll(mode="bottom")` window is up gets `{"y": 1855}`.
- **Sound effects** (on by default, `AUTO_SFX`): a soft pop when a pill or the CTA arrives (not on frame
  one, not on quick state changes) and a soft whoosh as the face shrinks into a light screen. Add a
  `click` on a click in a recording or a `ding` on a check or a result with `SFX = [(time, "ding")]`.
  Sparse and quiet: never two within 0.25 s, never over the voice's meaning. Files: `local/sfx/` or
  `assets/sfx/` (see `assets/sfx/SOURCE.md`).
- **No riser.** No background music unless the user supplies it.

### The layouts, and which one when

Not every visual is a light screen. Pick the layout by **how big the visual is and whether it has to be
read**, and vary it: never the same layout three times in a row, splits come and go (a split held the
whole reel reads as a faceless "split-screen" video). State the layout of each visual in the beat plan.

| Visual | Example | Layout | Call |
|---|---|---|---|
| Nothing to show | opinions, punchlines, "trust me" lines | the face alone | none |
| Small, read at a glance | a logo, a number, a price, one word, a tiny screenshot | **floating card** over the full-screen face, above the head | `float_card(image(path, w=640), label=..)` |
| Medium, readable | a screenshot, a short list, a simple diagram, a chat | **a split**, rotating three looks: | |
| | | light screen (light ground, panel, face rectangle) | `light(panel(..))` |
| | | blurred backdrop (the same on the speaker's own footage, blurred and dimmed) | `light(panel(..), layout="blur")` |
| | | hard split (visual edge to edge on top, face edge to edge below, straight seam) | `hard(inner)`, a recording: `hard("")` + `top_screen(clip)` |
| Big, has to be read or watched | a full app screen, a demo, a code file, a long page | **screen first**, the face in a small rectangle top left (inside the safe edges, never the far corner) | `corner(clip_or_html)` |
| A punch, not information | a big reveal, a shocking number, a meme beat | **full takeover**, 1 to 3 s, hard cut in and out, at most twice a reel | `full(big_number(..))`, `broll(clip)` |
| A source being explained or reacted to | an article, a post, a tweet, a pricing page | **cut-out**: the speaker cut out of their background, standing in front of it | `cutout(inner)` |

Pacing: a visual change every 4 to 8 s on a fast reel, 7 to 10 s on a measured teaching reel. This mix is
directional (creator-tool guides agree, no controlled study exists): when the user's own numbers (hook
tests, retention) favour a layout, they win over this table.

Details:
- **Floating card**: keep it under ~380 px tall; build.py prints a WARNING when an overlay reaches down to
  the eyes. Something that needs reading does not go in a floating card.
- **Hard split**: inner is centered in the safe part of the top (y 360 to HARD_Y 1280) on the brand
  gradient; `hard(image(..), bleed=True)` fills the whole top with an image. The face's head sits high in
  the bottom part and captions go under it.
- **Screen first**: a tall clip (a phone recording) fills the frame; a landscape recording sits whole in a
  rounded window under the face (a cover crop would cut most of it away). Captions sit low, under it.
- **Cut-out**: put what matters in the top part (y 380 to ~1000), the speaker stands in front at 82% size
  anchored to the bottom (`scale=`). build.py makes the matte by itself (`scripts/matte.py`,
  RobustVideoMatting on the CPU, roughly 0.3 s per frame; the ~14 MB model downloads once to
  `~/.cache/reel-edit/`). Keep cut-outs to a few seconds each.
- **Back-to-back layouts with different face boxes** (a light screen straight into a hard split): the face
  moves from one box into the other, it never grows back to full screen in between.

### The face box, details

- Worked out from the `light()` / `hard()` / `corner()` visuals in the TIMELINE: no FACE_CARD needed. The
  crop is the head and shoulders around `FACE`, head in the upper half with air above the hair. Override
  with `FACE_CARD = [{"window": (s, e), "crop": (x, y, w, h)}]` when a framing is unusual; the crop must
  have the box's shape (600:780 for the default rectangle).
- The light screen cuts in on the word that names the thing; the face is still full size on that frame
  and shrinks over it, so nothing flashes. When that word is at a take join, start on the join.
- A light screen at the very start or end of the reel skips the shrink or the grow on that side.
- `face_portrait(w, h)` at the top of edit.py changes the rectangle's size; `face_square()` brings back the
  old 786x685 box, only when asked.
- The face circle (`FACE_PIP` with `"shape": "circle"`) is the old look: only when asked.

### Other layouts

- **A list reel:** one real example per spoken item, timed to that item, with the face between
  examples. A minimal progressive list only for abstract steps. `examples/list-reel/edit.py` is an
  optional historical layout. Count the points actually said for the title.
- **A clip you react to:** `broll(path, mode="bottom")`, whole and uncropped, in a rounded window under
  the mouth (`top=` just under the lower lip). Talking over it: muted, and it leaves on the verdict
  line. Watching it in silence and then speaking: `audio=True` (its sound plays, the voice fades back
  in at its end). To make it big: `height=1380, lift=250, top=<chin after the lift + 60>`, with the
  hook on one line (`size=64`).
- **A clip with captions burned in:** no captions of ours over it; two caption layers cannot be read.
- **Cutting a clip at a spoken line:** transcribe the clip (`transcribe.py "<clip>" <workdir>/clip`)
  and take `start=` and the end from its word times. Never guess a cut point by ear.
- **Lining a clip up with a silent reaction take:** the phone usually hears the clip. Cross-correlate
  the two waveforms at 8 kHz; the peak is the offset. If the match is weak, end the clip where the
  first word starts.
- **Illustrations of hypothetical examples** (only when real footage cannot show the concept):
  `broll("<image>.png", mode="bottom")`, generated into the reel's folder. Never a fake screenshot,
  article, receipt or result.
- **Moving captions** (legacy opt-in, only when explicitly requested): `(start, "text", {"y": .., "x": .., "scale": ..})` per
  caption, `{word}` in the text draws that word big.

Hard layout rules the renderer does not enforce:
- Everything inside the safe box: x 90 to 1350, y 360 to 1920 on the 1440x2560 master.
- Text helpers begin at y 372, inside the safe box, above the face. Shorten or reduce text that approaches the eyes or mouth; never move it above y 360. Check the whole thought, including face movement.
- Hooks, takeaways, CTAs and labels are white pills at the top (`hook_card`, `takeaway`, `top_pill`, the CTA cards), weight 800, ink text, one blue accent. No yellow highlight blocks. The old plain outlined text: `hook_card(text, style="outline")`, only when asked.
- No white border on images or B-roll windows: round corners only (`BORDER = 0` in build.py).
- Split panel content ends by ~560 px (the caption sits in the panel at y 1845).
- Captions stay white with at most one accent-colored key term. In panels, the brand blue is the one accent; error color only for wrong states. No decorative emoji.
- Show actual apps, articles, files and receipts as evidence. Never generate fake screenshots, testimonials, receipts, or results. If an asset is missing, stay on the face and report it.
- Match B-roll to what is said and when it is said.
- Check the intended platform's UI/crop at delivery; the safe box is a baseline, not proof that every TikTok or Shorts overlay clears every device.
- Voice remains dominant over the sound effects and any supplied music. Do not add background music automatically.
- Consecutive states of one graphic keep shared elements in the same place, or the crossfade ghosts.
- A visual that starts at 0 is there on frame one (no fade in).
