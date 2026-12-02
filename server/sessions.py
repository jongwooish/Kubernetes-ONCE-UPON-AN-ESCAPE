"""테마 예약 = 쿠버네티스에 그 플레이어 전용 방(Pod)을 띄운다. 실패하면 로비 서버 안에서 직접 돈다."""
import hashlib
import json
import os
import secrets
import subprocess
import threading
import time
import urllib.request

from . import store, themes
from .run import Run

KUBECTL = os.environ.get("ESCAPE_KUBECTL", "kubectl")
USE_PODS = os.environ.get("ESCAPE_SESSION_PODS", "1") == "1"
IMAGE = os.environ.get("ESCAPE_IMAGE", "localhost/escape:0.1.0")
NS = os.environ.get("ESCAPE_ROOM_NS", "escape-rooms")
_lock = threading.Lock()
SESSIONS = {}    # pid -> {"theme", "mode", "pod", "ip", "node", "run"(local), "booked"}
MAX_ROOMS = int(os.environ.get("ESCAPE_MAX_ROOMS", "12"))
NODE_LABEL = os.environ.get("ESCAPE_NODE_LABEL", "escape.io/image")


def kubectl(args, input_text=None, timeout=120):
    try:
        p = subprocess.run([KUBECTL, *args], input=input_text, capture_output=True, text=True, timeout=timeout)
        return p.returncode, p.stdout.strip(), p.stderr.strip()
    except (OSError, subprocess.TimeoutExpired) as e:
        return 1, "", str(e)


def _pod_manifest(name, theme_id, perks, lang, minutes, pid):
    return {
        "apiVersion": "v1", "kind": "Pod",
        "metadata": {"name": name, "namespace": NS,
                     "labels": {"app": "escape-room", "theme": theme_id, "player": hashlib.sha1(pid.encode()).hexdigest()[:12]}},
        "spec": {
            "enableServiceLinks": False,
            "restartPolicy": "Never",
            "activeDeadlineSeconds": minutes * 60 + 1800,   # 버려진 방 자동 정리
            # 이미지가 들어 있는 노드(라벨 escape.io/image=ready) 중 아무 곳에나. 방이 여러 노드로 흩어진다
            "affinity": {
                "nodeAffinity": {"requiredDuringSchedulingIgnoredDuringExecution": {"nodeSelectorTerms": [
                    {"matchExpressions": [{"key": NODE_LABEL, "operator": "In", "values": ["ready"]}]}]}},
                "podAntiAffinity": {"preferredDuringSchedulingIgnoredDuringExecution": [{
                    "weight": 50, "podAffinityTerm": {"topologyKey": "kubernetes.io/hostname",
                                                      "labelSelector": {"matchLabels": {"app": "escape-room"}}}}]}},
            "tolerations": [{"key": "node-role.kubernetes.io/control-plane", "operator": "Exists", "effect": "NoSchedule"}],
            "containers": [{
                "name": "room", "image": IMAGE, "imagePullPolicy": "Never",
                "env": [{"name": "ESCAPE_MODE", "value": "room"}, {"name": "ESCAPE_THEME", "value": theme_id},
                        {"name": "ESCAPE_PERKS", "value": ",".join(perks)}, {"name": "ESCAPE_LANG", "value": lang}]
                       + ([{"name": "ESCAPE_THEME_INLINE", "value": json.dumps(themes.load(theme_id), ensure_ascii=False)}]
                          if themes.extra_path(theme_id) else []),
                "ports": [{"containerPort": 8080}],
                "readinessProbe": {"httpGet": {"path": "/room/health", "port": 8080}, "periodSeconds": 1},
                "resources": {"requests": {"cpu": "20m", "memory": "32Mi"}, "limits": {"memory": "128Mi"}},
            }],
        },
    }


