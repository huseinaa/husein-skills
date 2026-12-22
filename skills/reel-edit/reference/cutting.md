# Cutting and the voice

Open this for Step 1: joining the takes, writing cuts.txt, the voice chain, private details on screen.
`S` = this skill's `scripts/` folder.

```
python S/assemble.py "<reel folder>" <workdir>          # joins every take in filming order
python S/transcribe.py <workdir>/master.mp4 <workdir>   # --lang en|ar|...
```

Read `words.txt` against the script, write `<workdir>/cuts.txt`, and run assemble again with it:

```
drop CGAK5759                      # a line said again in a later take: keep the last complete one
trim VVTY3909 from=0.52 to=10.74   # 0.04s before the first word, 0.06s after the last
trim "Sitemap (2)" from=0.4 to=6.1 # quote a take name that has spaces
order VVTY3909 EGHA4017            # only when the takes were filmed out of script order
keep ORME2737 0.27-7.16 9.47-11.62 # one long take: only these stretches stay
tail 0.15                          # only if a hand moves inside the default 0.3s end tail
python S/assemble.py "<reel folder>" <workdir> --cuts <workdir>/cuts.txt
```

**Cut a take at its start and end only.** Write a `trim`, not a `keep`, unless the take holds a retake
(a sentence said twice: keep the last complete one, or the first when it cuts cleanly on a silence), a
false start or stumble, or a long pause of a second or more (a single-take list reel with 1 to 3 s
between points). A short pause inside a take stays, especially the small breaths between the items of
a spoken list: they are the rhythm. Tone decides whether a gap carries thought or emotion; do not
remove it to hit a timing target.

**Never cut inside a sentence.** People slow down on purpose to be clear, and a cut there clips
words. A pause under a second is never dead space and a slow word is never a stumble. Before any
inside cut, listen to both seams: if a word is clipped or the sentence does not read whole, the cut
is wrong.

**Cut tight: 0.04 s before the first word, 0.06 s after the last.** No padding at the head or tail of
a take: right after the last word the speaker reaches for the phone, and right before the first word
they are settling after pressing record. Measure the speech bounds by loudness (20 ms windows, loud =
within 24 dB of the take's peak), not by the transcript. A soft last sound (s, sh, f, a released p
or t) sits under that threshold: also measure the high-frequency energy (the first difference of the
samples) and end 0.06 s after it stops. Then look at the frames around every join in 0.1 s steps and
move a cut in if a hand or body moves toward the camera.

**The very end keeps 0.3 s after the last word**, so the word finishes. Still write that last end at
+0.06: assemble.py pushes only the video's final end out and fades it, and prints `end tail:`. If a
hand already moves toward the phone in that 0.3 s, add `tail <shorter>` and say so in the report.

**When the reach starts before the last word ends**, a cut would lose the word. Keep the audio and
cover the picture: a full-screen graphic on what is being said, fully opaque past the join and fading
out over the next take.

**The voice is leveled on every take, automatically, and kept natural:** a highpass at 70 Hz, a light
spectral denoise (4 dB, no noise tracking: 8 dB with tracking sounded processed, 14 Nov 2026) set
from the take's own room level, a fixed gain to **-14 LUFS** (each take
measured on its own, so takes from different days match), a limiter at -1.5 dBFS. No RNNoise, gate or
compressor by default: on a clip-on mic they made the voice watery and chopped (10 Nov 2026), and a
compressor can make Whisper translate Arabic speech to English. Never `loudnorm` (it pads the audio and
drifts out of sync). A noisy take (street, fan, phone mic): `voice strong <take>` (RNNoise). A take the
chain hurts: `voice raw <take>`.

**A take recorded on the phone mic** (thinner, roomier, its quiet moments 5 to 10 dB above the mic
takes) gets a tone match toward the mic takes:

```
clean UDKI8679 26.30-30.05    # in cuts.txt, the same span as its keep/trim
python S/clean_eq.py <workdir> --phone "<take>:<speech span>" --mic "<mic take>:<speech span>"
```

**Outside clips play at the voice's level.** build.py sets a `broll(audio=True)` clip to -14 LUFS too
and prints `loudness <x> LUFS, true peak <y> dBTP` after every build. Outside -15 to -13 LUFS or above
-1 dBTP goes in the report.

**Private details on a filmed screen** (emails, API keys, customer names): blur them with
`BLUR = [(start, end, (x, y, w, h))]` for as long as they are on screen, including while the camera
pans. Look for them on every screen shot; the user will not always say.

Then transcribe the final master again. **Every caption and visual is timed on that transcript.**

To change a cut after captions and cards are written: save `takes.json` and `edit.py`, re-run
assemble, then `python S/retime.py <workdir> <old takes.json>` moves every time in edit.py.
