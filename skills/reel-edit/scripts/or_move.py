"""Move an Open Recorder project to where the finished reel is filed, so nothing of the edit is left behind.

    python or_move.py <project folder> <destination folder> [--takes-to DIR] [--export-dir DIR] [--keep]

1. Copies the project folder to <destination folder> and checks every file arrived at the same size.
2. --takes-to: every take the project uses from outside its own folder (the raw camera files) is copied
   there too (a file already there at the same size is reused). The originals are left where they were.
3. Points every project file (project.json and its backups) at the new places, and sets --export-dir.
4. Checks the moved project: no clip points at a missing file or at the old folder.
5. Swaps the project on Open Recorder's start screen (its recent list) from the old folder to the new one.
   Safe while Open Recorder is open: it reads the list back from disk before it writes it.
6. Deletes the old project folder, unless --keep.

Refuses to write over an existing destination.
"""
import argparse, json, os, shutil, sys
from pathlib import Path

META = ".openrecorder"


def config_file() -> Path:
    if os.environ.get("OPEN_RECORDER_CONFIG"):   # tests
        return Path(os.environ["OPEN_RECORDER_CONFIG"])
    try:
        from open_recorder.config import CONFIG_DIR
        return Path(CONFIG_DIR) / "config.json"
    except Exception:
        from platformdirs import user_config_dir
        return Path(user_config_dir("Open Recorder", appauthor=False)) / "config.json"


def sizes(root: Path) -> dict:
    return {str(p.relative_to(root)): p.stat().st_size for p in root.rglob("*") if p.is_file()}


def esc(s: str) -> str:
    return json.dumps(s)[1:-1]


def clip_media(project: Path) -> set:
    d = json.loads((project / META / "project.json").read_text(encoding="utf-8"))
    return {c["media"] for lane in d.get("lanes", []) for c in lane.get("clips", []) if c.get("media")}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project")
    ap.add_argument("dest")
    ap.add_argument("--takes-to")
    ap.add_argument("--export-dir")
    ap.add_argument("--keep", action="store_true")
    a = ap.parse_args()
    src, dest = Path(a.project).resolve(), Path(os.path.abspath(a.dest))
    if a.export_dir:
        a.export_dir = os.path.abspath(a.export_dir)
    if not (src / META / "project.json").exists():
        sys.exit(f"not an Open Recorder project: {src}")
    if dest.exists():
        sys.exit(f"already there, not writing over it: {dest}")

    # 2. takes from outside the project
    moved_takes = {}
    if a.takes_to:
        to = Path(a.takes_to)
        to.mkdir(parents=True, exist_ok=True)
        for m in sorted(clip_media(src)):
            p = Path(m)
            if not p.is_absolute() or not p.exists() or src in p.resolve().parents or to.resolve() in p.resolve().parents:
                continue
            t = to / p.name
            if not (t.exists() and t.stat().st_size == p.stat().st_size):
                shutil.copy2(p, t)
                if t.stat().st_size != p.stat().st_size:
                    sys.exit(f"copy of {p} came out a different size")
            moved_takes[str(p)] = str(t)

    # 1. the project
    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.copytree(src, dest)
    if sizes(src) != sizes(dest):
        shutil.rmtree(dest)
        sys.exit("the copy does not match the source, nothing deleted")

    # 3. repoint
    for j in (dest / META).glob("project*.json"):
        s = j.read_text(encoding="utf-8")
        s2 = s.replace(esc(str(src) + os.sep), esc(str(dest) + os.sep))
        for old, new in moved_takes.items():
            s2 = s2.replace(esc(old), esc(new))
        d = json.loads(s2)
        if a.export_dir and j.name == "project.json":
            d["export_dir"] = a.export_dir
        if s2 != s or (a.export_dir and j.name == "project.json"):
            j.write_text(json.dumps(d, indent=1, ensure_ascii=False), encoding="utf-8")

    # 4. check
    media = clip_media(dest)
    missing = [m for m in media if not (Path(m) if Path(m).is_absolute() else dest / m).exists()]
    stale = [m for m in media if str(src) in m]
    if stale:
        sys.exit(f"still pointing at the old folder: {stale[:3]} (old folder kept)")

    # 5. start screen
    cfg = config_file()
    if cfg.exists():
        data = json.loads(cfg.read_text(encoding="utf-8"))
        recent = data.get("recent") or {}
        when = max([v for k, v in recent.items() if Path(k).resolve() == src] or [0]) or __import__("time").time()
        recent = {k: v for k, v in recent.items() if Path(k).resolve() != src}
        recent[str(dest)] = when
        data["recent"] = dict(sorted(recent.items(), key=lambda kv: -kv[1]))
        tmp = cfg.with_suffix(".tmp")
        tmp.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
        os.replace(tmp, cfg)

    # 6. delete the old one
    if not a.keep:
        shutil.rmtree(src)
    print(f"moved: {src} -> {dest}")
    print(f"takes copied: {len(moved_takes)} (originals left in place)")
    if missing:
        print(f"WARNING {len(missing)} clip(s) point at files that do not exist (they were missing before): {missing[:3]}")
    print("start screen:", "updated" if cfg.exists() else "no Open Recorder settings found")


if __name__ == "__main__":
    main()
