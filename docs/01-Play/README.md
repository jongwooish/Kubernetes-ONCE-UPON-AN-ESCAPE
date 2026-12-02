# 01 · Play

**English** | [한국어](README/README.ko.md) | [日本語](README/README.ja.md) | [简体中文](README/README.zh-CN.md) | [Español](README/README.es.md) | [Français](README/README.fr.md)

[← Documentation](../README.md)

No Kubernetes needed on this page. Pick one way to play — the game is the same in all of them.

| Edition | Install | Co-op | Progress saved in |
|---|---|---|---|
| [Web](#web-edition) | none | — | this browser |
| [Windows app](#windows-app) | download one `.exe` | ✅ on your LAN | `%LOCALAPPDATA%\OnceUponAnEscape\save` |
| [Standalone](#standalone-edition-python-or-docker) | Python 3.10+ or Docker | ✅ on your LAN | `.save/` (Python) · `./save/` (Docker) |

All editions need an internet connection in the **browser**: three.js and the fonts are loaded from a CDN.

## Web edition

1. Open **https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/**
2. Pick a language, type a nickname (2–16 characters) and click **Enter**.

The rules run inside your browser, and progress is saved there. Clearing site data resets it. Co-op needs the Windows or standalone edition.

## Windows app

1. Download `OnceUponAnEscape-v0.1.0.exe` from the **🎮 Play v0.1.0** release.
2. Double-click it. On first start it downloads the CC0 3D assets (a few minutes), then opens your browser at `http://localhost:8080/`.
3. Keep the black console window open while you play. Close it to quit.

> [!NOTE]
> The `.exe` is not code-signed yet. If Windows shows *"Windows protected your PC"*, click **More info → Run anyway**.
> If port 8080 is busy, the app picks the next free port and prints it in the console.

## Standalone edition (Python or Docker)

Unzip `ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip`, then:

| OS | Run |
|---|---|
| Windows | double-click `start.bat` (install [Python 3.10+](https://www.python.org/downloads/) with **Add python.exe to PATH**) |
| Linux / macOS | `./start.sh` (`PORT=8090 ./start.sh` for another port) |
| Docker / Podman | `docker compose up -d --build` |

There are no extra Python packages — the server uses only the standard library.

## Co-op on your LAN

1. The host runs the Windows app or the standalone edition.
2. Friends open `http://<host-IP>:8080/` (find the IP with `ipconfig` / `ip a`). Allow port 8080 in the host's firewall.
3. The host books a theme. The **join code** (4 letters) is at the top right of the room screen.
4. Friends type it in **Lobby → Themes → Join a friend**. Up to 4 players share one room, one inventory and one timer.

If one player leaves, the room keeps running for the others.

## First game

<img src="images/lobby-themes.jpg" width="760" alt="Lobby">

- **Themes** — *The Girl in the High Tower* and *The Castle of the Rose and the Beast* are open from the start. The others open after clears or with a pass from the shop.
- Click a theme to see its areas, endings and the briefing, choose items to bring, and **Enter**.

<img src="images/theme-detail.jpg" width="760" alt="Theme detail">

The first game starts with a 7-step tutorial. Press **F1** any time to see it again.

## Controls

| Key | Action |
|---|---|
| `W A S D` / arrows | move · `Shift` run |
| mouse | look around |
| `E` / left click | inspect, talk, use the held item, go through an open door |
| `1`–`8` | hold an item · `Q` put it away |
| `Tab` | combine mode: click item A, then item B |
| `H` | hint phone (enter the hint code printed on a clue) |
| `J` | journal (diaries and letters you found) |
| `F1` | help · `Esc` pause |

## The lobby

| | |
|---|---|
| <img src="images/shop.jpg" width="420"><br>**Shop** — hint passes, hourglasses, magnifier, UV torch, map, lanterns, gloves, outfits | <img src="images/character.jpg" width="420"><br>**Character** — skin, hair, eyes, outfit, gloves, lantern and title, with a rotating 3D preview |
| <img src="images/achievements.jpg" width="420"><br>**Achievements** — 23 achievements with golden keys, titles and cosmetics | <img src="images/ranking.jpg" width="420"><br>**Rankings** — overall and per theme |

<img src="images/settings.jpg" width="760" alt="Settings">

**Settings** — text speed, auto-skip of seen scenes, sound, **lock assist** (tells how many positions are right after a wrong code), **graphics quality** (Low / Medium / High), mouse sensitivity, language and reset.

> [!TIP]
> If the game feels slow, set **Graphics quality → Low** or **Medium**. High turns on ambient occlusion, soft shadows and SMAA.

## Story scenes

<img src="images/intro-portraits.jpg" width="760" alt="Dialogue with portraits">

The speaker's portrait appears above the text — you on the left, the other character on the right. `Enter` next · `S` skip (shows a summary) · `A` auto · `L` log.

Next: [05-Game-Guide](../05-Game-Guide/README.md) for spoiler-free hints.
