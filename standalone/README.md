# ONCE UPON AN ESCAPE v0.1.0 — Standalone edition

Play on **your own PC** without Kubernetes. The game is the same as the Kubernetes edition:
5 themes, 4 areas each, story and endings, achievements, cosmetics and co-op.

📖 Full guide in 6 languages: https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/01-Get-Started/README.md
(한국어 · 日本語 · 简体中文 · Español · Français — use the language bar at the top of that page)

## Option 1 — Python (simplest)

You need **Python 3.10 or newer** (no extra packages) and an internet connection
(the first start downloads the 3D assets, and the browser loads three.js from a CDN).

| OS | Run |
|---|---|
| Windows | double-click `start.bat` |
| Linux / macOS | `./start.sh` |

Your browser opens `http://localhost:8080/`. Close the terminal window to quit.

## Option 2 — Docker / Podman

```bash
docker compose up -d --build
# or: podman build -t once-upon-an-escape:0.1.0 . && podman run -d -p 8080:8080 -e ESCAPE_SESSION_PODS=0 -v ./save:/save once-upon-an-escape:0.1.0
```

## Co-op with friends (same network)

1. Find your PC's IP address (Windows `ipconfig`, Linux `ip a`), for example `192.168.0.10`.
2. Friends open `http://192.168.0.10:8080/` in their browser. Allow port 8080 in your firewall.
3. Friends type the **4-letter join code** from the top right of your room into **Join a friend** in the lobby.

## Where progress is saved

- Python: `.save/players/*.json` in this folder
- Docker: `./save/players/*.json`

## Troubleshooting

| Problem | Fix |
|---|---|
| `Python 3.10+ is required` | install Python from python.org and tick **Add python.exe to PATH** |
| furniture looks like plain shapes | the asset download failed — run `python scripts/fetch_assets.py` again |
| black screen | check the browser PC's internet connection (three.js comes from a CDN) |
| port 8080 is busy | Linux/macOS: `PORT=8090 ./start.sh` · Windows: change 8080 in `start.bat` |

## Credits

The original tales are in the public domain, 3D assets are CC0 from [Poly Haven](https://polyhaven.com), the engine is three.js (MIT).
The stories, puzzles and design of this game are original work of this project.
