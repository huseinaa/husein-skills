# Captions

Open this for Step 2, and again before placing any visual: captions and visuals share the same onsets.

People change wording on camera. **The transcript is the truth, the script is a spelling guide.**

- 3 to 4 words per natural phrase, **one line**; shorter at phrase endings. Every chunk starts where its first word is really heard: snap the Whisper start with `reel_edit/onset.py` (Whisper runs early, often by 0.3 to 0.6 s after a pause). B-roll, pills and every other visual start on that same onset, never on Whisper's time, or a new image lands before the word. **One caption height for the whole reel** (`CAP_Y`, 58% down, just under the chin); a caption leaves it only where it would cover the face or a proof shot. Stationary white text, weight 700, 3px dark outline on the 1440 master and a subtle shadow. Direct replacement, no fades or bouncing.
- **One key term in the accent color** (`*word*`): the tool, product or concept being named ("Supabase",
  "WebView", "website"), not every English word. Most captions have none. The accent is a light tint of
  the brand's bright color so it reads on dark footage (`"accent"` in the brand overrides it). If the
  user finds the tint off-brand, set `"accent"` to their main brand color in `local/brand.json`.
- **Always one line, everywhere** (3 to 4 words; split a longer phrase into two captions). Inside the
  face box of a light screen, captions sit in the box's bottom and shrink to fit its width on one
  line; build.py and render.py do it by themselves. render.py warns when a chunk had to shrink a lot:
  split it.
- Arabic: Arabic letters, English terms stay Latin (app, AI, UI...). **Numbers read left to right**
  inside Arabic captions: write them with their separators ("5,000", "$53,000", "100%") and render.py
  keeps each one as an LTR run. Look at every caption with a number on the check sheet. Show monetary
  amounts in full (`$5,000`, not `$5K`) when the spoken amount is known; never invent precision.
- Use the configured fonts from the brand (defaults: Tajawal for Arabic and Inter for Latin).
- Where a word is unclear, re-decode that stretch on its own (a few seconds, with one of the speaker's
  own sentences as the prompt), pick the most likely, and **list it** in the report with its
  timestamp. Never silently guess.
