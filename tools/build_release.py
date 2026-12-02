#!/usr/bin/env python3
"""Build the two release zips: python3 tools/build_release.py dist
  ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip        (one top folder: once-upon-an-escape/)
  ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip (one top folder: once-upon-an-escape-standalone/)
Release notes come from release/v<version>/RELEASE_NOTES_K8S.md and RELEASE_NOTES_PLAY.md.
"""
import os
import shutil
import sys
import zipfile

V = "0.1.0"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
NOTES_K8S = os.path.join(ROOT, "release", f"v{V}", "RELEASE_NOTES_K8S.md")
NOTES_PLAY = os.path.join(ROOT, "release", f"v{V}", "RELEASE_NOTES_PLAY.md")
DIST = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 else "dist")
SKIP = {"__pycache__", ".save", "save", "ph", ".git", ".github", "dist", "_site", "build"}


def add_tree(z, src, arc):
    for base, dirs, files in os.walk(src):
        dirs[:] = [d for d in dirs if d not in SKIP]
        for f in files:
            if f.endswith(".pyc") or (f == "index.json" and base.endswith(os.path.join("web", "assets"))):
                continue
            p = os.path.join(base, f)
            z.write(p, os.path.join(arc, os.path.relpath(p, src)))


os.makedirs(DIST, exist_ok=True)
k8s = os.path.join(DIST, f"ONCE-UPON-AN-ESCAPE-v{V}-k8s.zip")
with zipfile.ZipFile(k8s, "w", zipfile.ZIP_DEFLATED) as z:
    for item in ("server", "web", "data", "k8s", "cluster", "scripts", "examples", "Dockerfile", ".dockerignore", "README.md", "LICENSE"):
        p = os.path.join(ROOT, item)
        (add_tree(z, p, f"once-upon-an-escape/{item}") if os.path.isdir(p) else z.write(p, f"once-upon-an-escape/{item}"))
    if os.path.isfile(NOTES_K8S):
        z.write(NOTES_K8S, "once-upon-an-escape/RELEASE_NOTES.md")
sa = os.path.join(DIST, f"ONCE-UPON-AN-ESCAPE-v{V}-standalone.zip")
with zipfile.ZipFile(sa, "w", zipfile.ZIP_DEFLATED) as z:
    top = "once-upon-an-escape-standalone"
    for item in ("server", "web", "data"):
        add_tree(z, os.path.join(ROOT, item), f"{top}/{item}")
    z.write(os.path.join(ROOT, "scripts", "fetch_assets.py"), f"{top}/scripts/fetch_assets.py")
    z.write(os.path.join(ROOT, "LICENSE"), f"{top}/LICENSE")
    if os.path.isfile(NOTES_PLAY):
        z.write(NOTES_PLAY, f"{top}/RELEASE_NOTES.md")
    for f in os.listdir(os.path.join(ROOT, "standalone")):
        info = zipfile.ZipInfo(f"{top}/{f}")
        if f.endswith(".sh"):
            info.external_attr = 0o755 << 16
        info.compress_type = zipfile.ZIP_DEFLATED
        z.writestr(info, open(os.path.join(ROOT, "standalone", f), "rb").read())
print("\n".join([k8s, sa]))
