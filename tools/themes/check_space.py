"""공간 검사: 순간이동 도착 지점이 벽·가구 충돌 안에 있지 않은지, 문 앞이 막혀 있지 않은지"""
import json, math, os, re, sys
ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
SRC = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, "data", "themes")
js = open(os.path.join(ROOT, "web", "js", "props.js")).read()
R = {k: float(v) for k, v in re.findall(r"(\w+): ([0-9.]+)", js[js.index("const RADIUS"):js.index("};", js.index("const RADIUS"))])}
bad = 0
for tid in sorted(os.listdir(SRC)):
    t = json.load(open(f"{SRC}/{tid}/theme.json"))
    cols = [(o["id"], o["pos"][0], o["pos"][2], R.get(o["kind"], 0)) for o in t["objects"] if R.get(o["kind"]) and not o.get("deco")]
    cols += [(d["model"], d["pos"][0], d["pos"][2], d.get("radius", 0)) for d in t.get("decor", []) if d.get("radius")]
    def room_of(x, z):
        for r in t["rooms"]:
            if abs(x - r["origin"][0]) < r["size"][0] / 2 - 0.35 and abs(z - r["origin"][1]) < r["size"][1] / 2 - 0.35:
                return r
    def check(label, x, z, margin=0.25):
        global bad
        if not room_of(x, z):
            print(f"  ✗ {tid} {label}: ({x},{z}) 방 밖/벽 근처"); bad += 1; return
        for cid, cx, cz, r in cols:
            if math.hypot(x - cx, z - cz) < r + margin:
                print(f"  ✗ {tid} {label}: ({x},{z}) → {cid} 충돌({math.hypot(x-cx,z-cz):.2f} < {r+margin:.2f})"); bad += 1
    check("spawn", *t["spawn"]["pos"])
    for o in t["objects"]:
        gotos = [o["goto"]] if o.get("goto") else []
        for spec in ("lock", "use", "inspect"):
            for e in o.get(spec, {}).get("on_open", []) + o.get(spec, {}).get("on_use", []) + o.get(spec, {}).get("on_inspect", []):
                if "goto" in e: gotos.append(e["goto"])
        for e in (o.get("boss") or {}).get("on_win", []):
            if "goto" in e: gotos.append(e["goto"])
        for g in gotos:
            check(f"{o['id']}→goto", *g["pos"])
        # 문 앞 0.9m 지점이 비어 있어야 조사/통과 가능
        if o["kind"] in ("door", "grand_door", "cracked_mirror", "bars", "standing_mirror") and o.get("goto") is not None or o["id"].endswith("door"):
            a = math.radians(o.get("rot", 0))
            fx, fz = o["pos"][0] + math.sin(a) * 0.9, o["pos"][2] + math.cos(a) * 0.9
            for cid, cx, cz, r in cols:
                if cid != o["id"] and math.hypot(fx - cx, fz - cz) < r + 0.3:
                    print(f"  ✗ {tid} {o['id']}: 문 앞이 {cid} 에 막힘"); bad += 1
print("SPACE PROBLEMS:", bad)
