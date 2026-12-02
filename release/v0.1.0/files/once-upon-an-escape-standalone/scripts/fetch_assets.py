#!/usr/bin/env python3
"""Download CC0 assets from Poly Haven (https://polyhaven.com, CC0 1.0) at image build time.

Reads web/assets/manifest.json, writes files under web/assets/ph/ and the list of
assets that downloaded OK to web/assets/index.json. An asset that fails is skipped;
the game falls back to its procedural model or material for it.
"""
import json
import os
import sys
import urllib.request
from concurrent.futures import ThreadPoolExecutor

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "web", "assets")
# 받은 파일을 둘 곳 (기본: web/assets). exe·웹판 빌드에서는 다른 폴더로 바꿀 수 있다
OUT = os.environ.get("ESCAPE_ASSET_DIR") or ROOT
API = "https://api.polyhaven.com/files/"
UA = {"User-Agent": "once-upon-an-escape-build/0.2 (CC0 asset fetch)"}
_MAN = json.load(open(os.path.join(ROOT, "manifest.json")))
RES = os.environ.get("ASSET_RES") or _MAN.get("res", "1k")             # 벽·바닥 재질, HDRI
MODEL_RES = os.environ.get("ASSET_MODEL_RES") or _MAN.get("model_res", "1k")   # 가구 모델 텍스처


def get(url, timeout=60):
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=timeout) as r:
        return r.read()


def save(rel, url):
    path = os.path.join(OUT, "ph", rel)
    if os.path.exists(path) and os.path.getsize(path) > 0:
        return
    os.makedirs(os.path.dirname(path), exist_ok=True)
    data = get(url, 180)
    with open(path + ".part", "wb") as f:
        f.write(data)
    os.replace(path + ".part", path)


def pick(files, key, res, fmt):
    m = files.get(key) or {}
    m = m.get(res) or m.get("1k") or m.get("2k") or {}
    return (m.get(fmt) or {}).get("url")


def model(aid):
    files = json.loads(get(API + aid))
    g = (files.get("gltf") or {}).get(MODEL_RES) or (files.get("gltf") or {}).get("1k")
    g = (g or {}).get("gltf")
    if not g:
        raise RuntimeError("no gltf")
    save(f"models/{aid}/{aid}.gltf", g["url"])
    for rel, inc in (g.get("include") or {}).items():
        save(f"models/{aid}/{rel}", inc["url"])
    return {"gltf": f"assets/ph/models/{aid}/{aid}.gltf"}


def texture(aid):
    files = json.loads(get(API + aid))
    out = {}
    for key, name in (("Diffuse", "diff"), ("nor_gl", "nor"), ("arm", "arm"), ("Rough", "rough")):
        url = pick(files, key, RES, "jpg")
        if url:
            save(f"textures/{aid}/{name}.jpg", url)
            out[name] = f"assets/ph/textures/{aid}/{name}.jpg"
    if "diff" not in out:
        raise RuntimeError("no diffuse")
    return out


def hdri(aid):
    files = json.loads(get(API + aid))
    url = pick(files, "hdri", "1k", "hdr")       # 환경광용이라 1k 로 충분
    if not url:
        raise RuntimeError("no hdr")
    save(f"hdri/{aid}.hdr", url)
    return {"hdr": f"assets/ph/hdri/{aid}.hdr"}


def main():
    man = json.load(open(os.path.join(ROOT, "manifest.json")))
    jobs = [("models", a, model) for a in man.get("models", [])] + \
           [("textures", a, texture) for a in man.get("textures", [])] + \
           [("hdris", a, hdri) for a in man.get("hdris", [])]
    index = {"models": {}, "textures": {}, "hdris": {}}
    ok = bad = 0

    def run(job):
        kind, aid, fn = job
        try:
            return kind, aid, fn(aid), None
        except Exception as e:  # noqa: BLE001
            return kind, aid, None, str(e)[:120]

    with ThreadPoolExecutor(6) as ex:
        for kind, aid, res, err in ex.map(run, jobs):
            if res:
                index[kind][aid] = res; ok += 1
                print(f"  ok   {kind:9} {aid}", flush=True)
            else:
                bad += 1
                print(f"  skip {kind:9} {aid}: {err}", flush=True)
    os.makedirs(OUT, exist_ok=True)
    json.dump(index, open(os.path.join(OUT, "index.json"), "w"), indent=1)
    print(f"assets: {ok} ok, {bad} skipped (skipped ones use built-in fallbacks)")
    return 0


if __name__ == "__main__":
    sys.exit(main())
