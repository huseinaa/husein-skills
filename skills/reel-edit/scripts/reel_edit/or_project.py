"""Build the Open Recorder project for a finished reel.

The project lives in the reel's work folder (<workdir>/<reel title>/), not in the reel's final
folder, so that folder keeps only the reel, its other copies, the cover and assets/. It is
named after the reel and exports straight into the reel's folder.

One "Reel" lane: the finished reel (frozen as media/baseline-<hash>.mp4) split at every cut the AI
made, so a trim keeps the captions, graphics and sound design of that footage. The raw takes
stay in assets/: dragging one in from there brings back footage the AI cut, as filmed.
"""
import json
import hashlib
import os
import shutil
import subprocess
import sys
import time
from pathlib import Path

SKILL = Path(__file__).resolve().parents[2]
FPS = 30
# tests point these at a scratch folder, so a trial run never touches real history or settings
REGISTRY = Path(os.environ.get("REEL_EDIT_REGISTRY") or SKILL / "history" / "openrecorder-projects.json")
HISTORY = Path(os.environ.get("REEL_EDIT_HISTORY") or SKILL / "history")
OR_CONFIG = os.environ.get("REEL_EDIT_OR_CONFIG")


def read(path, default=None):
    try:
        return json.loads(Path(path).read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return default


def write(path, data):
    Path(path).parent.mkdir(parents=True, exist_ok=True)
    Path(path).write_text(json.dumps(data, indent=1, ensure_ascii=False), encoding="utf-8")


def open_recorder():
    try:
        import open_recorder.core as core
        from open_recorder.core.model import new_id
        from open_recorder.project import store
        from open_recorder.project.scan import to_media
    except ImportError as e:
        raise SystemExit(f"Open Recorder is not importable from this Python ({sys.executable}): {e}.\n"
                         "Install it (pip install -e <open-recorder checkout>) or run with the Python it is in.")
    return core, new_id, store, to_media


def project_folder(work) -> Path:
    """The folder name is also the title on Open Recorder's start screen."""
    from reel_edit.project import load
    work = Path(work).resolve()
    title = Path(load(str(work)).output).stem
    # Match Windows' filename rules without requiring the editor just to resolve a path.
    import re
    name = re.sub(r'[<>:"/\\|?*\x00-\x1f]', '', title).strip().rstrip('. ')[:80]
    return work / (name or 'Reel')


def fingerprint(path):
    digest = hashlib.sha256()
    with Path(path).open('rb') as stream:
        for chunk in iter(lambda: stream.read(1024 * 1024), b''):
            digest.update(chunk)
    return digest.hexdigest()


def migrate_project(work, folder):
    """Copy the last registered project once, keeping its edits and old files intact."""
    if (folder / '.openrecorder' / 'project.json').exists():
        return
    entry = read(REGISTRY, {}).get(str(work), {})
    old = Path(entry.get('project') or work / 'openrecorder')
    if old.resolve() == folder.resolve() or not (old / '.openrecorder' / 'project.json').exists():
        return
    shutil.copytree(old, folder)
    def remap(value):
        if isinstance(value, dict):
            return {remap(k): remap(v) for k, v in value.items()}
        if isinstance(value, list):
            return [remap(v) for v in value]
        if isinstance(value, str):
            for source, target in [(str(old.resolve()), str(folder.resolve())),
                                   (old.resolve().as_posix(), folder.resolve().as_posix())]:
                if value.lower().startswith(source.lower() + ('/' if '/' in source else '\\')) or value.lower() == source.lower():
                    return target + value[len(source):]
        return value
    for path in folder.rglob('*.json'):
        data = read(path)
        if data is not None:
            write(path, remap(data))


def nframes(path) -> int:
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                          "stream=nb_frames,duration", "-of", "json", str(path)], capture_output=True, text=True).stdout
    s = json.loads(out)["streams"][0]
    return int(s.get("nb_frames") or round(float(s["duration"]) * FPS))


