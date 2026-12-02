"""테마 데이터 읽기와 언어 처리. 정답·힌트 본문은 클라이언트에 보내지 않는다."""
import copy
import json
import os

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
THEMES_DIR = os.path.join(ROOT, "data", "themes")
LANGS = ["en", "ko", "ja", "zh-CN", "es", "fr"]
_cache = {}


def tr(v, lang):
    if isinstance(v, dict) and any(k in v for k in LANGS):
        return v.get(lang) or v.get("en") or v.get("ko") or ""
    if isinstance(v, list):
        return [tr(x, lang) for x in v]
    if isinstance(v, dict):
        return {k: tr(x, lang) for k, x in v.items()}
    return v


# 사용자 테마: ConfigMap 을 이 폴더에 마운트하면 <id>.json 파일마다 테마 하나가 추가된다
EXTRA_DIR = os.environ.get("ESCAPE_EXTRA_THEMES", "/extra-themes")


def extra_path(theme_id):
    p = os.path.join(EXTRA_DIR, f"{theme_id}.json")
    return p if os.path.isfile(p) else None


def load(theme_id):
    if theme_id not in _cache:
        inline = os.environ.get("ESCAPE_THEME_INLINE")          # 방 Pod: 로비가 사용자 테마를 통째로 넘겨준다
        if inline and os.environ.get("ESCAPE_THEME") == theme_id:
            _cache[theme_id] = json.loads(inline)
        else:
            base = os.path.join(THEMES_DIR, theme_id, "theme.json")
            path = base if os.path.isfile(base) else extra_path(theme_id)
            if not path or "/" in theme_id or ".." in theme_id:
                raise FileNotFoundError(theme_id)
            with open(path, encoding="utf-8") as f:
                _cache[theme_id] = json.load(f)
    return _cache[theme_id]


def all_ids():
    ids = [d for d in os.listdir(THEMES_DIR) if os.path.isfile(os.path.join(THEMES_DIR, d, "theme.json"))]
    if os.path.isdir(EXTRA_DIR):
        for f in os.listdir(EXTRA_DIR):
            if f.endswith(".json") and f[:-5] not in ids:
                try:
                    load(f[:-5]); ids.append(f[:-5])
                except Exception:  # noqa: BLE001 — 잘못된 사용자 테마는 건너뜀
                    pass
    return sorted(ids, key=lambda i: load(i).get("order", 99))


def card(theme_id, lang):
    t = load(theme_id)
    return {k: tr(t.get(k), lang) for k in
            ("id", "order", "title", "tagline", "story", "difficulty", "fear", "activity",
             "minutes", "unlock", "ticket_price", "poster", "genre", "zones")} | {
        "diary_total": len(t.get("diaries", {})),
        "endings": [{"id": e["id"], "title": tr(e.get("title"), lang), "kind": e.get("kind", "normal")} for e in t.get("endings", [])]}


SECRET_KEYS = {"answer"}


def public(theme_id, lang):
    """3D 와 UI 에 필요한 정보만. 자물쇠 정답·힌트 본문·조합식은 뺀다."""
    t = copy.deepcopy(load(theme_id))
    for o in t["objects"]:
        if "lock" in o:
            for k in SECRET_KEYS:
                o["lock"].pop(k, None)
            o["lock"].pop("on_open", None)
            for stg in o["lock"].get("stages", []):
                stg.pop("answer", None); stg.pop("on_stage", None)
        for k in ("use", "inspect"):
            if k in o:
                o[k].pop("on_use", None)
        if "boss" in o:
            o["boss"] = {k: v for k, v in o["boss"].items() if k in ("phases", "phase_seconds", "legend")}
    for o in t["objects"]:
        for n in o.get("talk") or []:                 # 대화 효과·선택 결과는 서버만
            n.pop("effects", None)
            for c in n.get("choices", []):
                c.pop("effects", None); c.pop("reply", None)
    t["diaries"] = {k: {"title": v.get("title")} for k, v in t.get("diaries", {}).items()}
    t["endings"] = [{"id": e["id"], "title": e.get("title"), "kind": e.get("kind", "normal")} for e in t.get("endings", [])]
    t.pop("scenes", None)
    t.pop("hints", None)
    t.pop("solution", None)
    t.pop("combos", None)
    t.pop("toggle_groups_solution", None)
    for g in t.get("toggle_groups", []):
        g.pop("solution", None)
        g.pop("on_solve", None)
    return tr(t, lang)
