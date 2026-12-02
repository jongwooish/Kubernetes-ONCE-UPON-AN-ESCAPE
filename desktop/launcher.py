"""ONCE UPON AN ESCAPE v0.1.0 — Windows 실행 파일(.exe) 시작점 (PyInstaller 로 묶음)

더블클릭하면: (첫 실행만) 3D 에셋 다운로드 → 빈 포트에서 게임 서버 시작 → 브라우저 자동 열기.
저장·에셋 위치: %LOCALAPPDATA%\\OnceUponAnEscape
"""
import os
import runpy
import socket
import sys
import threading
import time
import webbrowser

BASE = getattr(sys, "_MEIPASS", os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
DATA = os.path.join(os.environ.get("LOCALAPPDATA") or os.path.expanduser("~"), "OnceUponAnEscape")
sys.path.insert(0, BASE)
os.environ.update({"ESCAPE_SAVE_DIR": os.path.join(DATA, "save"), "ESCAPE_ASSET_DIR": os.path.join(DATA, "assets"),
                   "ESCAPE_SESSION_PODS": "0", "PYTHONUNBUFFERED": "1"})


def free_port(start=8080):
    for p in range(start, start + 40):
        with socket.socket() as s:
            try:
                s.bind(("0.0.0.0", p)); return p
            except OSError:
                continue
    return 0


def main():
    print("=" * 60)
    print("  ONCE UPON AN ESCAPE v0.1.0")
    print("=" * 60)
    if not os.path.isfile(os.path.join(DATA, "assets", "index.json")):
        print("\n[1/2] Downloading CC0 3D assets from Poly Haven (first run only, a few minutes)...")
        try:
            runpy.run_path(os.path.join(BASE, "scripts", "fetch_assets.py"), run_name="__fetch__")["main"]()
        except Exception as e:  # noqa: BLE001 — 실패해도 내장 모델로 플레이 가능
            print("   asset download failed, built-in models will be used:", e)
    port = free_port()
    os.environ["ESCAPE_LISTEN_PORT"] = str(port)
    url = f"http://localhost:{port}/"
    print(f"\n[2/2] Game server: {url}")
    print("      Friends on the same network can join with http://<this PC's IP>:%d/" % port)
    print("      Close this window to quit.\n")
    threading.Thread(target=lambda: (time.sleep(1.2), webbrowser.open(url)), daemon=True).start()
    from server import main as server_main
    server_main.main()


if __name__ == "__main__":
    main()