def show_on_start_screen(folder: Path, aliases=()) -> None:
    """Put the project at the top of Open Recorder's start screen (its recent list)."""
    try:
        from open_recorder.config import Settings
        cfg = Settings.load(OR_CONFIG)
        obsolete = {str(Path(p).resolve()).lower() for p in aliases}
        cfg.recent = {k: v for k, v in cfg.recent.items() if str(Path(k).resolve()).lower() not in obsolete}
        cfg.recent[str(Path(folder).resolve())] = time.time()
        cfg.save()
    except Exception as e:
        print(f"  (could not add it to Open Recorder's recent list: {e!r})")


def clean_old_review(reel_folder: Path) -> None:
    """The built-in cut reviewer this replaced left "Edit cuts.cmd" and _edit/review/ beside the reel."""
    (reel_folder / "Edit cuts.cmd").unlink(missing_ok=True)
    edit = reel_folder / "_edit"
    if (edit / "review").is_dir():
        shutil.rmtree(edit / "review", ignore_errors=True)
    if edit.is_dir() and not any(edit.iterdir()):
        edit.rmdir()


def prepare(work, fresh=False):
    from reel_edit.project import load
    core, new_id, store, to_media = open_recorder()
    work = Path(work).resolve()
    p = load(str(work))
    output = Path(p.output)
    if not output.exists():
        raise SystemExit("Build and check the reel before preparing it for Open Recorder")
    folder = project_folder(work)
    migrate_project(work, folder)
    files = store.ProjectFiles(folder)
    ai_old, mine = read(folder / "project.ai.json"), read(files.project)
    aliases = [p for p in work.glob('openrecorder*') if (p / '.openrecorder' / 'project.json').exists()]
    previous = read(REGISTRY, {}).get(str(work), {}).get('project')
    if previous and Path(previous).resolve() != folder:
        aliases.append(Path(previous))
    digest = fingerprint(output)
    old_map = read(folder / 'map.json', {})
    old_baseline = Path(old_map.get('baseline') or folder / 'media' / 'baseline.mp4')
    unchanged = old_baseline.is_file() and fingerprint(old_baseline) == digest
    if mine and unchanged and not fresh:
        # Do not regenerate clip IDs or discard user cuts on an unchanged render.
        mine['name'] = output.stem
        if ai_old:
            ai_old['name'] = output.stem
            write(folder / 'project.ai.json', ai_old)
        write(files.project, mine)
        register(work, folder, output, aliases)
        print(f'Open Recorder project reused: {output.stem}')
        return folder
    content = lambda project: {k: v for k, v in project.items() if k != 'name'}
    if mine and not fresh and (not ai_old or content(mine) != content(ai_old)):
        raise SystemExit(f"{files.project} has the user's changes in it and was left as it is.\n"
                         "Learn from it first (--learn after the export), or --prepare --fresh to start again\n"
                         "(their version is kept as project.<time>.json).")
    if mine:
        keep = files.project.with_name(f"project.{time.time_ns()}.json")
        shutil.copy2(files.project, keep)
        print("  their previous project kept as", keep)

    take_map = read(work / "takes.json")
    source_root = Path(take_map["folder"])
    if not source_root.exists():
        source_root = output.parent / "assets"
    sources = {f.stem: f for f in source_root.iterdir() if f.suffix.lower() in (".mov", ".mp4", ".mkv")}
    # in a subfolder: a video loose in the project folder would be listed in the media bin twice
    baseline = folder / "media" / f"baseline-{digest[:16]}.mp4"
    baseline.parent.mkdir(parents=True, exist_ok=True)
    if not baseline.exists():
        shutil.copy2(output, baseline)
    total = nframes(baseline)

    proj = core.Project(name=output.stem, sequence=core.Sequence(aspect="9:16", fps=FPS), export_dir=str(output.parent))
    m = to_media(folder, baseline)
    m.key, m.recording, m.role = str(baseline.resolve()), "", ""
    proj.media[m.key] = m
    lane = core.Lane(id=new_id("lane"), name="Reel", kind="video")
    rows = [r for r in take_map["takes"] if not r.get("dropped")]
    pieces, raw = [], {}
    for n, row in enumerate(rows):
        take = row["take"].split(" #")[0]
        if take not in sources:
            raise SystemExit(f"Missing raw take: {take}")
        a = round(row["start"] * FPS)
        b = round(rows[n + 1]["start"] * FPS) if n + 1 < len(rows) else total
        if b <= a:
            continue
        raw[str(sources[take].resolve()).lower()] = take
        pieces.append({"take": take, "reel_s": a / FPS, "reel_e": b / FPS, "raw_from": row["from"], "raw_to": row["to"]})
        lane.clips.append(core.Clip(id=new_id("clip"), media=m.key, start=a / FPS, src_in=a / FPS, src_out=b / FPS,
                                    transform=core.Transform(fit="cover")))
    proj.lanes = [lane]
    store.save(folder, proj)
    write(folder / "project.ai.json", read(files.project))
    write(folder / "map.json", {"name": output.stem, "work": str(work), "output": str(output), "baseline": m.key,
                                "output_sha256": digest,
                                "lane": lane.id, "pieces": pieces, "raw": raw,
                                "captions": [[t, s, e] for t, s, e in p.captions]})
    clean_old_review(output.parent)
    register(work, folder, output, aliases)
    print(f"Open Recorder project ready: {proj.name}, {len(lane.clips)} pieces")
    print(f"  open it: Open Recorder's start screen, or {work / 'Edit in Open Recorder.cmd'}")
    print(f"  the export lands in {output.parent}")
    return folder


