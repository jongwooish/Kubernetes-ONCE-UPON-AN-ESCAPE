# 01 · Get Started

**English** | [한국어](README/README.ko.md) | [日本語](README/README.ja.md) | [简体中文](README/README.zh-CN.md) | [Español](README/README.es.md) | [Français](README/README.fr.md)

[← Documentation](../README.md) · Next: [02 · How to Play →](../02-How-to-Play/README.md)

This page is for people who **just want to play**. You do not need Kubernetes, Docker or any server knowledge.
If you want to run the game on a Kubernetes cluster, go to [06 · Configuration](../06-Configuration/README.md) instead.

## Contents

- [Which edition should I pick?](#which-edition-should-i-pick)
- [What you need](#what-you-need)
- [Web edition](#web-edition)
- [Windows app](#windows-app)
- [Standalone edition (Python or Docker)](#standalone-edition-python-or-docker)
- [Playing together on your network](#playing-together-on-your-network)
- [Where your progress is saved](#where-your-progress-is-saved)
- [Updating and uninstalling](#updating-and-uninstalling)
- [If something goes wrong](#if-something-goes-wrong)

## Which edition should I pick?

All editions contain the same game: 5 themes, 4 areas each, the same story, endings, achievements and shop.
The only differences are **where the rules run** and **whether friends can join you**.

```mermaid
flowchart TD
  A[I want to play] --> B{Install anything?}
  B -- No --> W[🌐 Web edition<br>open a link]
  B -- Yes --> C{Which computer?}
  C -- Windows --> E[🪟 Windows app<br>one .exe]
  C -- Linux / macOS --> S[🐍 Standalone<br>Python or Docker]
  E --> F{Play with friends?}
  S --> F
  F -- Yes --> L[Friends open http://your-IP:8080]
```

| | 🌐 Web | 🪟 Windows app | 🐍 Standalone |
|---|---|---|---|
| Install | nothing | download one `.exe` | unzip + Python 3.10+ or Docker |
| Runs on | any modern browser | Windows 10 / 11 (64-bit) | Windows, Linux, macOS |
| Rules are checked by | your browser | a small server on your PC | a small server on your PC |
| Co-op with friends | — | ✅ same network | ✅ same network |
| Photo-scanned 3D furniture | ✅ | ✅ (downloaded on first run) | ✅ (downloaded on first run) |
| Progress | this browser only | your Windows user folder | the game folder |

> [!TIP]
> Not sure? Start with the **web edition**. If you like it and want to play with friends, switch to the Windows app or the standalone edition. Progress does not move between editions in v0.1.0.

## What you need

- A **desktop or laptop** with a keyboard and mouse. Touch screens and gamepads are not supported in v0.1.0.
- A recent **Chrome, Edge, Firefox or Safari** with WebGL 2. Most computers from the last 8 years are fine.
- An **internet connection in the browser**. The 3D engine (three.js) and the fonts are loaded from a CDN, even in the Windows and standalone editions.
- About **1 GB of free disk space** for the Windows app or the standalone edition (the game plus the downloaded 3D assets).

## Web edition

1. Open **https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/**
2. Pick a language on the title screen.
3. Type a nickname (2–16 letters or numbers) and press **Enter**.

That is all. The game rules run inside your browser (`web/js/offline.js`), so there is no server and nothing is sent anywhere.

What to know:

- Your progress is saved in this browser's storage. Another browser, a private window, or clearing site data starts from zero.
- Typing the **same nickname** later continues the same profile in the same browser.
- **Co-op is not available** in the web edition, because there is no server to share a room. The *Join a friend* box explains this.

## Windows app

1. Open the [Releases](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases) page and pick **🎮 Play v0.1.0**.
2. Download `OnceUponAnEscape-v0.1.0.exe`.
3. Double-click it. A black console window opens and shows:
   ```text
   [1/2] Downloading CC0 3D assets from Poly Haven (first run only, a few minutes)...
   [2/2] Game server: http://localhost:8080/
         Friends on the same network can join with http://<this PC's IP>:8080/
         Close this window to quit.
   ```
4. Your browser opens the game by itself. If it does not, open the address shown after `Game server:`.
5. **Keep the console window open** while you play. Closing it stops the game.

> [!NOTE]
> The `.exe` is not code-signed yet, so Windows SmartScreen may show *"Windows protected your PC"*.
> Click **More info → Run anyway**. You can check the file with `SHA256SUMS.txt` on the release page:
> ```powershell
> Get-FileHash .\OnceUponAnEscape-v0.1.0.exe -Algorithm SHA256
> ```

Good to know:

- The first start downloads 61 models, 16 textures and 8 sky lights (HDRIs) from Poly Haven. Later starts skip this.
- If the download fails, the game still works with simple built-in shapes. Delete `%LOCALAPPDATA%\OnceUponAnEscape\assets` and start again to retry.
- If port 8080 is already used by another program, the app tries 8081, 8082 … and prints the port it picked.
- When Windows Firewall asks, allow **Private networks** if you want friends to join.

## Standalone edition (Python or Docker)

Download `ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip` from **🎮 Play v0.1.0** and unzip it. You get one folder, `once-upon-an-escape-standalone/`.

### With Python

The server uses only the Python standard library, so `pip install` is not needed.

| OS | Steps |
|---|---|
| Windows | Install [Python 3.10+](https://www.python.org/downloads/) and tick **Add python.exe to PATH** in the installer. Then double-click `start.bat`. |
| Linux / macOS | `cd once-upon-an-escape-standalone && ./start.sh` |

The browser opens `http://localhost:8080/`. Close the terminal window to quit.

To use another port: `PORT=8090 ./start.sh` on Linux/macOS, or change `8080` inside `start.bat` on Windows.

### With Docker or Podman

```bash
cd once-upon-an-escape-standalone
docker compose up -d --build       # first build downloads the 3D assets into the image
# open http://localhost:8080/
docker compose down                # stop
```

Podman without compose:

```bash
podman build -t once-upon-an-escape:0.1.0 .
podman run -d -p 8080:8080 -e ESCAPE_SESSION_PODS=0 -v ./save:/save once-upon-an-escape:0.1.0
```

`ESCAPE_SESSION_PODS=0` tells the server to run game rooms **inside the same process** instead of asking Kubernetes for a room Pod. [04 · Concepts](../04-Concepts/README.md) explains what that means.

## Playing together on your network

Up to **4 players** can share one room: the same objects, the same inventory and the same timer. Everyone sees the others move.

```mermaid
sequenceDiagram
  participant H as Host PC (Windows app / standalone)
  participant F as Friend's browser
  H->>H: Book a theme → room opens, join code e.g. KQ7M
  F->>H: Open http://192.168.0.10:8080/ and log in
  F->>H: Lobby → Themes → Join a friend → KQ7M
  H-->>F: Same room, same timer
```

1. **Host:** start the Windows app or the standalone edition.
2. **Host:** find your PC's IP address.
   - Windows: `ipconfig` → *IPv4 Address* (for example `192.168.0.10`)
   - Linux / macOS: `ip a` or `ifconfig`
3. **Host:** allow port 8080 in your firewall (Windows: allow *Private networks* when asked).
4. **Friends:** open `http://<host-IP>:8080/` in a browser and pick their own nickname.
5. **Host:** book a theme and enter the room. The **join code** (4 characters) is at the top right.
6. **Friends:** *Lobby → Themes → Join a friend*, type the code, press **Join**.

If someone leaves, only that person stops playing. The room stays open for the others until the last player leaves.

> [!IMPORTANT]
> All players must be on the **same network** (same Wi-Fi or LAN). Playing over the internet needs port forwarding or a VPN, which this guide does not cover.

## Where your progress is saved

| Edition | Location | Contents |
|---|---|---|
| Web | browser `localStorage` (key `escape.offline.players`) | profiles, coins, records |
| Windows app | `%LOCALAPPDATA%\OnceUponAnEscape\save\players\*.json` | one file per nickname |
| Standalone (Python) | `once-upon-an-escape-standalone/.save/players/*.json` | one file per nickname |
| Standalone (Docker) | `once-upon-an-escape-standalone/save/players/*.json` | one file per nickname |

To start over, use **Settings → Reset progress** in the lobby, or delete that nickname's `.json` file.

## Updating and uninstalling

- **Update:** download the new release and run it. Profiles are kept because they are stored outside the game files (Windows app) or in the `save` folder, which you can copy into the new folder (standalone).
- **Uninstall the Windows app:** delete the `.exe` and the folder `%LOCALAPPDATA%\OnceUponAnEscape`.
- **Uninstall the standalone edition:** delete the folder. With Docker, also run `docker compose down --rmi local`.

## If something goes wrong

| Problem | Try this |
|---|---|
| Black screen, nothing loads | The browser needs internet for three.js. Check the connection and reload with `Ctrl+F5`. |
| Furniture looks like plain boxes | The 3D asset download failed. Windows: delete `%LOCALAPPDATA%\OnceUponAnEscape\assets` and restart. Standalone: `python scripts/fetch_assets.py`. |
| Very slow / choppy | **Settings → Graphics quality → Low**. Close other heavy tabs. |
| `Python 3.10+ is required` | Install Python from python.org with **Add python.exe to PATH**. |
| Friends cannot connect | Same network? Firewall allows 8080? Using the host's IPv4 address, not `localhost`? |
| The mouse does not turn the view | Click inside the game once. The browser only locks the pointer after a click. |

More cases with screenshots: [08 · Troubleshooting](../08-Troubleshooting/README.md). Still stuck? [Open an issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose).

---

Next: [02 · How to Play →](../02-How-to-Play/README.md)
