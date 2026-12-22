"""When a caption's first word is really said, from the audio, not from Whisper.

Whisper's word starts run early (often by 0.3 to 0.6 s after a pause: it stretches the word back into
the silence). The old rule, "the first 20 ms window within 24 dB of the take's peak after the Whisper
start", cannot fix that when the Whisper start already sits in the previous word's tail: on one
reel it left about a third of the captions early.

The method, per caption:
  1. Look from 0.15 s before the Whisper start to the end of the first word (at most 0.6 s on).
  2. A pause in there (80 ms or more, 20 dB under the local peak): the caption starts where the
     voice comes back after the LONGEST one. Shorter dips are stop consonants inside a word (t, k, s
     closures); taking the one nearest Whisper put captions and b-roll early or mid-word.
  3. No pause: the quietest 10 ms around the Whisper start (the boundary between the two words), from
     0.08 s before it to halfway into the first word, so never the gap after the first word.
  4. A take boundary inside the first word: the word is said in the next take, start there or later.

    from reel_edit.onset import Onsets
    on = Onsets("audio.wav", take_starts=[0, 2.54, 9.68])
    start = on.start(word_start, word_end)
"""
from __future__ import annotations

import subprocess

import numpy as np

H = 0.01          # step, seconds
WIN = 0.02        # window, seconds


class Onsets:
    def __init__(self, media: str, take_starts=(0.0,)):
        raw = subprocess.run(["ffmpeg", "-v", "error", "-i", str(media), "-vn", "-ac", "1", "-ar", "16000",
                              "-f", "s16le", "-"], capture_output=True, check=True).stdout
        a = np.frombuffer(raw, np.int16).astype(np.float32) / 32768
        hop, win = int(16000 * H), int(16000 * WIN)
        n = max(1, (len(a) - win) // hop)
        frames = np.lib.stride_tricks.sliding_window_view(a, win)[::hop][:n]
        self.db = 10 * np.log10((frames ** 2).mean(axis=1) + 1e-12)
        self.takes = sorted(take_starts)

    def _i(self, t):
        return int(max(0, min(len(self.db) - 1, round(t / H))))

    def start(self, ws: float, we: float) -> float:
        db = self.db
        lo = max([ws - 0.15] + [x for x in self.takes if x <= ws + 1e-6])
        inside = [x for x in self.takes if ws < x < max(we, ws + 0.3)]
        if inside:
            lo = inside[0]
        hi = min(max(we, lo + 0.1), ws + 0.6)
        i0, i1 = self._i(lo), self._i(hi)
        seg = db[i0:i1 + 1]
        peak = db[i0:self._i(hi + 0.4) + 1].max()
        quiet = seg < peak - 20
        runs, j = [], 0
        while j < len(seg):
            if quiet[j]:
                s = j
                while j < len(seg) and quiet[j]:
                    j += 1
                if j - s >= 8:
                    runs.append((s, j))
            else:
                j += 1
        if runs:
            end = max(runs, key=lambda r: r[1] - r[0])[1]   # the real pause is the longest; short ones are consonants
            t = (i0 + end) * H
        else:
            a0 = self._i(max(lo, ws - 0.08))
            a1 = max(a0, self._i(ws + min(0.15, (we - ws) / 2)))   # never the gap after the first word
            t = (a0 + int(np.argmin(db[a0:a1 + 1]))) * H + H
        if inside and t < inside[0]:
            t = inside[0]
        return round(t, 2)