def caption_lane(work, to_time=None, name="Captions (AI)"):
    """The reel's captions as Open Recorder TEXT clips, one per caption, never images: caption PNGs
    each became a media item to load and thumbnail. Text clips add nothing to the Project bin, a word
    can be retyped in Effect Controls, and they look like the reel's: same font, size, outline,
    *keyword* colour and place. Reads captions.json
    (written by build.py) and the size each caption was drawn at (render.py, meta.json _captions).
    to_time maps reel time to his timeline (the lanes flow's to_his); default: the same time."""
    core, new_id, store, to_media = open_recorder()
    from open_recorder.core import text as texts
    from reel_edit.brand import ACCENT
    from reel_edit.project import load, read_meta
    p = load(str(work))
    data = read(Path(work) / "captions.json")
    if not data:
        raise SystemExit("captions.json is missing: build the reel first (build.py writes it)")
    W, H = data["canvas"]
    short = min(W, H)
    sizes = read_meta(p).get("_captions", {})
    base = 78 if p.lang == "ar" else 74
    to_time = to_time or (lambda t: t)
    lane = core.Lane(id=new_id("lane"), name=name, kind="text")
    for c in data["captions"]:
        s, e = to_time(c["start"]), to_time(c["end"])
        if e - s < 0.05:
            continue
        px = sizes.get(str(c["i"]), {}).get("size", base)
        style = {"size": round(px / short, 5), "wrap": False, "accent": ACCENT, "font": "Tajawal" if p.lang == "ar" else "Inter"}
        style = {k: v for k, v in texts.normalize(style).items() if v != texts.DEFAULTS[k]}
        h = max(c["h"], px * 2) / H
        box = core.Transform(x=(c["cx"] - W / 2) / W, y=c["cy"] / H - h / 2, w=1.0, h=h, fit="contain")
        lane.clips.append(core.Clip(id=new_id("clip"), media="", start=round(s, 4), src_in=0.0, src_out=round(e - s, 4),
                                    video=True, audio=False, effect="text", text=c["text"], style=style, transform=box))
    return lane


