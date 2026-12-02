"""플레이어 프로필(닉네임별): 황금 열쇠, 상점, 꾸미기, 해금, 기록, 업적, 일기, 엔딩, 랭킹."""
import json
import os
import re
import threading
import time

from . import achievements, themes
from .themes import tr

SAVE_DIR = os.environ.get("ESCAPE_SAVE_DIR", os.path.join(themes.ROOT, ".save"))
PLAYERS = os.path.join(SAVE_DIR, "players")
_lock = threading.RLock()
NAME_RE = re.compile(r"^[\w가-힣ぁ-んァ-ヶ一-龥À-ÿ .\-]{2,16}$")

SHOP = [
    {"id": "hint_ticket", "kind": "consumable", "price": 80, "icon": "📞"},
    {"id": "hourglass", "kind": "consumable", "price": 120, "icon": "⏳"},
    {"id": "magnifier", "kind": "perk", "price": 300, "icon": "🔍"},
    {"id": "uv", "kind": "perk", "price": 400, "icon": "🔦"},
    {"id": "map", "kind": "perk", "price": 250, "icon": "🗺"},
    # 랜턴 (1인칭 왼손)
    {"id": "lantern_gold", "kind": "cosmetic", "slot": "lantern", "price": 150, "icon": "🏮"},
    {"id": "lantern_rose", "kind": "cosmetic", "slot": "lantern", "price": 150, "icon": "🌹"},
    {"id": "lantern_mint", "kind": "cosmetic", "slot": "lantern", "price": 150, "icon": "🍃"},
    {"id": "lantern_moon", "kind": "cosmetic", "slot": "lantern", "price": 300, "icon": "🌙"},
    # 장갑 (1인칭 손)
    {"id": "hands_leather", "kind": "cosmetic", "slot": "hands", "price": 120, "icon": "🧤"},
    {"id": "hands_lace", "kind": "cosmetic", "slot": "hands", "price": 160, "icon": "🤍"},
    {"id": "hands_knight", "kind": "cosmetic", "slot": "hands", "price": 260, "icon": "🛡"},
    {"id": "hands_gold", "kind": "cosmetic", "slot": "hands", "price": 0, "icon": "✨", "reward_only": True},
    # 의상 (캐릭터 3D / 프로필 카드 / 결과 사진)
    {"id": "outfit_cloak", "kind": "cosmetic", "slot": "outfit", "price": 200, "icon": "🧥"},
    {"id": "outfit_apron", "kind": "cosmetic", "slot": "outfit", "price": 150, "icon": "👗"},
    {"id": "outfit_knight", "kind": "cosmetic", "slot": "outfit", "price": 350, "icon": "⚔"},
    {"id": "outfit_witch", "kind": "cosmetic", "slot": "outfit", "price": 350, "icon": "🧙"},
    {"id": "outfit_royal", "kind": "cosmetic", "slot": "outfit", "price": 0, "icon": "👑", "reward_only": True},
]
SLOTS = {"lantern", "hands", "outfit"}
DEFAULT_LOOK = {"skin": 1, "hair": 0, "hair_color": "#4a2f1d", "eyes": "#3b6ea5", "outfit": "outfit_traveler",
                "outfit_color": "#6b4a2b", "hands": None, "lantern": None}


def pid_of(name):
    return re.sub(r"[^\w가-힣ぁ-んァ-ヶ一-龥À-ÿ-]", "_", name.strip()).lower()[:24]


def default_profile(name):
    return {"name": name, "coins": 200, "perks": [], "consumables": {"hint_ticket": 1, "hourglass": 0},
            "tickets": [], "cosmetics": [], "look": dict(DEFAULT_LOOK), "title": None, "titles": [],
            "clears": {}, "records": {}, "plays": 0, "achievements": {}, "diaries": {}, "endings": {},
            "ending_kinds": {}, "stats": {"combos": 0, "boss_wins": 0, "fails": 0, "hints": 0, "escapes": 0},
            "tutorial_done": False, "created": time.strftime("%Y-%m-%d %H:%M")}


def _path(pid):
    return os.path.join(PLAYERS, pid + ".json")


def load(pid):
    path = _path(pid)
    if not os.path.exists(path):
        return None
    with open(path, encoding="utf-8") as f:
        p = json.load(f)
    base = default_profile(p.get("name", pid))
    base.update(p)
    base["look"] = {**DEFAULT_LOOK, **(p.get("look") or {})}
    base["stats"] = {**default_profile("")["stats"], **(p.get("stats") or {})}
    base["_diary_total"] = {tid: len(themes.load(tid).get("diaries", {})) for tid in themes.all_ids()}
    return base