def _room_call(ip, action, body):
    req = urllib.request.Request(f"http://{ip}:8080/room/{action}", data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json"}, method="POST")
    with urllib.request.urlopen(req, timeout=15) as r:
        return json.loads(r.read())


def _start_pod(theme_id, perks, lang, pid):
    t = themes.load(theme_id)
    name = f"room-{theme_id}-{secrets.token_hex(3)}"
    rc, _, err = kubectl(["apply", "-f", "-"], json.dumps(_pod_manifest(name, theme_id, perks, lang, t["minutes"], pid)))
    if rc != 0:
        raise RuntimeError(err)
    rc, _, err = kubectl(["-n", NS, "wait", "--for=condition=Ready", f"pod/{name}", "--timeout=90s"], timeout=100)
    if rc != 0:
        kubectl(["-n", NS, "delete", "pod", name, "--wait=false"])
        raise RuntimeError(err)
    rc, ip, err = kubectl(["-n", NS, "get", "pod", name, "-o", "jsonpath={.status.podIP}"])
    if rc != 0 or not ip:
        raise RuntimeError(err or "no pod ip")
    _, node, _ = kubectl(["-n", NS, "get", "pod", name, "-o", "jsonpath={.spec.nodeName}"])
    return name, ip, node


def book(pid, theme_id, lang, use):
    p = store.load(pid)
    if not p:
        return {"ok": False, "reason": "no_player"}
    if not store.unlocked(p, theme_id):
        return {"ok": False, "reason": "locked"}
    if pid in SESSIONS:
        end_session(pid, record=False)
    with _lock:
        busy = len({id(s) for s in SESSIONS.values() if s["mode"] == "pod"})
    perks = list(p["perks"])
    code = "".join(secrets.choice("ABCDEFGHJKLMNPQRSTUVWXYZ23456789") for _ in range(4))
    session = {"theme": theme_id, "booked": time.time(), "mode": "local", "player": p["name"], "code": code,
               "host": pid, "members": [pid], "names": {pid: p["name"]}}
    if USE_PODS and busy < MAX_ROOMS:
        try:
            name, ip, node = _start_pod(theme_id, perks, lang, pid)
            session.update({"mode": "pod", "pod": name, "ip": ip, "node": node, "ns": NS})
        except Exception as e:  # noqa: BLE001
            session["pod_error"] = str(e)[:300]
    elif USE_PODS:
        session["pod_error"] = "room limit reached"
    if session["mode"] == "local":
        session["run"] = Run(theme_id, perks, lang)
    with _lock:
        SESSIONS[pid] = session
    for kind, n in (use or {}).items():
        for _ in range(int(n)):
            if store.take_consumable(pid, kind):
                action(pid, "consumable", {"kind": kind, "lang": lang})
    st = action(pid, "state", {"lang": lang})
    return {"ok": True, "session": public_session(pid), "state": st}


def public_session(pid):
    s = SESSIONS.get(pid)
    if not s:
        return None
    out = {k: v for k, v in s.items() if k not in ("run", "members", "names")}
    out["party"] = [s["names"].get(m, m) for m in s["members"]]
    return out


MAX_PARTY = int(os.environ.get("ESCAPE_MAX_PARTY", "4"))


def join(pid, code, lang):
    """참가 코드로 다른 플레이어의 방(같은 방 Pod)에 들어간다"""
    p = store.load(pid)
    if not p:
        return {"ok": False, "reason": "no_player"}
    code = str(code or "").strip().upper()
    with _lock:
        s = next((x for x in SESSIONS.values() if x.get("code") == code), None)
    if not s:
        return {"ok": False, "reason": "bad_code"}
    if pid in s["members"]:
        return {"ok": True, "session": public_session(pid), "state": action(pid, "state", {"lang": lang})}
    if len(s["members"]) >= MAX_PARTY:
        return {"ok": False, "reason": "party_full"}
    if pid in SESSIONS:
        end_session(pid, record=False)
    with _lock:
        s["members"].append(pid); s["names"][pid] = p["name"]
        SESSIONS[pid] = s
    st = action(pid, "state", {"lang": lang})
    return {"ok": True, "session": public_session(pid), "state": st}


def action(pid, name, body):
    s = SESSIONS.get(pid)
    if not s:
        return {"ok": False, "reason": "no_session"}
    if s["mode"] == "pod":
        try:
            return _room_call(s["ip"], name, body)
        except Exception as e:  # noqa: BLE001
            return {"ok": False, "reason": "room_unreachable", "detail": str(e)[:200]}
    return s["run"].dispatch(name, body)


def end_session(pid, record=True, lang="en"):
    s = SESSIONS.get(pid)
    if not s:
        return {"ok": False, "reason": "no_session"}
    st = action(pid, "state", {"lang": lang})
    others = [m for m in s.get("members", [pid]) if m != pid]
    if st.get("status") == "playing":
        if others:              # 협동 중 혼자 나가면 방은 계속 돌고, 나만 '포기'로 기록
            st = {**st, "status": "abandoned"}
        else:
            action(pid, "abandon", {})
            st = action(pid, "state", {"lang": lang})
    result = store.finish(pid, s["theme"], st, lang) if record and "status" in st else None
    with _lock:
        if pid in s.get("members", []):
            s["members"].remove(pid)
        SESSIONS.pop(pid, None)
        last = not s.get("members")
    if last and s["mode"] == "pod":
        threading.Thread(target=kubectl, args=(["-n", NS, "delete", "pod", s["pod"], "--wait=false"],),
                         daemon=True).start()
    return {"ok": True, "result": result}


def reap():
    """오래 방치된 세션 정리 (테마 시간 + 30분)"""
    while True:
        time.sleep(60)
        now = time.time()
        try:
            _reap_once(now)
        except Exception:  # noqa: BLE001 — 정리 스레드는 절대 죽지 않게
            pass


def _reap_once(now):
    if True:
        for pid, s in list(SESSIONS.items()):
            if now - s["booked"] > themes.load(s["theme"])["minutes"] * 60 + 1800 + 3600 * (len(s.get("members", [])) > 1):
                try:
                    end_session(pid, record=False)
                except Exception:  # noqa: BLE001
                    SESSIONS.pop(pid, None)


threading.Thread(target=reap, daemon=True).start()


def rooms():
    """카페 현황판: 지금 떠 있는 방 Pod 목록"""
    owner = {s.get("pod"): ", ".join(s["names"].get(m, m) for m in s.get("members", [])) or s.get("player") for s in SESSIONS.values()}
    uniq = {id(s): s for s in SESSIONS.values()}.values()
    local = [{"name": "(local)", "theme": s["theme"], "player": ", ".join(s["names"].values()), "phase": "Running", "node": "lobby", "ip": None}
             for s in uniq if s["mode"] == "local"]
    rc, out, _ = kubectl(["-n", NS, "get", "pods", "-l", "app=escape-room", "-o", "json"], timeout=15)
    if rc != 0:
        return {"ok": False, "pods": local}
    try:
        items = json.loads(out).get("items", [])
    except json.JSONDecodeError:
        items = []
    return {"ok": True, "pods": [{"name": i["metadata"]["name"], "theme": i["metadata"]["labels"].get("theme"),
                                  "player": owner.get(i["metadata"]["name"]),
                                  "phase": i["status"].get("phase"), "node": i["spec"].get("nodeName"),
                                  "ip": i["status"].get("podIP")} for i in items] + local}