def draw_text_clips(folder):
    """Draw a project's text clips into its cache, with Open Recorder's own drawing code (its editor
    page, in headless Edge, no window), so a preview through ExportJob works and the export in the
    editor skips the drawing step. Returns how many were drawn."""
    import base64
    import functools
    import http.server
    import threading
    core, new_id, store, to_media = open_recorder()
    from open_recorder.core import text as texts
    import open_recorder.editor as editor_pkg
    folder = Path(folder)
    proj = store.load(folder)
    cw, ch = proj.sequence.size
    out = store.ProjectFiles(folder).cache / "text"
    jobs = {}
    for lane, clip in proj.clips():
        if clip.effect == "text" and clip.text.strip() and not lane.hidden:
            sp = texts.spec(clip, cw, ch)
            if not (out / f"{sp['key']}.png").exists():
                jobs.setdefault(sp["key"], sp)
    if not jobs:
        return 0
    ui = Path(editor_pkg.__file__).resolve().parent / "ui"
    class Quiet(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *args):
            pass
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Quiet, directory=str(ui)))
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    out.mkdir(parents=True, exist_ok=True)
    from playwright.sync_api import sync_playwright
    try:
        with sync_playwright() as pw:
            browser = pw.chromium.launch(channel="msedge", headless=True)
            page = browser.new_page()
            page.route("**/js/main.js", lambda r: r.fulfill(body="", content_type="text/javascript"))
            page.goto(f"http://127.0.0.1:{srv.server_address[1]}/index.html")
            for key, sp in jobs.items():
                url = page.evaluate("async s => (await import('./js/text.js')).drawText(s)", sp)
                (out / f"{key}.png").write_bytes(base64.b64decode(url.split(",", 1)[1]))
            browser.close()
    finally:
        srv.shutdown()
    return len(jobs)


OUR_LANES = ("Text over swap clips", "Reel (edited)", "Swap these")


def _pieces(work, total_frames):
    """Reel time against raw take time, one row per take (what --learn maps back through)."""
    take_map = read(Path(work) / "takes.json")
    rows = [r for r in take_map["takes"] if not r.get("dropped")]
    pieces = []
    for n, row in enumerate(rows):
        a = round(row["start"] * FPS)
        b = round(rows[n + 1]["start"] * FPS) if n + 1 < len(rows) else total_frames
        if b > a:
            pieces.append({"take": row["take"].split(" #")[0], "reel_s": a / FPS, "reel_e": b / FPS,
                           "raw_from": row["from"], "raw_to": row["to"]})
    return take_map, pieces