def save(pid, p):
    os.makedirs(PLAYERS, exist_ok=True)
    p = {k: v for k, v in p.items() if not k.startswith("_")}
    tmp = _path(pid) + ".tmp"
    with open(tmp, "w", encoding="utf-8") as f:
        json.dump(p, f, ensure_ascii=False, indent=1)
    os.replace(tmp, _path(pid))


def login(name):
    name = (name or "").strip()
    if not NAME_RE.match(name):
        return {"ok": False, "reason": "bad_name"}
    pid = pid_of(name)
    with _lock:
        p = load(pid)
        new = p is None
        if new:
            p = default_profile(name)
            save(pid, p)
            p = load(pid)
    return {"ok": True, "pid": pid, "new": new, "profile": public_profile(p)}


def public_profile(p):
    return {k: v for k, v in p.items() if not k.startswith("_")}


def unlocked(p, theme_id):
    t = themes.load(theme_id)
    need = (t.get("unlock") or {}).get("clears", 0)
    return need <= len(p["clears"]) or theme_id in p["tickets"]


def lobby(pid, lang):
    p = load(pid)
    if not p:
        return {"ok": False, "reason": "no_player"}
    cards = []
    for tid in themes.all_ids():
        c = themes.card(tid, lang)
        c["unlocked"] = unlocked(p, tid)
        c["clears"] = p["clears"].get(tid, 0)
        recs = p["records"].get(tid, [])
        c["best"] = recs[0] if recs else None
        c["found_diaries"] = len(p["diaries"].get(tid, []))
        c["seen_endings"] = p["endings"].get(tid, [])
        cards.append(c)
    return {"ok": True, "profile": public_profile(p), "themes": cards, "shop": SHOP,
            "achievements": achievements.public(), "titles": achievements.TITLES}


def _mut(pid, fn):
    with _lock:
        p = load(pid)
        if not p:
            return {"ok": False, "reason": "no_player"}
        r = fn(p)
        if r.get("ok"):
            r["new_achievements"] = achievements.evaluate(p)
            save(pid, p)
            r["profile"] = public_profile(p)
        return r


def buy(pid, item_id):
    def fn(p):
        if item_id.startswith("ticket_"):
            tid = item_id[len("ticket_"):]
            price = themes.load(tid).get("ticket_price", 500)
            if unlocked(p, tid):
                return {"ok": False, "reason": "owned"}
            kind = "ticket"
        else:
            item = next((s for s in SHOP if s["id"] == item_id), None)
            if not item or item.get("reward_only"):
                return {"ok": False, "reason": "unknown"}
            price, kind = item["price"], item["kind"]
            if kind == "perk" and item_id in p["perks"] or kind == "cosmetic" and item_id in p["cosmetics"]:
                return {"ok": False, "reason": "owned"}
        if p["coins"] < price:
            return {"ok": False, "reason": "no_coins"}
        p["coins"] -= price
        if kind == "ticket":
            p["tickets"].append(tid)
        elif kind == "perk":
            p["perks"].append(item_id)
        elif kind == "cosmetic":
            p["cosmetics"].append(item_id)
            p["look"][item["slot"]] = item_id
        else:
            p["consumables"][item_id] = p["consumables"].get(item_id, 0) + 1
        return {"ok": True}
    return _mut(pid, fn)


def set_look(pid, look):
    """외형 저장. 의상·장갑·랜턴은 가진 것만 장착."""
    def fn(p):
        cur = p["look"]
        for k in ("skin", "hair"):
            if k in look:
                cur[k] = max(0, min(5, int(look[k])))
        for k in ("hair_color", "eyes", "outfit_color"):
            if k in look and re.match(r"^#[0-9a-fA-F]{6}$", str(look[k])):
                cur[k] = look[k]
        for slot in SLOTS:
            if slot in look:
                v = look[slot]
                if v in (None, "", "outfit_traveler") or v in p["cosmetics"]:
                    cur[slot] = v or (DEFAULT_LOOK[slot])
        if "title" in look and (look["title"] is None or look["title"] in p["titles"]):
            p["title"] = look["title"]
        return {"ok": True}
    return _mut(pid, fn)


def tutorial_done(pid):
    def fn(p):
        p["tutorial_done"] = True
        return {"ok": True}
    return _mut(pid, fn)


def take_consumable(pid, kind):
    with _lock:
        p = load(pid)
        if not p or p["consumables"].get(kind, 0) <= 0:
            return False
        p["consumables"][kind] -= 1
        save(pid, p)
        return True


def reset(pid):
    with _lock:
        p = load(pid)
        name = p["name"] if p else pid
        save(pid, default_profile(name))
        return public_profile(load(pid))


def grade(escaped, remaining, limit, hints):
    if not escaped:
        return "F"
    frac = remaining / max(1, limit)
    if hints == 0 and frac >= 0.4:
        return "S"
    if hints <= 1 and frac >= 0.25:
        return "A"
    if frac >= 0.1:
        return "B"
    return "C"


