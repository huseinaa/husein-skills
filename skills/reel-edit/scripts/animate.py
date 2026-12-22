"""Render a reel's animations from the templates in templates/remotion/.

    python animate.py <workdir> [anim.json] [--stills] [--only id1,id2]

anim.json (in the work dir by default) lists the animations in REEL time:

    {"anims": [
      {"id": "steps", "template": "Steps", "start": 4.35, "end": 8.915,
       "props": {"items": ["Find a problem", "Brainstorm it", "Plan the logic"], "highlightAt": 7.31}},
      {"id": "apps", "template": "Merge", "start": 21.77, "end": 30.19,
       "props": {"tools": [{"name": "Notion", "logo": "notion"}], "toolsAt": 22.94, "messAt": 26.87}}
    ]}

Every time in props (keys at, out, until, and any key ending in At or Until) is a reel time and is moved to the
shot's own clock here; set "times": "shot" on an entry to give shot times instead. Logos are names: a file in
local/logos/ (or assets/logos/) wins, otherwise the simple-icons logo in its brand colour, downloaded once into
~/.cache/reel-edit/logos/. Fonts are downloaded once into ~/.cache/reel-edit/fonts/.

The templates run in a Remotion project you already have (it needs remotion, @remotion/bundler,
@remotion/renderer and lucide-react). Point at it in local/brand.json:

    "remotion": {"dir": "C:/path/to/remotion-project", "subdir": "src/reel-edit-anim"}

Writes <workdir>/anim/<id>.webm (overlays, VP9 with alpha: Open Recorder's editor plays it) or <id>.mp4 (full
frame), and <workdir>/anim/placement.json: [{id, template, kind: overlay|full, file, start, end}]. A "full" one goes
on the visuals lane full frame with the speaker's face box above it (layouts.md); an "overlay" one goes full frame
over the speaker's own clip. --stills renders check stills only, into <workdir>/anim/check/.
"""
import argparse, json, os, re, shutil, subprocess, sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
SKILL = HERE.parent
sys.path.insert(0, str(HERE))
from reel_edit import brand as B  # noqa: E402

TEMPLATES = SKILL / "templates" / "remotion"
OVERLAY = {"Steps", "ProblemSolution", "Cards", "Flow"}
FULL = {"Merge", "Checklist", "Sketch"}
CACHE = Path.home() / ".cache" / "reel-edit"
TIME_KEY = re.compile(r"^(at|out|until)$|At$|Until$")


def fetch(url):
    from reel_edit.webcache import fetch as wfetch
    return wfetch(url)[0]


def fonts(dest):
    """The brand's Latin font and a hand-writing font, as woff2 files in public/fonts."""
    latin = B.F.get("latin", "Inter").lower().replace(" ", "-")
    want = {f"sans-{w}.woff2": f"https://cdn.jsdelivr.net/npm/@fontsource/{latin}@5/files/{latin}-latin-{w}-normal.woff2"
            for w in (400, 600, 700, 800)}
    want.update({f"hand-{w}.woff2": f"https://cdn.jsdelivr.net/npm/@fontsource/caveat@5/files/caveat-latin-{w}-normal.woff2"
                 for w in (600, 700)})
    (CACHE / "fonts").mkdir(parents=True, exist_ok=True)
    dest.mkdir(parents=True, exist_ok=True)
    for name, url in want.items():
        c = CACHE / "fonts" / f"{latin if name.startswith('sans') else 'caveat'}-{name}"
        if not c.exists():
            c.write_bytes(fetch(url))
        shutil.copy2(c, dest / name)


def logo(name, dest):
    """A logo name or file -> a file in public/logos. Returns the file name to use in props."""
    p = Path(name)
    if p.is_absolute() and p.exists():
        shutil.copy2(p, dest / p.name)
        return p.name
    stem = p.stem.lower()
    for folder in (SKILL / "local" / "logos", SKILL / "assets" / "logos"):
        for cand in ([folder / p.name] if p.suffix else []) + [folder / f"{stem}.png", folder / f"{stem}.svg"]:
            if cand.exists():
                shutil.copy2(cand, dest / cand.name)
                return cand.name
    c = CACHE / "logos" / f"{stem}.svg"
    if not c.exists():
        c.parent.mkdir(parents=True, exist_ok=True)
        try:
            c.write_bytes(fetch(f"https://cdn.simpleicons.org/{stem}"))
        except Exception as e:
            sys.exit(f"no logo for '{name}': put one in local/logos/{stem}.png ({e})")
    shutil.copy2(c, dest / c.name)
    return c.name