def into(work, target, swap=None):
    """Put the finished reel into the user's OWN Open Recorder project (the one he cut the takes in)
    instead of making a new one (his call, 8 Dec 2026). The reel goes on a lane at the top, split at
    his own cut points; his lanes stay underneath, hidden and muted, as a backup. His project.json is
    backed up first. Re-running replaces only the lanes this function added.

    swap: optional {"spans": [(start, end), ...], "face": <clean face-only render of the whole reel>,
    "text": <transparent overlay render (alpha) of the whole reel>} for clips he will replace himself:
    those spans are left out of the reel lane, the clean face goes on a "Swap these" lane under it and
    the text on a "Text over swap clips" lane above it, so his replacement keeps the captions."""
    from reel_edit.project import load
    core, new_id, store, to_media = open_recorder()
    work, target = Path(work).resolve(), Path(target).resolve()
    if not store.is_project(target):
        raise SystemExit(f"Not an Open Recorder project: {target}")
    p = load(str(work))
    output = Path(p.output)
    if not output.exists():
        raise SystemExit("Build and check the reel before putting it into Open Recorder")
    files = store.ProjectFiles(target)
    backup = files.project.with_name(f"project.{time.time_ns()}.json")
    shutil.copy2(files.project, backup)

    ours = lambda data: {ln["id"]: ln["clips"] for ln in (data or {}).get("lanes", []) if ln["name"].startswith(OUR_LANES)}
    now, before = ours(read(files.project)), ours(read(target / "project.ai.json"))
    if now and before and now != before:
        print(f"  note: he changed the reel lanes since the last run; his version is kept in {backup.name}")
    proj = store.load(target)
    his = [ln for ln in proj.lanes if not ln.name.startswith(OUR_LANES)]

    digest = fingerprint(output)
    baseline = target / "media" / f"baseline-{digest[:16]}.mp4"
    baseline.parent.mkdir(parents=True, exist_ok=True)
    if not baseline.exists():
        shutil.copy2(output, baseline)
    total = nframes(baseline)

    def add_media(path):
        m = to_media(target, Path(path))
        m.key, m.recording, m.role = str(Path(path).resolve()), "", ""
        proj.media[m.key] = m
        return m.key

    reel_key = add_media(baseline)
    # his cut points: the starts of his own clips; else the take joins
    cuts = sorted({round(c.start * FPS) for ln in his for c in ln.clips if c.media})
    take_map, pieces = _pieces(work, total)
    if len(cuts) < 2:
        cuts = [round(pc["reel_s"] * FPS) for pc in pieces]
    spans = [(round(s * FPS), round(e * FPS)) for s, e in (swap or {}).get("spans", [])]
    edges = sorted({0, total, *[c for c in cuts if 0 < c < total], *[x for sp in spans for x in sp]})

    def lane_of(name, key, inside):
        lane = core.Lane(id=new_id("lane"), name=name, kind="video")
        for a, b in zip(edges, edges[1:]):
            mid = (a + b) / 2
            if b > a and inside(mid) and key:
                lane.clips.append(core.Clip(id=new_id("clip"), media=key, start=a / FPS, src_in=a / FPS,
                                            src_out=b / FPS, transform=core.Transform(fit="cover")))
        return lane

    in_swap = lambda f: any(s <= f < e for s, e in spans)
    reel_lane = lane_of("Reel (edited)", reel_key, lambda f: not in_swap(f))
    new = [reel_lane]
    if spans:
        text = swap["text"]
        if isinstance(text, (list, tuple)):
            # one short transparent file per span, each starting at its span's first frame
            text_lane = core.Lane(id=new_id("lane"), name="Text over swap clips", kind="video")
            for (a, b), path in zip(spans, text):
                text_lane.clips.append(core.Clip(id=new_id("clip"), media=add_media(path), start=a / FPS, src_in=0.0,
                                                 src_out=(b - a) / FPS, audio=False, transform=core.Transform(fit="cover")))
        else:
            text_lane = lane_of("Text over swap clips", add_media(text), in_swap)
        for c in text_lane.clips:
            c.audio = False
        face_lane = lane_of("Swap these: first + last", add_media(swap["face"]), in_swap)
        new = [text_lane, reel_lane, face_lane]
    states = {ln.id: {"hidden": ln.hidden, "muted": ln.muted} for ln in his}
    for ln in his:
        ln.hidden, ln.muted = True, True
    proj.lanes = new + his
    proj.export_dir = str(output.parent)
    store.save(target, proj)

    sources = {f.stem: f for f in Path(take_map["folder"]).iterdir()} if Path(take_map["folder"]).exists() else {}
    raw = {str(sources[pc["take"]].resolve()).lower(): pc["take"] for pc in pieces if pc["take"] in sources}
    write(target / "project.ai.json", read(files.project))
    write(target / "map.json", {"name": output.stem, "work": str(work), "output": str(output), "baseline": reel_key,
                                "output_sha256": digest, "lane": reel_lane.id, "pieces": pieces, "raw": raw,
                                "his_lanes": states, "backup": str(backup),
                                "captions": [[t, s, e] for t, s, e in p.captions]})
    aliases = [project_folder(work), *[q for q in work.glob('openrecorder*') if (q / '.openrecorder' / 'project.json').exists()]]
    register(work, target, output, [a for a in aliases if a.resolve() != target])
    print(f"Open Recorder: the reel is the top lane of his project {proj.name} "
          f"({len(reel_lane.clips)} pieces{', swap lanes added' if spans else ''}); his lanes hidden and muted")
    print(f"  his project before this: {backup}")
    print(f"  the export lands in {output.parent}")
    return target