def finish(pid, theme_id, st, lang="en"):
    """플레이 결과 기록, 보상, 엔딩, 업적"""
    t = themes.load(theme_id)
    escaped = st["status"] == "escaped"
    limit, remaining = st["limit"], st["remaining"]
    elapsed = limit - remaining
    ending = None
    if escaped:
        en = next((e for e in t.get("endings", []) if e["id"] == st.get("ending")), None) \
            or (t.get("endings") or [None])[-1]
        if en:
            ending = {"id": en["id"], "kind": en.get("kind", "normal"), "title": tr(en.get("title"), lang),
                      "lines": tr(en.get("lines", []), lang)}
    with _lock:
        p = load(pid)
        p["plays"] += 1
        before = {tid for tid in themes.all_ids() if unlocked(p, tid)}
        first = escaped and theme_id not in p["clears"]
        badges = []
        st_ = p["stats"]
        st_["hints"] += st["hints_used"]
        st_["combos"] += st.get("events", []).count("combo")
        st_["boss_wins"] += st.get("events", []).count("boss_win")
        # 일기는 탈출하지 못해도 모은 것은 남는다
        got = p["diaries"].setdefault(theme_id, [])
        for d in st.get("diaries", []):
            if d not in got:
                got.append(d)
        new_ending = False
        if escaped:
            st_["escapes"] += 1
            coins = t["difficulty"] * 60 + (remaining // 60) * 4
            if st["hints_used"] == 0:
                coins += 80; badges.append("no_hint")
            if not st["items_used"]:
                badges.append("no_item")
            if first:
                coins += 150; badges.append("first_clear")
            if remaining >= limit * 0.5:
                badges.append("speedrun")
            if ending:
                seen = p["endings"].setdefault(theme_id, [])
                if ending["id"] not in seen:
                    seen.append(ending["id"]); new_ending = True; coins += 100
                kinds = p["ending_kinds"].setdefault(theme_id, [])
                if ending["kind"] not in kinds:
                    kinds.append(ending["kind"])
                if ending["kind"] == "true":
                    badges.append("true_ending")
            p["clears"][theme_id] = p["clears"].get(theme_id, 0) + 1
            rec = {"time": elapsed, "hints": st["hints_used"], "items": len(st["items_used"]),
                   "grade": grade(True, remaining, limit, st["hints_used"]), "date": time.strftime("%Y-%m-%d"),
                   "ending": ending["kind"] if ending else None}
            recs = sorted(p["records"].get(theme_id, []) + [rec], key=lambda r: (r["items"] > 0, r["time"]))
            p["records"][theme_id] = recs[:5]
        else:
            st_["fails"] += 1
            coins = 20
        p["coins"] += coins
        ctx = {"escaped": escaped, "hints": st["hints_used"], "remaining": remaining, "limit": limit,
               "items": st["items_used"], "grade": grade(escaped, remaining, limit, st["hints_used"]), "theme": theme_id}
        new_ach = achievements.evaluate(p, ctx)
        newly = [tid for tid in themes.all_ids() if unlocked(p, tid) and tid not in before]
        save(pid, p)
    return {"escaped": escaped, "elapsed": elapsed, "remaining": remaining, "limit": limit,
            "hints": st["hints_used"], "items": st["items_used"], "grade": ctx["grade"], "coins": coins,
            "badges": badges, "first": first, "newly_unlocked": newly, "ending": ending, "new_ending": new_ending,
            "diaries": len(got), "diary_total": len(t.get("diaries", {})), "new_achievements": new_ach,
            "profile": public_profile(p)}


def leaderboard(lang):
    """플레이어 간 랭킹: 테마별 최고 기록 + 종합(클리어 수, 업적 수)"""
    rows = []
    if os.path.isdir(PLAYERS):
        for f in os.listdir(PLAYERS):
            if f.endswith(".json"):
                p = load(f[:-5])
                if p:
                    rows.append(p)
    themes_rank = {}
    for tid in themes.all_ids():
        best = []
        for p in rows:
            recs = p["records"].get(tid, [])
            if recs:
                best.append({"name": p["name"], "title": p.get("title"), **recs[0]})
        themes_rank[tid] = sorted(best, key=lambda r: (r["items"] > 0, r["time"]))[:10]
    overall = sorted(({"name": p["name"], "title": p.get("title"), "clears": len(p["clears"]),
                       "achievements": len(p["achievements"]), "endings": sum(len(v) for v in p["endings"].values()),
                       "look": p["look"]} for p in rows),
                     key=lambda r: (-r["clears"], -r["endings"], -r["achievements"]))[:20]
    return {"ok": True, "themes": themes_rank, "overall": overall,
            "titles": {tid: tr(themes.load(tid)["title"], lang) for tid in themes.all_ids()}}
