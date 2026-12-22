# Open Recorder

Open this for Step 8, and whenever the user already has an Open Recorder project for the reel.

## Hand it to Open Recorder for small fixes

To let the user fix the cut themselves and learn from what they change, follow
[cut-review.md](cut-review.md). After the checked reel is at its final path:

```
python S/openrecorder.py <workdir> --prepare
```

Use one persistent project folder named after the reel (`<workdir>/<reel title>/`). Re-run
`--prepare` for revisions; never create revision-numbered project folders to bypass the user's
existing project. Open Recorder displays the folder's name on its start screen. Unchanged renders
keep the same clip IDs and user edits; changed renders must pass the existing user-edit guard.

The project waits at the top of [Open Recorder](https://github.com/huseinaa/open-recorder)'s start
screen (2.2+; `<workdir>/Edit in Open Recorder.cmd` opens it too): the finished reel split at every
cut, so visuals travel with their footage. The raw takes stay in the reel's `assets/` folder for
restoring (dragged in from there, without captions or graphics). Nothing is added to the reel's
folder. Their export lands beside the reel, and `--learn` puts it in the reel's place. Never
overwrite a project they already changed. Do not open anything while the user is recording their
desktop. If Open Recorder is not installed, skip this step and say so in the report.

**When the edit goes into a project the user already cut**, lay it out the way a person would:
`or_project.pack_lanes()` puts the pills on one lane, every caption and subtitle on one lane, the visuals on as
few lanes as their overlaps need and the sound on one, with no empty lanes. A zoom on their footage cuts their own
clip and scales that piece up (`or_project.zoom_own_clip()`: a bigger box, never a crop, so it can be
resized by hand), never a zoomed copy on another lane;
`or_project.cut_key()` checks their cut is otherwise unchanged.

**When the user keeps the project somewhere temporary** (a recordings folder, a fast local drive) and files
finished reels in an archive, move it there once the reel is filed, so the edit and its takes live together:
`python S/or_move.py <project> <archive>/assets/<reel> --takes-to <archive>/assets --export-dir <archive>`.
It copies and checks every file, repoints every project file, swaps the project on Open Recorder's start screen
and deletes the old copy (`--keep` to leave it). The raw takes it copies are left in place.

## Editing inside the user's own project

When the user cut the takes in their own Open Recorder project, their cut is the cut:

1. Back up their `project.json` (`project.before-reel-edit-<date>.json`) before the first change, and build every
   run from that backup with a small lanes script of your own, so a rebuild never stacks layers.
2. Their clips never change, only lanes of ours are added above and below them. A zoom is the one exception
   (`zoom_own_clip`). End every build with the `cut_key` check.
3. Animations from `animate.py`: `animation_clips(placement, user_clips, add_media)` gives the overlay clips,
   the full-frame clips and the face-box clips over them; pack them as visuals, top first `[overlays, faces, fulls]`.
4. **Before every rebuild, check whether they saved the project since your last build** (its modified time). If
   they did, copy it aside (`project.his-<date>-<time>.json`) and compare their clips, captions, pills and sounds
   with what your script writes. Opening a project saves it too, so a newer file is not always a change. A real
   change is either carried into your script (their height, their timing) or the project is patched in place
   instead of rebuilt. Never wipe a change of theirs.
