"""ONCE UPON AN ESCAPE — 웹 서버 (파이썬 표준 라이브러리만 사용)

ESCAPE_MODE=lobby (기본) : 웹 화면 + 로비/상점/예약 API
ESCAPE_MODE=room          : 테마 하나만 돌리는 방 Pod (로비가 예약할 때 쿠버네티스가 띄움)
"""
import json
import mimetypes
import os
import sys
import traceback
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from urllib.parse import parse_qs, unquote, urlparse

from . import themes

VERSION = "0.1.0"
MODE = os.environ.get("ESCAPE_MODE", "lobby")
WEB = os.path.join(themes.ROOT, "web")
for ext, t in ((".js", "application/javascript"), (".json", "application/json"), (".svg", "image/svg+xml"),
               (".gltf", "model/gltf+json"), (".glb", "model/gltf-binary"), (".hdr", "application/octet-stream"), (".bin", "application/octet-stream")):
    mimetypes.add_type(t, ext)

ROOM_RUN = None
if MODE == "room":
    from .run import Run
    ROOM_RUN = Run(os.environ["ESCAPE_THEME"], [p for p in os.environ.get("ESCAPE_PERKS", "").split(",") if p],
                   os.environ.get("ESCAPE_LANG", "en"))
else:
    from . import sessions, store


class Handler(BaseHTTPRequestHandler):
    server_version = "escape/" + VERSION

    def log_message(self, fmt, *args):
        if "/health" not in str(args[0] if args else ""):
            sys.stderr.write(f"[{MODE}] " + (fmt % args) + "\n")

    def send_json(self, obj, code=200):
        body = json.dumps(obj, ensure_ascii=False).encode()
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Cache-Control", "no-store")
        self.end_headers()
        self.wfile.write(body)

    def body(self):
        n = int(self.headers.get("Content-Length") or 0)
        return json.loads(self.rfile.read(n) or b"{}") if n else {}

    def static(self, path):
        rel = path.lstrip("/") or "index.html"
        adir = os.environ.get("ESCAPE_ASSET_DIR")       # exe 판: 내려받은 에셋은 사용자 폴더에 있다
        if adir and rel.startswith("assets/") and rel != "assets/manifest.json":
            full = os.path.normpath(os.path.join(adir, rel[len("assets/"):]))
            if full.startswith(os.path.normpath(adir) + os.sep) and os.path.isfile(full):
                return self._send_file(full)
            return self.send_error(404)
        full = os.path.normpath(os.path.join(WEB, rel))
        if not full.startswith(WEB + os.sep) or not os.path.isfile(full):
            if "." in os.path.basename(rel):
                return self.send_error(404)
            full = os.path.join(WEB, "index.html")
        return self._send_file(full)

    def _send_file(self, full):
        ctype = mimetypes.guess_type(full)[0] or "application/octet-stream"
        if ctype.startswith("text/") or ctype in ("application/javascript", "application/json", "image/svg+xml"):
            ctype += "; charset=utf-8"
        with open(full, "rb") as f:
            data = f.read()
        self.send_response(200)
        self.send_header("Content-Type", ctype)
        self.send_header("Content-Length", str(len(data)))
        self.send_header("Cache-Control", "no-cache")
        self.end_headers()
        self.wfile.write(data)

    def handle_err(self, e):
        traceback.print_exc()
        self.send_json({"ok": False, "error": str(e)}, 500)

    # ----- GET ----------------------------------------------------------------
    def do_GET(self):
        u = urlparse(self.path)
        q = parse_qs(u.query)
        lang = (q.get("lang") or ["en"])[0]
        pid = unquote(self.headers.get("X-Player", ""))
        try:
            if MODE == "room":
                if u.path == "/room/health":
                    return self.send_json({"ok": True, "theme": ROOM_RUN.theme_id})
                return self.send_json({"ok": False}, 404)
            if u.path == "/api/health":
                return self.send_json({"ok": True, "version": VERSION})
            if u.path == "/api/lobby":
                data = store.lobby(pid, lang)
                data["session"] = sessions.public_session(pid)
                return self.send_json(data)
            if u.path == "/api/leaderboard":
                return self.send_json(store.leaderboard(lang))
            if u.path.startswith("/api/theme/"):
                return self.send_json(themes.public(u.path.split("/")[-1], lang))
            if u.path == "/api/session":
                return self.send_json({"session": sessions.public_session(pid)})
            if u.path == "/api/rooms":
                return self.send_json(sessions.rooms())
            return self.static(u.path)
        except FileNotFoundError:
            self.send_json({"ok": False, "error": "not_found"}, 404)
        except Exception as e:  # noqa: BLE001
            self.handle_err(e)

    # ----- POST ---------------------------------------------------------------
    def do_POST(self):
        u = urlparse(self.path)
        q = parse_qs(u.query)
        lang = (q.get("lang") or ["en"])[0]
        pid = unquote(self.headers.get("X-Player", ""))
        try:
            b = self.body()
            b.setdefault("lang", lang)
            parts = u.path.strip("/").split("/")
            if MODE == "room":
                if parts[0] == "room" and len(parts) == 2:
                    return self.send_json(ROOM_RUN.dispatch(parts[1], b))
                return self.send_json({"ok": False}, 404)
            if u.path == "/api/login":
                return self.send_json(store.login(b.get("name", "")))
            if not pid or not store.load(pid):
                return self.send_json({"ok": False, "reason": "no_player"}, 401)
            if u.path == "/api/buy":
                return self.send_json(store.buy(pid, b["item"]))
            if u.path == "/api/look":
                return self.send_json(store.set_look(pid, b))
            if u.path == "/api/tutorial_done":
                return self.send_json(store.tutorial_done(pid))
            if u.path == "/api/reset":
                sessions.end_session(pid, record=False)
                return self.send_json({"ok": True, "profile": store.reset(pid)})
            if u.path == "/api/book":
                return self.send_json(sessions.book(pid, b["theme"], lang, b.get("use")))
            if u.path == "/api/consume":
                if not store.take_consumable(pid, b.get("kind", "")):
                    return self.send_json({"ok": False, "reason": "no_items"})
                return self.send_json(sessions.action(pid, "consumable", b))
            if u.path == "/api/party/join":
                return self.send_json(sessions.join(pid, b.get("code"), lang))
            if u.path == "/api/finish":
                return self.send_json(sessions.end_session(pid, record=True, lang=lang))
            if parts[:2] == ["api", "run"] and len(parts) == 3:
                if parts[2] == "pos":
                    b["pid"] = pid
                return self.send_json(sessions.action(pid, parts[2], b))
            self.send_json({"ok": False, "error": "unknown"}, 404)
        except Exception as e:  # noqa: BLE001
            self.handle_err(e)


def main():
    raw = os.environ.get("ESCAPE_LISTEN_PORT", "8080")
    port = int(raw) if raw.isdigit() else 8080
    print(f"[{MODE}] ONCE UPON AN ESCAPE {VERSION} on :{port}", flush=True)
    ThreadingHTTPServer(("0.0.0.0", port), Handler).serve_forever()


if __name__ == "__main__":
    main()
