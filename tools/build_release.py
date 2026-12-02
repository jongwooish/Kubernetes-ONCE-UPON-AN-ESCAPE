#!/usr/bin/env python3
"""릴리즈 zip 2개 만들기: python3 tools/build_release.py dist
  ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip        (최상위 폴더 once-upon-an-escape/)
  ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip (최상위 폴더 once-upon-an-escape-standalone/)
"""
import os
import shutil
import sys
import zipfile

V = "0.1.0"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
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
    for item in ("server", "web", "data", "k8s", "scripts", "Dockerfile", ".dockerignore", "README.md", "RELEASE_NOTES_v0.1.0.md"):
        p = os.path.join(ROOT, item)
        (add_tree(z, p, f"once-upon-an-escape/{item}") if os.path.isdir(p) else z.write(p, f"once-upon-an-escape/{item}"))
sa = os.path.join(DIST, f"ONCE-UPON-AN-ESCAPE-v{V}-standalone.zip")
with zipfile.ZipFile(sa, "w", zipfile.ZIP_DEFLATED) as z:
    top = "once-upon-an-escape-standalone"
    for item in ("server", "web", "data"):
        add_tree(z, os.path.join(ROOT, item), f"{top}/{item}")
    z.write(os.path.join(ROOT, "scripts", "fetch_assets.py"), f"{top}/scripts/fetch_assets.py")
    z.write(os.path.join(ROOT, "RELEASE_NOTES_v0.1.0.md"), f"{top}/RELEASE_NOTES_v0.1.0.md")
    for f in os.listdir(os.path.join(ROOT, "standalone")):
        info = zipfile.ZipInfo(f"{top}/{f}")
        if f.endswith(".sh"):
            info.external_attr = 0o755 << 16
        info.compress_type = zipfile.ZIP_DEFLATED
        z.writestr(info, open(os.path.join(ROOT, "standalone", f), "rb").read())
print("\n".join([k8s, sa]))
