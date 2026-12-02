#!/usr/bin/env python3
"""웹판(GitHub Pages) 만들기: python3 tools/build_static.py _site [--no-assets]

web/ 를 복사하고, 테마를 정적 JSON 으로 내보내고, 브라우저 안 엔진(offline.js)을 켠다.
--no-assets 가 아니면 Poly Haven 에셋도 _site/assets 로 내려받는다.
"""
import json
import os
import shutil
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
out = os.path.abspath(sys.argv[1] if len(sys.argv) > 1 and not sys.argv[1].startswith("-") else "_site")
shutil.rmtree(out, ignore_errors=True)
shutil.copytree(os.path.join(ROOT, "web"), out, ignore=shutil.ignore_patterns("ph", "index.json"))
os.makedirs(os.path.join(out, "data", "themes"), exist_ok=True)
tdir = os.path.join(ROOT, "data", "themes")
ids = sorted(d for d in os.listdir(tdir) if os.path.isfile(os.path.join(tdir, d, "theme.json")))
for i in ids:
    shutil.copy(os.path.join(tdir, i, "theme.json"), os.path.join(out, "data", "themes", f"{i}.json"))
json.dump(ids, open(os.path.join(out, "data", "themes", "index.json"), "w"))
html = open(os.path.join(out, "index.html"), encoding="utf-8").read()
html = html.replace('<script type="module" src="js/main.js"></script>',
                    '<script>window.ESCAPE_STATIC = true;</script>\n<script type="module" src="js/main.js"></script>')
open(os.path.join(out, "index.html"), "w", encoding="utf-8").write(html)
open(os.path.join(out, ".nojekyll"), "w").close()
if "--no-assets" not in sys.argv:
    env = {**os.environ, "ESCAPE_ASSET_DIR": os.path.join(out, "assets")}
    subprocess.run([sys.executable, os.path.join(ROOT, "scripts", "fetch_assets.py")], env=env, check=False)
else:
    json.dump({"models": {}, "textures": {}, "hdris": {}}, open(os.path.join(out, "assets", "index.json"), "w"))
print("web edition ->", out, "| themes:", ", ".join(ids))