def register(work, folder, output, aliases=()):
    exe = Path(sys.executable)
    pyw = exe.with_name("pythonw.exe")
    launch = work / "Edit in Open Recorder.cmd"
    import open_recorder
    module_root = Path(open_recorder.__file__).resolve().parent.parent
    launch.write_text(f'@echo off\r\nset "PYTHONPATH={module_root};%PYTHONPATH%"\r\n'
                      f'start "" "{pyw if pyw.exists() else exe}" -m open_recorder --open "{folder}"\r\n',
                      encoding="utf-8")
    show_on_start_screen(folder, aliases)
    reg = read(REGISTRY, {})
    reg[str(work)] = {**reg.get(str(work), {}), "project": str(folder), "name": output.stem,
                      "reel": str(output), "prepared": time.strftime("%Y-%m-%d %H:%M")}
    reg[str(work)].setdefault("learned_export", None)
    write(REGISTRY, reg)


# ---- laying our clips onto the user's project -------------------------------------------------------------

def zoom_own_clip(lanes, start, end, zoom, pan_x=0.5, pan_y=0.35):
    """A zoom on the user's own footage: cut their clip at `start` and `end` and zoom the piece between, so the
    picture and the voice stay one clip they can move. Never a zoomed copy on another lane (a copy doubles the
    footage on the timeline and drifts from their cut when they change it). The zoom makes the clip's box
    bigger around (pan_x, pan_y), it never crops inside the clip, so the user can make it a bit smaller by hand. `lanes` are Open Recorder lanes
    (open_recorder.core.model.Lane); every video clip that covers part of [start, end) is cut. Returns the
    zoomed pieces."""
    import copy as _copy
    from open_recorder.core.model import new_id
    zoomed = []
    for lane in lanes:
        out = []
        for c in sorted(lane.clips, key=lambda c: c.start):
            dur = c.src_out - c.src_in
            a, b = max(start, c.start), min(end, c.start + dur)
            if not c.video or b - a <= 0.01:
                out.append(c)
                continue
            for s0, s1, z in ((c.start, a, False), (a, b, True), (b, c.start + dur, False)):
                if s1 - s0 <= 0.005:
                    continue
                p = _copy.deepcopy(c)
                p.id = c.id if s0 == c.start else new_id("clip")
                p.start = round(s0, 6)
                p.src_in = round(c.src_in + s0 - c.start, 6)
                p.src_out = round(c.src_in + s1 - c.start, 6)
                if z:   # scale the clip's box up around (pan_x, pan_y), no crop: the user can drag it smaller
                    t = p.transform
                    t.x, t.y = t.x + t.w * pan_x * (1 - zoom), t.y + t.h * pan_y * (1 - zoom)
                    t.w, t.h = t.w * zoom, t.h * zoom
                    zoomed.append(p)
                out.append(p)
        lane.clips = out
    return zoomed


FACE_BOX_TOP = (560, 372, 320, 416)   # x, y, w, h on 1440x2560: the speaker over a full-frame animation


