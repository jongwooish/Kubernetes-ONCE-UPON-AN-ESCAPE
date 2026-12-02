<div align="center">

# Kubernetes: ONCE UPON AN ESCAPE

**Five fairy tales. Five locked rooms. One private Kubernetes Pod for every player.**

A first-person 3D escape room in your browser — and a hands-on Kubernetes project behind it.

**English** | [한국어](README/README.ko.md) | [日本語](README/README.ja.md) | [简体中文](README/README.zh-CN.md) | [Español](README/README.es.md) | [Français](README/README.fr.md)

![Release](https://img.shields.io/github/v/release/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE?style=for-the-badge&color=e8c77a) ![Kubernetes](https://img.shields.io/badge/Kubernetes-1.34-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white) ![Docker](https://img.shields.io/badge/Docker%20%2F%20Podman-2496ED?style=for-the-badge&logo=docker&logoColor=white) ![three.js](https://img.shields.io/badge/three.js-r170-000000?style=for-the-badge&logo=threedotjs&logoColor=white) ![Python](https://img.shields.io/badge/Python-stdlib%20only-3776AB?style=for-the-badge&logo=python&logoColor=white) ![Languages](https://img.shields.io/badge/UI-6%20languages-8A2BE2?style=for-the-badge)

[▶ Play in your browser](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/) · [Downloads](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases) · [Documentation](docs/README.md) · [Changelog](CHANGELOG/CHANGELOG.md) · [Report a problem](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)

<img src="docs/images/title.jpg" width="880" alt="Title screen">

</div>

> 💬 **Found a bug, got stuck, or have an idea?** Please [open an issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose) — any of the 6 languages is fine. See [How to report a problem](#how-to-report-a-problem).

## Contents

- [Choose how you want to play](#choose-how-you-want-to-play)
- [🎮 Just play the game](#-just-play-the-game)
- [☸️ Run it on Kubernetes / Docker](#️-run-it-on-kubernetes--docker)
- [What is inside](#what-is-inside)
- [Architecture](#architecture)
- [Screenshots](#screenshots)
- [Documentation](#documentation)
- [Project structure](#project-structure)
- [How to report a problem](#how-to-report-a-problem)
- [Roadmap](#roadmap)
- [Credits and license](#credits-and-license)
- [Author](#author)

---

## Choose how you want to play

| I want to… | Use | Needs |
|---|---|---|
| **Just play, right now** | [▶ Web edition](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/) | A browser. Nothing to install |
| Play offline on Windows | `OnceUponAnEscape-v0.1.0.exe` from **Play v0.1.0** | Windows 10/11 |
| Play with friends on the same Wi-Fi | `…-standalone.zip` from **Play v0.1.0** | Python 3.10+ **or** Docker |
| Learn Kubernetes with a real workload | `…-k8s.zip` from **Kubernetes v0.1.0** | A kubeadm cluster (guide included) |

The story, puzzles, endings and achievements are the same everywhere. Only *where the rooms run* changes.

## 🎮 Just play the game

**1. Web edition (recommended)** — open **https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/** and click *Enter*.
Your progress is saved in that browser. Co-op is not available in the web edition.

**2. Windows app** — download `OnceUponAnEscape-v0.1.0.exe` from the [Play v0.1.0 release](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases) and double-click it.
The first start downloads the 3D assets (a few minutes), then your browser opens by itself. Windows may show *"Windows protected your PC"* because the file is not code-signed: click **More info → Run anyway**.

**3. Standalone (co-op on your LAN)** — unzip `ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip`, then

```bash
start.bat                         # Windows (double-click)
./start.sh                        # Linux / macOS
docker compose up -d --build      # or with Docker / Podman
```

Friends open `http://<your-PC-IP>:8080/`, and type the **4-letter join code** shown at the top right of your room.

Controls: `WASD` move · `Shift` run · `E`/click inspect · `1–8` hold item · `Tab` combine · `H` hint phone · `J` journal · `F1` help · `Esc` pause.
Full guide: [docs/01-Play](docs/01-Play/README.md) · Spoiler-free hints: [docs/05-Game-Guide](docs/05-Game-Guide/README.md)

## ☸️ Run it on Kubernetes / Docker

Every time a player books a theme, the lobby asks Kubernetes for a **private room Pod** for that player (or party), and deletes it when the game ends.

```bash
# on the control-plane node (kube-cp), as root
unzip ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip && cd once-upon-an-escape
sed -i 's/\r$//' scripts/*.sh                 # only if the files passed through Windows
./scripts/build-and-deploy.sh                  # DISTRIBUTE=0 keeps all rooms on kube-cp
# → open http://192.168.126.100/
```

| Step | Guide |
|---|---|
| 1. Build a 3-node kubeadm cluster on VMware (Debian 13, Calico, MetalLB) | [01-Cluster-Setup](docs/02-Configuration/01-Cluster-Setup/README.md) |
| 2. Build the image and deploy the game | [02-Deploy-Game](docs/02-Configuration/02-Deploy-Game/README.md) |
| 3. Room Pods on workers, co-op, limits, custom themes | [03-Rooms-and-Scaling](docs/02-Configuration/03-Rooms-and-Scaling/README.md) |
| How sessions and room Pods work | [03-Sessions](docs/03-Sessions/README.md) |

> [!IMPORTANT]
> `192.168.126.0/24` (and `192.168.126.100` for the game) is **the author's VMware NAT subnet**. Yours is probably different — see [01-Cluster-Setup](docs/02-Configuration/01-Cluster-Setup/README.md#check-your-subnet-first).

## What is inside

- **5 themes × 4 areas** — The Girl in the High Tower · The Castle of the Rose and the Beast · The Witch of the Candy House (horror) · The Queen in the Mirror · The Midnight Ball (boss fight)
- **Story** — speaker portraits in every dialogue, diaries and letters to collect, choices with consequences, **3 endings per theme** (true / normal / bad). A bad choice can always be made right again
- **Real escape-room mechanics** — number, letter and direction locks, multi-stage puzzle boxes, UV writing, rotating mirrors, item combining, a hint phone with hint codes, clue ↔ lock symbols
- **Look and feel** — CC0 photo-scanned furniture, PBR materials and HDRI lighting from Poly Haven, real-time shadows, ambient occlusion, dust, room ambience and sound effects
- **Progress** — nickname profiles, 23 achievements and titles, character customization with a 3D preview, shop, rankings
- **Co-op** — up to 4 players in the same room Pod with a join code
- **6 languages** — English, 한국어, 日本語, 简体中文, Español, Français (theme text in v0.1.0: Korean and English)

## Architecture

```mermaid
flowchart LR
  B([Browser]) -->|192.168.126.100| LB[MetalLB<br>LoadBalancer]
  LB --> L[escape-lobby Pod<br>escape-system]
  L -->|kubectl apply / delete| K[(Kubernetes API)]
  K --> R1[room-tower-xxxx Pod<br>escape-rooms]
  K --> R2[room-rose-yyyy Pod<br>escape-rooms]
  L -->|/room/* proxy| R1
  L -->|/room/* proxy| R2
  L --- S[(hostPath<br>/var/lib/escape)]
```

- **One image, two roles** — `ESCAPE_MODE=lobby` (web, shop, booking) or `ESCAPE_MODE=room` (one theme, one game).
- **Answers never reach the browser** — locks, hints and endings are checked on the server.
- **No Kubernetes? No problem** — with `ESCAPE_SESSION_PODS=0` rooms run inside the same process (standalone and Windows editions); the web edition runs the same rules in the browser.

## Screenshots

| Lobby | Story |
|---|---|
| <img src="docs/images/lobby-themes.jpg" width="430"> | <img src="docs/images/intro-portraits.jpg" width="430"> |

More in [docs/01-Play](docs/01-Play/README.md).

## Documentation

| | |
|---|---|
| [01-Play](docs/01-Play/README.md) | Web, Windows app, standalone, controls, co-op, saves |
| [02-Configuration](docs/02-Configuration/README.md) | Cluster setup → game deploy → rooms, workers and custom themes |
| [03-Sessions](docs/03-Sessions/README.md) | Booking, room Pod lifecycle, co-op sync, API |
| [04-Troubleshooting](docs/04-Troubleshooting/README.md) | Real problems met while building this, with screenshots |
| [05-Game-Guide](docs/05-Game-Guide/README.md) | Themes, mechanics, spoiler-free hints, achievements |

## Project structure

```text
Kubernetes-ONCE-UPON-AN-ESCAPE/
├── server/        ← game server (Python standard library only): lobby, rooms, sessions, store, achievements
├── web/           ← browser client: three.js engine, UI, 6-language strings, offline engine for the web edition
├── data/themes/   ← the 5 themes (generated by tools/themes)
├── k8s/           ← escape.yaml: namespaces, RBAC, lobby Deployment, LoadBalancer Service
├── cluster/       ← 01–06 scripts to build the kubeadm cluster
├── scripts/       ← build-and-deploy.sh, fetch_assets.py (Poly Haven CC0 assets)
├── standalone/    ← start.bat / start.sh / docker-compose.yml for the standalone edition
├── desktop/       ← Windows .exe launcher (PyInstaller)
├── tools/         ← web/release builders, theme generator and tests
├── release/       ← v0.1.0 zip files and checksums
├── docs/          ← documentation in 6 languages
├── CHANGELOG/     ← changelog in 6 languages
└── .github/       ← issue forms and guide, Pages / release / privacy workflows
```

## How to report a problem

1. Read the [issue guide](.github/issue-guide/ISSUE_GUIDE.md) (2 minutes, 6 languages).
2. Check [04-Troubleshooting](docs/04-Troubleshooting/README.md) and [existing issues](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues).
3. Click **[New issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)** and pick a form:

| If… | Form |
|---|---|
| Something broke while playing (screen, controls, saving) | 🐞 Game bug |
| A puzzle cannot be solved, or the story/ending seems wrong | 🧩 Puzzle or story problem |
| Build, deploy, room Pods, cluster, Docker or the Windows app | ☸️ Install / Kubernetes / Docker problem |
| An idea, a new theme, a translation | 💡 Idea or translation |

Write the edition (Web / Windows / Standalone / Kubernetes), the version, what you did, what you expected and what happened. **Remove passwords, tokens and private IPs** before posting.

## Roadmap

- Theme text in 日本語 / 简体中文 / Español / Français
- More themes (Little Red Riding Hood, The Snow Queen…)
- A theme editor in the browser (themes are already loadable from a ConfigMap)
- Helm chart and HorizontalPodAutoscaler for the lobby

## Credits and license

- Stories: Grimm, Perrault and Beaumont fairy tales (public domain). All puzzles, dialogue and designs are original to this project.
- 3D assets: [Poly Haven](https://polyhaven.com) — CC0 1.0, downloaded at build time.
- Engine: [three.js](https://threejs.org) — MIT. Fonts: Cinzel, Cormorant Garamond (SIL OFL) via Google Fonts.

## Author

**Jongwoo Yun** — [@jongwooish](https://github.com/jongwooish)
Network & system engineering · Also see [SteamOS-Unattended](https://github.com/jongwooish/SteamOS-Unattended) and [Claude-Squeeze](https://github.com/jongwooish/Claude-Squeeze).
