"""python3 tools/themes/gen.py data/themes [--strings strings.json] : 테마 생성 (+번역 채우기)

생성 뒤 확인: python3 tools/themes/test_v2.py && python3 tools/themes/check_space.py"""
import json
import sys
sys.path.insert(0, __import__("os").path.dirname(__file__))
from common import dump, fill, strings  # noqa: E402
from theme_tower import tower  # noqa: E402

THEMES = [tower]
for name in ("rose", "candy", "mirror", "midnight"):
    try:
        THEMES.append(getattr(__import__(f"theme_{name}"), name))
    except ImportError:
        pass

PORTRAIT = {"GIRL": "player", "RAVEN": "raven", "PRINCE": "prince", "BELLE": "player", "BEAST": "beast", "MIRROR": "mirror", "GRETEL": "player",
            "HANSEL": "boy", "WITCH": "witch", "ME": "player", "DWARF": "dwarf", "QUEEN": "queen", "ELLA": "player", "GODMOTHER": "godmother", "SISTER": "sister"}
import extras  # noqa: E402
for t in THEMES:
    extras.apply(t)
    for k, sp in t.get("speakers", {}).items():
        sp.setdefault("portrait", PORTRAIT.get(k))
out = sys.argv[1]
allstr, miss = {}, 0
for t in THEMES:
    allstr.update(strings(t))
    m = fill(t)
    miss += len(m)
    dump(out, t)
    print(f"ok {t['id']:9} objects={len(t['objects'])} zones={len(t['rooms'])} missing_translations={len(m)}")
if "--strings" in sys.argv:
    json.dump(allstr, open(sys.argv[sys.argv.index("--strings") + 1], "w"), ensure_ascii=False, indent=0)
print("total missing:", miss)
