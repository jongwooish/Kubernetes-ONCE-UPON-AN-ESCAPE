"""v2 테마 검사: 정답 경로 자동 플레이 + 엔딩 + 데이터 무결성 + 정답 노출"""
import os
import shutil
import sys

ROOT = __import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__), "..", ".."))
SRC = sys.argv[1] if len(sys.argv) > 1 else __import__("os").path.join(ROOT, "data", "themes")
sys.path.insert(0, ROOT)
from server import themes  # noqa: E402
themes.THEMES_DIR = SRC
from server.run import Run  # noqa: E402

bad = []
for tid in sorted(os.listdir(SRC)):
    themes._cache.pop(tid, None)
    t = themes.load(tid)
    ids = {o["id"] for o in t["objects"]}
    rooms = {r["id"] for r in t["rooms"]}
    items = set(t["items"])
    for o in t["objects"]:
        if o["room"] not in rooms: bad.append(f"{tid}/{o['id']}: room {o['room']}")
        hc = o.get("inspect", {}).get("hint_code")
        if hc and hc not in t["hints"]: bad.append(f"{tid}/{o['id']}: hint {hc}")
        if o.get("diary") and o["diary"] not in t["diaries"]: bad.append(f"{tid}/{o['id']}: diary {o['diary']}")
        effs = []
        for spec in ("lock", "use", "pickup", "inspect"):
            s = o.get(spec, {})
            effs += s.get("on_open", []) + s.get("on_use", []) + s.get("on_inspect", [])
        for n in o.get("talk", []):
            effs += n.get("effects", [])
            for c in n.get("choices", []): effs += c.get("effects", [])
        for e in effs:
            for k in ("open", "reveal", "anim", "boss", "remove"):
                if k in e and e[k] not in ids and k != "anim": bad.append(f"{tid}/{o['id']}: target {e[k]}")
            if "give" in e and e["give"] not in items: bad.append(f"{tid}/{o['id']}: item {e['give']}")
            if "scene" in e and e["scene"] not in t.get("scenes", {}): bad.append(f"{tid}/{o['id']}: scene {e['scene']}")
            if "goto" in e and not any(r["origin"][0] - r["size"][0] / 2 < e["goto"]["pos"][0] < r["origin"][0] + r["size"][0] / 2 and
                                       r["origin"][1] - r["size"][1] / 2 < e["goto"]["pos"][1] < r["origin"][1] + r["size"][1] / 2 for r in t["rooms"]):
                bad.append(f"{tid}/{o['id']}: goto outside rooms")
    pub = str(themes.public(tid, "ko"))
    for o in t["objects"]:
        if "lock" in o:
            for a in [o["lock"].get("answer")] + [x["answer"] for x in o["lock"].get("stages", [])]:
                if a and f"'answer': '{a}'" in pub: bad.append(f"{tid}: answer leak {o['id']}")
    for k in ("'hints'", "'solution'", "'reply'", "took_grimoire'"):
        if k in pub and k != "took_grimoire'": bad.append(f"{tid}: leak {k}")
    run = Run(tid, [], "ko")
    for st in t["solution"]:
        a = st[0]
        r = {"inspect": lambda: run.inspect(st[1]), "take": lambda: run.take(st[1]), "unlock": lambda: run.unlock(st[1], st[2]),
             "use": lambda: run.use(st[1], st[2]), "combine": lambda: run.combine(st[1], st[2]), "toggle": lambda: run.toggle(st[1]),
             "talk": lambda: run.talk(st[1]), "choose": lambda: run.choose(st[1], st[2], st[3]),
             "boss": lambda: run.boss_answer("".join(str(run.boss["spec"]["legend"][s]) for s in run.boss["symbols"]))}[a]()
        if not r.get("ok"):
            bad.append(f"{tid}: step {st} failed {r}"); break
    if run.status != "escaped": bad.append(f"{tid}: not escaped ({run.status})")
    if t.get("expect_ending") and run.ending != t["expect_ending"]: bad.append(f"{tid}: ending {run.ending} != {t['expect_ending']}")
    print(f"{tid}: status={run.status} ending={run.ending} diaries={len(run.diaries)}/{len(t['diaries'])}")
print("PROBLEMS:", len(bad)); [print(" -", b) for b in bad]