def walk(o, start, logos_dest, shift):
    if isinstance(o, dict):
        out = {}
        for k, v in o.items():
            if k == "logo" and isinstance(v, str):
                out[k] = logo(v, logos_dest)
            elif shift and TIME_KEY.search(k) and isinstance(v, (int, float)):
                out[k] = round(v - start, 4)
            else:
                out[k] = walk(v, start, logos_dest, shift)
        return out
    if isinstance(o, list):
        return [walk(v, start, logos_dest, shift) for v in o]
    return o


def brand_props():
    c = B.C
    return {"ink": c["ink"], "muted": c["muted"], "primary": c["primary"], "bright": c["bright"], "error": c["error"],
            "panel": c["panel"]}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("workdir")
    ap.add_argument("spec", nargs="?")
    ap.add_argument("--stills", action="store_true")
    ap.add_argument("--only")
    a = ap.parse_args()
    work = Path(a.workdir).resolve()
    spec = json.loads(Path(a.spec or work / "anim.json").read_text(encoding="utf-8"))
    anims = spec["anims"] if isinstance(spec, dict) else spec
    if a.only:
        keep = set(a.only.split(","))
        anims = [x for x in anims if x["id"] in keep]

    cfg = B.BRAND.get("remotion") or {}
    if not cfg.get("dir"):
        sys.exit('No Remotion project: set "remotion": {"dir": ..., "subdir": ...} in local/brand.json')
    proj = Path(cfg["dir"])
    sub = proj / cfg.get("subdir", "src/reel-edit-anim")
    sub.mkdir(parents=True, exist_ok=True)
    for f in TEMPLATES.iterdir():
        if f.is_file():
            shutil.copy2(f, sub / f.name)
    pub = sub / "public"
    (pub / "logos").mkdir(parents=True, exist_ok=True)
    fonts(pub / "fonts")

    out_dir = work / "anim"
    (out_dir / "check").mkdir(parents=True, exist_ok=True)
    jobs, placed = [], []
    for x in anims:
        t = x["template"]
        if t not in OVERLAY | FULL:
            sys.exit(f"unknown template {t}")
        dur = round(x["end"] - x["start"] + 0.04, 3)
        props = walk(x.get("props", {}), x["start"], pub / "logos", x.get("times", "reel") == "reel")
        props.update(duration=dur, brand={**brand_props(), **props.get("brand", {})})
        alpha = t in OVERLAY
        if a.stills:
            mid = round(dur / 2, 2)
            stills = x.get("stills") or [mid, round(dur - 0.1, 2)]
            jobs.append({"template": t, "props": props, "out": str(out_dir / "check" / f"{x['id']}.png"), "stills": stills})
        else:
            jobs.append({"template": t, "props": props, "out": str(out_dir / f"{x['id']}.{'mov' if alpha else 'mp4'}"), "alpha": alpha})
        placed.append({"id": x["id"], "template": t, "kind": "overlay" if alpha else "full",
                       "file": str(out_dir / f"{x['id']}.{'webm' if alpha else 'mp4'}"), "start": x["start"], "end": x["end"]})
    jf = out_dir / "jobs.json"
    jf.write_text(json.dumps(jobs, ensure_ascii=False, indent=1), encoding="utf-8")
    subprocess.run(["node", str(sub / "render.mjs"), str(jf)], cwd=str(proj), check=True, shell=os.name == "nt")
    if a.stills:
        print("stills in", out_dir / "check")
        return
    for j in jobs:
        if j.get("alpha"):
            mov = Path(j["out"])
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", str(mov), "-c:v", "libvpx-vp9", "-pix_fmt", "yuva420p", "-b:v", "0",
                            "-crf", "18", "-auto-alt-ref", "0", "-an", str(mov.with_suffix(".webm"))], check=True)
            mov.unlink()
    old = {p["id"]: p for p in json.loads((out_dir / "placement.json").read_text(encoding="utf-8"))} \
        if (out_dir / "placement.json").exists() else {}
    old.update({p["id"]: p for p in placed})
    (out_dir / "placement.json").write_text(json.dumps(sorted(old.values(), key=lambda p: p["start"]), indent=1), encoding="utf-8")
    print("placement:", out_dir / "placement.json")


if __name__ == "__main__":
    main()
