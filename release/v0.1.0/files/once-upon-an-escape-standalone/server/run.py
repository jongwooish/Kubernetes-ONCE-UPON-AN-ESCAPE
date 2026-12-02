"""한 번의 플레이(방 하나)를 관리한다. 방 Pod 안에서도, 로비 서버 안에서도 같은 코드로 돈다."""
import random
import time

from . import themes
from .themes import tr

DIRS = {"U": "U", "D": "D", "L": "L", "R": "R", "↑": "U", "↓": "D", "←": "L", "→": "R"}


def norm(code, kind):
    code = str(code).strip().upper().replace(" ", "")
    if kind == "direction":
        return "".join(DIRS.get(c, c) for c in code)
    return code


class Run:
    def __init__(self, theme_id, perks=None, lang="ko"):
        self.t = themes.load(theme_id)
        self.theme_id = theme_id
        self.lang = lang
        self.started = time.time()
        self.limit = self.t["minutes"] * 60
        self.status = "playing"
        self.inventory = []
        self.opened, self.revealed, self.taken, self.flags, self.inspected = set(), set(), set(), set(), set()
        self.animated = set()          # 연출만 (예: 제단 덮개가 열리는 모습)
        self.toggles = {o["id"]: 0 for o in self.t["objects"] if "toggle" in o}
        self.solved_groups = set()
        self.hint_levels = {}
        self.hints_used = 0
        self.hint_quota = 3
        self.items_used = []
        self.perks = set(perks or [])          # 상점 영구 장비: uv, magnifier, map
        self.wrong = 0
        self.boss = None
        self.finished_at = None
        self.objs = {o["id"]: o for o in self.t["objects"]}
        self.diaries = []              # 찾은 일기·편지 (순서대로)
        self.talked = set()            # once 대화 노드
        self.choices = {}              # 대화 선택 {node: choice}
        self.ending = None             # 탈출 순간 결정되는 엔딩 id
        self.events = []               # 업적 판정용 기록 (boss_win, combo, ...)
        self.stage = {}                # 여러 단계 장치의 현재 단계
        self.players = {}              # 협동: pid -> {name, look, x, z, yaw, t}
        self.rev = 0                   # 상태가 바뀔 때마다 +1 (협동 동기화용)

    # ----- 공통 ---------------------------------------------------------------
    def remaining(self):
        end = self.finished_at or time.time()
        return max(0, int(self.limit - (end - self.started)))

    def _tick(self):
        if self.status == "playing" and self.remaining() <= 0:
            self.status = "failed"
            self.finished_at = time.time()

    def visible(self, oid):
        o = self.objs.get(oid)
        return bool(o) and (not o.get("hidden") or oid in self.revealed) and oid not in self.taken

    def state(self):
        self._tick()
        return {
            "theme": self.theme_id, "status": self.status, "remaining": self.remaining(), "limit": self.limit,
            "inventory": self.inventory, "opened": sorted(self.opened), "revealed": sorted(self.revealed),
            "taken": sorted(self.taken), "flags": sorted(self.flags), "animated": sorted(self.animated), "toggles": self.toggles,
            "hints_used": self.hints_used, "hint_quota": self.hint_quota, "items_used": self.items_used,
            "perks": sorted(self.perks), "boss": self._boss_public(),
            "diaries": list(self.diaries), "choices": dict(self.choices), "ending": self.ending,
            "events": list(self.events), "diary_total": len(self.t.get("diaries", {})), "rev": self.rev,
        }

    def _apply(self, effects):
        out = []
        for e in effects or []:
            if "open" in e:
                self.opened.add(e["open"]); out.append(e)
            if "anim" in e:
                self.animated.add(e["anim"]); out.append(e)
            if "reveal" in e:
                self.revealed.add(e["reveal"]); out.append(e)
            if "give" in e and e["give"] not in self.inventory:
                self.inventory.append(e["give"]); out.append(e)
            if "flag" in e:
                self.flags.add(e["flag"]); out.append(e)
            if "unflag" in e:                  # 되돌리기 (만회 선택)
                self.flags.discard(e["unflag"]); out.append(e)
            if "remove" in e:
                self.taken.add(e["remove"]); out.append(e)
            if "msg" in e:
                out.append({"msg": tr(e["msg"], self.lang)})
            if "boss" in e:
                self._boss_start(e["boss"]); out.append({"boss": e["boss"]})
            if "goto" in e:
                out.append({"goto": e["goto"]})
            if "scene" in e:
                sc = self.t.get("scenes", {}).get(e["scene"], {})
                out.append({"scene": e["scene"], "title": tr(sc.get("title", ""), self.lang),
                            "lines": tr(sc.get("lines", []), self.lang)})
            if "event" in e:
                self.events.append(e["event"])
            if "fx" in e:                      # 돌발 연출 (조명·소리·흔들림) — 화면만 바뀐다
                out.append({"fx": e["fx"]})
            if e.get("escape"):
                self.status = "escaped"; self.finished_at = time.time()
                self.ending = self._pick_ending()
                out.append({"escape": True, "ending": self.ending})
        return out

    def _guard(self, oid=None):
        self._tick()
        if self.status != "playing":
            return {"ok": False, "reason": self.status}
        if oid is not None and not self.visible(oid):
            return {"ok": False, "reason": "not_here"}
        return None

    def _needs_ok(self, spec):
        return all(self._has(f) for f in spec.get("needs", []))

    def _has(self, f):
        if f.startswith("!"):
            return not self._has(f[1:])
        return f in self.flags or f in self.opened or f in self.diaries or f in self.inventory \
            or f"choice:{f}" in {f"choice:{k}={v}" for k, v in self.choices.items()}

    def _pick_ending(self):
        """테마 endings 중 조건을 만족하는 첫 번째. 마지막은 기본 엔딩."""
        for en in self.t.get("endings", []):
            if all(self._has(f) for f in en.get("needs", [])) and len(self.diaries) >= en.get("min_diaries", 0):
                return en["id"]
        return None

    # ----- 행동 ---------------------------------------------------------------
    def inspect(self, oid):
        g = self._guard(oid)
        if g:
            return g
        o = self.objs[oid]
        ins = o.get("inspect", {})
        res = {"ok": True, "name": tr(o.get("name"), self.lang), "text": tr(ins.get("text", ""), self.lang)}
        if oid in self.opened and ins.get("open_text"):
            res["text"] = tr(ins["open_text"], self.lang)
        if ins.get("uv_text") and ("uv" in self.perks or "uv_lamp" in self.inventory):
            res["uv_text"] = tr(ins["uv_text"], self.lang)
        if ins.get("hint_code"):
            res["hint_code"] = ins["hint_code"]
        if "lock" in o and oid not in self.opened:
            lk, i, n = self._lock_now(oid)
            res["lock"] = {k: lk.get(k) for k in ("type", "length")}
            if n > 1:
                res["lock"].update({"stage": i, "stages": n})
        if "pickup" in o:
            res["can_take"] = True
        if "use" in o and oid not in self.opened:
            res["usable"] = True
        if "toggle" in o:
            res["toggle"] = True
        if o.get("diary"):
            did = o["diary"]
            d = self.t.get("diaries", {}).get(did, {})
            res["diary"] = {"id": did, "title": tr(d.get("title", ""), self.lang), "text": tr(d.get("text", ""), self.lang),
                            "new": did not in self.diaries}
            if did not in self.diaries:
                self.diaries.append(did)
        if o.get("talk") and self._talk_node(oid):
            res["talk"] = True
        if oid not in self.inspected:
            self.inspected.add(oid)
            res["effects"] = self._apply(ins.get("on_inspect"))
        return res

    def take(self, oid):
        g = self._guard(oid)
        if g:
            return g
        o = self.objs[oid]
        p = o.get("pickup")
        if not p or not self._needs_ok(p):
            return {"ok": False, "reason": "cant_take"}
        self.taken.add(oid)
        if p["item"] not in self.inventory:
            self.inventory.append(p["item"])
        return {"ok": True, "item": p["item"], "effects": self._apply(p.get("on_take"))}

    def use(self, item, oid):
        g = self._guard(oid)
        if g:
            return g
        if item not in self.inventory:
            return {"ok": False, "reason": "no_item"}
        o = self.objs[oid]
        u = o.get("use")
        if not u or u["item"] != item or oid in self.opened and not u.get("repeat"):
            return {"ok": False, "reason": "nothing"}
        if not self._needs_ok(u):
            return {"ok": False, "reason": "not_yet", "msg": tr(u.get("not_yet_msg", ""), self.lang)}
        if u.get("consume", True):
            self.inventory.remove(item)
        self.opened.add(oid)
        return {"ok": True, "effects": [{"open": oid}] + self._apply(u.get("on_use"))}

    def _lock_now(self, oid):
        """여러 단계 장치(stages)라면 지금 풀어야 할 단계의 자물쇠"""
        lk = self.objs[oid].get("lock") or {}
        st = lk.get("stages")
        if not st:
            return lk, 0, 1
        i = self.stage.get(oid, 0)
        return st[min(i, len(st) - 1)], i, len(st)

    def unlock(self, oid, code, assist=False):
        g = self._guard(oid)
        if g:
            return g
        o = self.objs[oid]
        if not o.get("lock") or oid in self.opened:
            return {"ok": False, "reason": "no_lock"}
        lk, i, n = self._lock_now(oid)
        if not self._needs_ok(o["lock"]):
            return {"ok": False, "reason": "not_yet", "msg": tr(o["lock"].get("not_yet_msg", ""), self.lang)}
        got, want = norm(code, lk["type"]), norm(lk["answer"], lk["type"])
        if got != want:
            self.wrong += 1
            res = {"ok": False, "reason": "wrong"}
            if assist:   # 보조 모드: 자리가 맞은 개수만 알려 준다 (어느 자리인지는 비밀)
                res["correct"] = sum(1 for a, b in zip(got, want) if a == b)
            return res
        if i + 1 < n:    # 다음 단계로
            self.stage[oid] = i + 1
            self.animated.add(f"{oid}#{i + 1}")
            nxt = o["lock"]["stages"][i + 1]
            return {"ok": True, "stage": i + 1, "stages": n, "next": {k: nxt.get(k) for k in ("type", "length")},
                    "effects": self._apply(lk.get("on_stage"))}
        self.opened.add(oid)
        return {"ok": True, "effects": [{"open": oid}] + self._apply(o["lock"].get("on_open"))}

    def combine(self, a, b):
        g = self._guard()
        if g:
            return g
        if a not in self.inventory or b not in self.inventory or a == b:
            return {"ok": False, "reason": "no_item"}
        for c in self.t.get("combos", []):
            if {a, b} == {c["a"], c["b"]}:
                self.inventory.remove(a); self.inventory.remove(b)
                self.inventory.append(c["result"])
                self.events.append("combo")
                return {"ok": True, "item": c["result"]}
        return {"ok": False, "reason": "no_combo"}

    def toggle(self, oid):
        g = self._guard(oid)
        if g:
            return g
        o = self.objs[oid]
        if "toggle" not in o:
            return {"ok": False, "reason": "nothing"}
        self.toggles[oid] = (self.toggles[oid] + 1) % o["toggle"]["states"]
        effects = []
        for grp in self.t.get("toggle_groups", []):
            if grp["id"] in self.solved_groups:
                continue
            if all(self.toggles[x] == s for x, s in zip(grp["objects"], grp["solution"])):
                self.solved_groups.add(grp["id"])
                effects += self._apply(grp.get("on_solve"))
        return {"ok": True, "state": self.toggles[oid], "effects": effects}

    def hint(self, code):
        g = self._guard()
        if g:
            return g
        code = str(code).strip().upper()
        hs = self.t.get("hints", {}).get(code)
        if not hs:
            return {"ok": False, "reason": "bad_code"}
        lvl = self.hint_levels.get(code, 0)
        if lvl >= len(hs):
            return {"ok": True, "level": lvl, "total": len(hs), "text": tr(hs[-1], self.lang), "repeat": True}
        if self.hints_used >= self.hint_quota:
            return {"ok": False, "reason": "no_quota"}
        self.hint_levels[code] = lvl + 1
        self.hints_used += 1
        return {"ok": True, "level": lvl + 1, "total": len(hs), "text": tr(hs[lvl], self.lang)}

    def use_consumable(self, kind):
        """상점 소모품: hourglass(+5분), hint_ticket(+1 힌트)"""
        g = self._guard()
        if g:
            return g
        if kind == "hourglass":
            self.limit += 300
        elif kind == "hint_ticket":
            self.hint_quota += 1
        else:
            return {"ok": False, "reason": "unknown"}
        self.items_used.append(kind)
        return {"ok": True}

    # ----- 보스 ---------------------------------------------------------------
    def _boss_start(self, oid):
        b = self.objs[oid]["boss"]
        self.boss = {"obj": oid, "phase": 0, "phases": b["phases"], "spec": b}
        self._boss_new_round()

    def _boss_new_round(self):
        spec = self.boss["spec"]
        syms = list(spec["legend"].keys())
        self.boss["symbols"] = [random.choice(syms) for _ in range(spec.get("length", 3))]
        self.boss["deadline"] = time.time() + spec["phase_seconds"]

    def _boss_public(self):
        if not self.boss:
            return None
        return {"phase": self.boss["phase"], "phases": self.boss["phases"], "symbols": self.boss["symbols"],
                "seconds_left": max(0, int(self.boss["deadline"] - time.time())), "done": self.boss.get("done", False)}

    def boss_answer(self, code):
        g = self._guard()
        if g:
            return g
        if not self.boss or self.boss.get("done"):
            return {"ok": False, "reason": "no_boss"}
        spec = self.boss["spec"]
        if time.time() > self.boss["deadline"]:
            self.limit -= spec.get("penalty", 180)
            self._boss_new_round()
            return {"ok": False, "reason": "timeout", "boss": self._boss_public()}
        want = "".join(str(spec["legend"][s]) for s in self.boss["symbols"])
        if norm(code, "digits") != want:
            self.limit -= spec.get("wrong_penalty", 30)
            return {"ok": False, "reason": "wrong", "boss": self._boss_public()}
        self.boss["phase"] += 1
        if self.boss["phase"] >= self.boss["phases"]:
            self.boss["done"] = True
            self.events.append("boss_win")
            return {"ok": True, "done": True, "effects": self._apply(spec.get("on_win")), "boss": self._boss_public()}
        self._boss_new_round()
        return {"ok": True, "boss": self._boss_public()}

    def boss_timeout(self):
        """클라이언트가 페이즈 시간 초과를 알릴 때"""
        if self.boss and not self.boss.get("done") and time.time() > self.boss["deadline"]:
            self.limit -= self.boss["spec"].get("penalty", 180)
            self._boss_new_round()
        return {"ok": True, "boss": self._boss_public()}

    # ----- 대화 ---------------------------------------------------------------
    def _talk_node(self, oid):
        for n in reversed(self.objs[oid].get("talk") or []):      # 조건을 만족하는 가장 '진행된' 대화
            if all(self._has(f) for f in n.get("needs", [])) and not (n.get("once") and n["id"] in self.talked):
                return n
        return None

    def talk(self, oid):
        g = self._guard(oid)
        if g:
            return g
        node = self._talk_node(oid)
        if not node:
            return {"ok": False, "reason": "nothing"}
        self.talked.add(node["id"])
        res = {"ok": True, "node": node["id"], "who": node.get("who", "NPC"),
               "lines": tr(node.get("lines", []), self.lang), "effects": self._apply(node.get("effects"))}
        if node.get("choices") and node["id"] not in self.choices:
            # final = 고르면 되돌릴 수 없는 선택 (효과가 있는 선택). 효과 없는 선택(나중에·질문)은 다시 고를 수 있다
            res["choices"] = [{"id": c["id"], "label": tr(c["label"], self.lang), "final": bool(c.get("effects"))} for c in node["choices"]]
        return res

    def choose(self, oid, node_id, choice_id):
        g = self._guard(oid)
        if g:
            return g
        node = next((n for n in self.objs[oid].get("talk") or [] if n["id"] == node_id), None)
        ch = next((c for c in (node or {}).get("choices", []) if c["id"] == choice_id), None)
        if not ch or node_id in self.choices:
            return {"ok": False, "reason": "nothing"}
        if ch.get("effects"):              # 결정적인 선택만 확정. '나중에' 같은 선택은 다시 말을 걸면 또 고를 수 있다
            self.choices[node_id] = choice_id
        return {"ok": True, "lines": tr(ch.get("reply", []), self.lang), "effects": self._apply(ch.get("effects"))}

    # ----- 협동: 서로의 위치 ------------------------------------------------------
    def pos(self, b):
        pid = str(b.get("pid", ""))[:40]
        if pid:
            self.players[pid] = {"name": str(b.get("name", ""))[:16], "look": b.get("look") or {},
                                 "x": float(b.get("x", 0)), "z": float(b.get("z", 0)), "yaw": float(b.get("yaw", 0)), "t": time.time()}
        now = time.time()
        live = {k: {kk: vv for kk, vv in v.items() if kk != "t"} for k, v in self.players.items() if now - v["t"] < 6 and k != pid}
        self._tick()
        return {"ok": True, "players": live, "rev": self.rev, "status": self.status, "remaining": self.remaining()}

    def abandon(self):
        if self.status == "playing":
            self.status = "abandoned"
            self.finished_at = time.time()
        return {"ok": True}

    # ----- 요청 처리 (HTTP 경로와 1:1) -----------------------------------------
    def dispatch(self, action, body):
        self.lang = body.get("lang", self.lang)
        a = {
            "state": lambda: self.state(),
            "inspect": lambda: self.inspect(body["obj"]),
            "take": lambda: self.take(body["obj"]),
            "use": lambda: self.use(body["item"], body["obj"]),
            "unlock": lambda: self.unlock(body["obj"], body["code"], bool(body.get("assist"))),
            "combine": lambda: self.combine(body["a"], body["b"]),
            "toggle": lambda: self.toggle(body["obj"]),
            "hint": lambda: self.hint(body["code"]),
            "consumable": lambda: self.use_consumable(body["kind"]),
            "boss": lambda: self.boss_answer(body["code"]),
            "boss_timeout": lambda: self.boss_timeout(),
            "abandon": lambda: self.abandon(),
            "talk": lambda: self.talk(body["obj"]),
            "pos": lambda: self.pos(body),
            "choose": lambda: self.choose(body["obj"], body["node"], body["choice"]),
        }.get(action)
        if not a:
            return {"ok": False, "reason": "unknown_action"}
        res = a()
        if action == "pos":
            return res
        if isinstance(res, dict) and action != "state":
            if res.get("ok"):
                self.rev += 1
            res["state"] = self.state()
        return res