def animation_clips(placement, user_clips, add_media, face_box=FACE_BOX_TOP, face_style=None):
    """Clips for the animations animate.py rendered (its placement.json, a list or a path).

    Returns (overlays, fulls, faces): an "overlay" is a full-frame transparent clip that goes above the user's own
    clip; a "full" is a full-frame shot, and over it the user's own footage for the same span is cut into a
    rounded face box at the top (picture only, the sound stays on their clip). `add_media(path)` adds a file to
    the project and returns its media key. Put them in pack_lanes as visuals, top first: [overlays, faces, fulls]."""
    from open_recorder.core import model as core
    from open_recorder.core.model import new_id
    if not isinstance(placement, list):
        placement = json.loads(Path(placement).read_text(encoding="utf-8"))
    W, H = 1440, 2560
    x, y, w, h = face_box
    style = {"fit": "cover", "mask": "square", "radius": 0.12, "zoom": 1.45, "pan_x": 0.5, "pan_y": 0.20, **(face_style or {})}
    overlays, fulls, faces = [], [], []
    for p in placement:
        s0, s1 = float(p["start"]), float(p["end"])
        clip = core.Clip(id=new_id("clip"), media=add_media(p["file"]), start=round(s0, 4), src_in=0.0, src_out=round(s1 - s0, 4),
                         audio=False, transform=core.Transform(fit="cover"))
        (overlays if p["kind"] == "overlay" else fulls).append(clip)
        if p["kind"] != "overlay":
            for c in sorted(user_clips, key=lambda c: c.start):
                if not c.video:
                    continue
                a, b = max(s0, c.start), min(s1, c.start + (c.src_out - c.src_in))
                if b - a > 0.01:
                    faces.append(core.Clip(id=new_id("clip"), media=c.media, start=round(a, 4), src_in=round(c.src_in + a - c.start, 6),
                                           src_out=round(c.src_in + b - c.start, 6), audio=False,
                                           transform=core.Transform(x=x / W, y=y / H, w=w / W, h=h / H, **style)))
    return overlays, fulls, faces


def pack_lanes(groups):
    """Our clips on as few lanes as possible, the way the user lays a timeline out by hand: one lane for the
    hooks and pills, one for the captions (subtitles too), as few as needed for the visuals, one for sound.

    groups: [(name, kind, layers)] top to bottom; kind is "text", "video" or "audio"; layers is a list of clip
    lists, top layer first. A clip goes on the highest lane of its group that is free at its time and below every
    lane holding a clip it must cover (one from a higher layer, or an earlier one of its own layer, at the same
    time). A second lane is only made when two clips really overlap. No lane is left empty."""
    from open_recorder.core.model import Lane, new_id
    out = []
    for name, kind, layers in groups:
        lanes = []   # [(lane, [(start, end)])]
        for layer in layers:
            for c in sorted(layer, key=lambda c: c.start):
                s, e = c.start, c.start + (c.src_out - c.src_in)
                hit = lambda spans: any(a < e - 1e-4 and s < b - 1e-4 for a, b in spans)
                below = max([i for i, (_, spans) in enumerate(lanes) if hit(spans)], default=-1)
                j = next((i for i in range(below + 1, len(lanes)) if not hit(lanes[i][1])), None)
                if j is None:
                    lanes.append((Lane(id=new_id("lane"), name="", kind=kind), []))
                    j = len(lanes) - 1
                lanes[j][0].clips.append(c)
                lanes[j][1].append((s, e))
        for i, (lane, _) in enumerate(lanes):
            lane.name = name if i == 0 else name.replace(" (AI)", f" {i + 1} (AI)")
            lane.clips.sort(key=lambda c: c.start)
            out.append(lane)
    return out


def cut_key(project_json: dict, lane_ids=None):
    """The user's cut as a comparable list: (media, start, src_in, src_out, audio) per clip, with the pieces a
    zoom_own_clip() cut made joined back together. Equal before and after = their cut is unchanged."""
    clips = sorted((c for ln in project_json.get("lanes", []) if lane_ids is None or ln["id"] in lane_ids
                    for c in ln["clips"]), key=lambda c: (c["media"], c["start"]))
    out = []
    for c in clips:
        k = [c["media"], round(c["start"], 3), round(c["src_in"], 3), round(c["src_out"], 3), c.get("audio", True)]
        if out and out[-1][0] == k[0] and abs(out[-1][3] - k[2]) < 2e-3 and \
                abs(out[-1][1] + (out[-1][3] - out[-1][2]) - k[1]) < 2e-3 and out[-1][4] == k[4]:
            out[-1][3] = k[3]
        else:
            out.append(k)
    return out
