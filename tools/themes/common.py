"""테마 v2 작성 도구: 문장은 S(한국어, 영어)로 쓰고, ja/zh-CN/es/fr 은 i18n/<lang>.json 에서 채운다.
키 = 영어 문장의 sha1 앞 10자리. 번역이 없으면 영어로 대체되고 검사기가 누락을 알려 준다."""
import hashlib
import json
import os

L6 = ["ko", "en", "ja", "zh-CN", "es", "fr"]
HERE = os.path.dirname(os.path.abspath(__file__))


def S(ko, en):
    return {"ko": ko, "en": en}


def key(en):
    return hashlib.sha1(en.encode()).hexdigest()[:10]


def line(who, ko, en, fx=None):
    d = {"who": who, "text": S(ko, en)}
    if fx:
        d["fx"] = fx
    return d


def obj(id, kind, room, pos, rot=0, name=None, **kw):
    d = {"id": id, "kind": kind, "room": room, "pos": pos, "rot": rot}
    if name:
        d["name"] = name
    d.update(kw)
    return d


def msg(ko, en):
    return {"msg": S(ko, en)}


def walk(v, fn):
    if isinstance(v, dict):
        if set(v) >= {"ko", "en"} and all(isinstance(v[k], str) for k in ("ko", "en")):
            fn(v)
            return
        for x in v.values():
            walk(x, fn)
    elif isinstance(v, list):
        for x in v:
            walk(x, fn)


def fill(theme):
    """번역 채우기. 반환: 누락된 영어 문장 목록"""
    tables = {}
    for lang in L6[2:]:
        p = os.path.join(HERE, "i18n", f"{lang}.json")
        tables[lang] = json.load(open(p, encoding="utf-8")) if os.path.exists(p) else {}
    missing = []

    def f(d):
        k = key(d["en"])
        for lang in L6[2:]:
            t = tables[lang].get(k)
            if t:
                d[lang] = t
            else:
                d[lang] = d["en"]
                missing.append((lang, k, d["en"]))
    walk(theme, f)
    return missing


def strings(theme):
    out = {}
    walk(theme, lambda d: out.setdefault(key(d["en"]), {"ko": d["ko"], "en": d["en"]}))
    return out


def dump(out, theme):
    path = os.path.join(out, theme["id"], "theme.json")
    os.makedirs(os.path.dirname(path), exist_ok=True)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(theme, f, ensure_ascii=False, indent=1)
