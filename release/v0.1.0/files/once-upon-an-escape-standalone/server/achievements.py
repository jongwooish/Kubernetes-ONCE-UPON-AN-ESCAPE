"""업적·도전과제. 이름·설명은 web/i18n 의 ach_<id> / ach_<id>_d 키를 쓴다.

check(p, ctx) : p = 플레이어 프로필, ctx = 방금 끝난 플레이 정보 (없으면 None)
reward        : coins, title(칭호 id), cosmetic(상점 꾸미기 id)
"""

THEMES = ["tower", "rose", "candy", "mirror", "midnight"]


def _clears(p):
    return len(p.get("clears", {}))


def _all_diaries(p, tid, total):
    return total and len(p.get("diaries", {}).get(tid, [])) >= total


ACHIEVEMENTS = [
    # 진행
    {"id": "first_escape", "icon": "🗝", "check": lambda p, c: _clears(p) >= 1, "reward": {"coins": 100, "title": "novice"}},
    {"id": "three_tales", "icon": "📚", "check": lambda p, c: _clears(p) >= 3, "reward": {"coins": 200}},
    {"id": "all_tales", "icon": "👑", "check": lambda p, c: _clears(p) >= len(THEMES), "reward": {"coins": 500, "title": "taleweaver"}},
    # 실력
    {"id": "no_hint", "icon": "🧠", "check": lambda p, c: bool(c and c["escaped"] and c["hints"] == 0), "reward": {"coins": 150, "title": "sharp_mind"}},
    {"id": "speedrun", "icon": "⚡", "check": lambda p, c: bool(c and c["escaped"] and c["remaining"] >= c["limit"] * 0.5), "reward": {"coins": 150, "title": "swift"}},
    {"id": "grade_s", "icon": "🌟", "check": lambda p, c: bool(c and c["grade"] == "S"), "reward": {"coins": 200, "cosmetic": "hands_gold"}},
    {"id": "pure", "icon": "🕊", "check": lambda p, c: bool(c and c["escaped"] and not c["items"]), "reward": {"coins": 80}},
    {"id": "last_second", "icon": "⏱", "check": lambda p, c: bool(c and c["escaped"] and c["remaining"] <= 60), "reward": {"coins": 120, "title": "daredevil"}},
    # 이야기
    {"id": "first_diary", "icon": "📜", "check": lambda p, c: sum(len(v) for v in p.get("diaries", {}).values()) >= 1, "reward": {"coins": 50}},
    {"id": "archivist", "icon": "📖", "check": lambda p, c: sum(len(v) for v in p.get("diaries", {}).values()) >= 20, "reward": {"coins": 300, "title": "archivist"}},
    {"id": "true_ending", "icon": "💎", "check": lambda p, c: any("true" in v for v in p.get("ending_kinds", {}).values()), "reward": {"coins": 250, "title": "truth_seeker"}},
    {"id": "bad_ending", "icon": "🥀", "check": lambda p, c: any("bad" in v for v in p.get("ending_kinds", {}).values()), "reward": {"coins": 60}},
    {"id": "all_true", "icon": "🏰", "check": lambda p, c: all("true" in p.get("ending_kinds", {}).get(t, []) for t in THEMES), "reward": {"coins": 1000, "title": "legend", "cosmetic": "outfit_royal"}},
    # 행동
    {"id": "alchemist", "icon": "⚗", "check": lambda p, c: p.get("stats", {}).get("combos", 0) >= 10, "reward": {"coins": 100}},
    {"id": "witch_slayer", "icon": "🔮", "check": lambda p, c: p.get("stats", {}).get("boss_wins", 0) >= 1, "reward": {"coins": 300, "title": "witch_slayer"}},
    {"id": "persistent", "icon": "🔁", "check": lambda p, c: p.get("stats", {}).get("fails", 0) >= 3, "reward": {"coins": 100}},
    {"id": "regular", "icon": "☕", "check": lambda p, c: p.get("plays", 0) >= 10, "reward": {"coins": 200, "title": "regular"}},
    {"id": "shopper", "icon": "🛍", "check": lambda p, c: len(p.get("cosmetics", [])) >= 3, "reward": {"coins": 100}},
]

# 테마별 '이야기 전부 모으기'
for _t in THEMES:
    ACHIEVEMENTS.append({"id": f"diaries_{_t}", "icon": "📜", "theme": _t, "reward": {"coins": 150},
                         "check": (lambda tid: lambda p, c: _all_diaries(p, tid, p.get("_diary_total", {}).get(tid, 0)))(_t)})

TITLES = ["novice", "sharp_mind", "swift", "daredevil", "archivist", "truth_seeker", "taleweaver",
          "witch_slayer", "regular", "legend"]


def public():
    return [{"id": a["id"], "icon": a["icon"], "reward": a["reward"], "theme": a.get("theme")} for a in ACHIEVEMENTS]


def evaluate(p, ctx=None):
    """새로 달성한 업적 id 목록. 보상은 바로 지급한다."""
    import time
    got = []
    have = p.setdefault("achievements", {})
    for a in ACHIEVEMENTS:
        if a["id"] in have:
            continue
        try:
            ok = a["check"](p, ctx)
        except Exception:  # noqa: BLE001
            ok = False
        if ok:
            have[a["id"]] = time.strftime("%Y-%m-%d")
            r = a["reward"]
            p["coins"] = p.get("coins", 0) + r.get("coins", 0)
            if r.get("title") and r["title"] not in p.setdefault("titles", []):
                p["titles"].append(r["title"])
            if r.get("cosmetic") and r["cosmetic"] not in p.setdefault("cosmetics", []):
                p["cosmetics"].append(r["cosmetic"])
            got.append(a["id"])
    return got
