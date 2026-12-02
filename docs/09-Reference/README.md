# 09 · Reference

**English** | [한국어](README/README.ko.md) | [日本語](README/README.ja.md) | [简体中文](README/README.zh-CN.md) | [Español](README/README.es.md) | [Français](README/README.fr.md)

[← Documentation](../README.md) · Previous: [08 · Troubleshooting](../08-Troubleshooting/README.md)

Look-up tables: every file in the repository, every script, the HTTP API, tests and release files.

## Contents

- [Repository map](#repository-map)
- [Scripts](#scripts)
- [Tools and tests](#tools-and-tests)
- [HTTP API](#http-api)
- [Theme data](#theme-data)
- [Translations](#translations)
- [Release files](#release-files)
- [Versions used](#versions-used)

## Repository map

```text
Kubernetes-ONCE-UPON-AN-ESCAPE/
├── README.md, README/            project README in 6 languages
├── CHANGELOG/                    changelog in 6 languages
├── Dockerfile, .dockerignore     the game image (lobby + room)
├── server/                       Python game server (standard library only)
│   ├── main.py                   HTTP server, routes, static files
│   ├── sessions.py               bookings, room Pods, co-op, reaper
│   ├── run.py                    rule engine (one game)
│   ├── store.py                  player profiles, shop, records, leaderboard
│   ├── achievements.py           23 achievements
│   └── themes.py                 theme loading, translation, secret stripping
├── web/                          browser client
│   ├── index.html                page, import map for three.js
│   ├── css/style.css
│   ├── js/*.js                   15 ES modules (see 05 · Architecture)
│   ├── i18n/*.json               UI strings: en ko ja zh-CN es fr
│   └── assets/manifest.json      list of Poly Haven assets to download
├── data/themes/<id>/theme.json   the five themes (generated)
├── k8s/escape.yaml               namespaces, RBAC, lobby Deployment, Service
├── cluster/01…06/                cluster build scripts and files
├── scripts/                      build-and-deploy.sh, fetch_assets.py
├── standalone/                   start.bat, start.sh, docker-compose.yml, Dockerfile, README.md
├── desktop/launcher.py           Windows .exe entry point
├── examples/custom-theme/        lantern.json — a small custom theme
├── tools/                        build_static.py, build_release.py, themes/ (generator + tests)
├── release/v0.1.0/               release notes, zips, checksums
├── docs/                         this documentation
└── .github/                      workflows, issue forms, issue guide, security, contributing
```

## Scripts

| Script | Run on | What it does |
|---|---|---|
| [`cluster/01-node-prep/prep-node.sh`](../../cluster/01-node-prep/prep-node.sh) | every node | apt sources, packages, swap off, kernel modules, sysctl, `/etc/hosts` |
| [`cluster/02-containerd/setup-containerd.sh`](../../cluster/02-containerd/setup-containerd.sh) | every node | containerd with `SystemdCgroup` and CNI `bin_dir` |
| [`cluster/03-kubernetes/install-kubernetes.sh`](../../cluster/03-kubernetes/install-kubernetes.sh) | every node | kubeadm / kubelet / kubectl (held), pause image, pre-pull, `/root/kubeadm-config.yaml` |
| [`cluster/04-calico/prepare-calico.sh`](../../cluster/04-calico/prepare-calico.sh) | kube-cp | Calico manifest with Pod CIDR `10.244.0.0/16` |
| [`scripts/build-and-deploy.sh`](../../scripts/build-and-deploy.sh) | kube-cp | build → import → distribute → label → deploy → wait |
| [`scripts/fetch_assets.py`](../../scripts/fetch_assets.py) | anywhere | download CC0 models, textures, HDRIs from Poly Haven; write `index.json` |
| [`standalone/start.sh`](../../standalone/start.sh) / [`start.bat`](../../standalone/start.bat) | your PC | fetch assets once, start the server, open the browser |
| [`desktop/launcher.py`](../../desktop/launcher.py) | Windows (as `.exe`) | user folders, assets, free port, server, browser |

## Tools and tests

| Command | Purpose |
|---|---|
| `python3 tools/themes/gen.py data/themes` | regenerate the five theme JSON files from `theme_*.py` |
| `python3 tools/themes/test_v2.py` | play every theme's solution through the engine; check endings, data integrity and that no answer leaks to the browser — expect `PROBLEMS: 0` |
| `python3 tools/themes/check_space.py` | check that spawn and arrival points are not inside furniture and doors are not blocked — expect `SPACE PROBLEMS: 0` |
| `python3 tools/build_static.py _site` | build the web edition (add `--no-assets` to skip the download) |
| `python3 tools/build_release.py dist` | build the two release zips |

## HTTP API

All responses are JSON. Lobby-mode requests (except `login` and `health`) need the header `X-Player: <url-encoded player id>`. Every request may add `?lang=<ko|en|ja|zh-CN|es|fr>`.

### Lobby — GET

| Path | Returns |
|---|---|
| `/api/health` | `{"ok": true, "version": "0.1.0"}` |
| `/api/lobby` | profile, theme cards, shop, achievements, titles, current session |
| `/api/theme/<id>` | the theme **without** answers, hints, solution or effects |
| `/api/session` | `{"session": {theme, mode, pod, node, code, party, …}}` or `null` |
| `/api/leaderboard` | best records per theme and the overall ranking |
| `/api/rooms` | the room board: running room Pods (`name, theme, player, phase, node, ip`) and in-memory rooms |

### Lobby — POST

| Path | Body | Does |
|---|---|---|
| `/api/login` | `{"name": "Alice"}` | create or load a profile → `{"ok", "pid", "new", "profile"}` |
| `/api/buy` | `{"item": "uv"}` or `{"item": "ticket_candy"}` | buy a shop item or a theme pass |
| `/api/look` | `{"skin": 2, "hair": 1, "outfit": "…", "title": "novice", …}` | change the character |
| `/api/tutorial_done` | `{}` | mark the tutorial as seen |
| `/api/reset` | `{}` | reset this profile |
| `/api/book` | `{"theme": "tower", "use": {"hourglass": 1}}` | start a game → `{"ok", "session", "state"}` |
| `/api/party/join` | `{"code": "KQ7M"}` | join a co-op room |
| `/api/consume` | `{"kind": "hint_ticket"}` | use a consumable during a game |
| `/api/finish` | `{}` | end the game → coins, grade, ending, achievements |
| `/api/run/<action>` | see below | forwarded to the room |

### Room actions (`/api/run/<action>` → `/room/<action>`)

| Action | Body | Returns |
|---|---|---|
| `state` | `{}` | the full run state (`status, remaining, inventory, opened, revealed, flags, diaries, rev, …`) |
| `inspect` | `{"obj": "telescope"}` | text, hint code, diary, whether it can be taken / talked to / turned |
| `take` | `{"obj": "sheet"}` | `{"ok", "item"}` |
| `use` | `{"item": "brass_key", "obj": "wardrobe"}` | effects |
| `unlock` | `{"obj": "chest", "code": "0820", "assist": false}` | effects, or `{"ok": false, "reason": "wrong", "correct": 2}` with assist |
| `combine` | `{"a": "bedsheet", "b": "silk_ribbon"}` | the new item |
| `toggle` | `{"obj": "mirror_a"}` | new direction, effects if a group is solved |
| `hint` | `{"code": "T1"}` | `{"level", "total", "text"}` |
| `consumable` | `{"kind": "hourglass"}` | applied |
| `talk` | `{"obj": "raven"}` | dialogue lines and choices |
| `choose` | `{"obj": "raven", "node": "r1", "choice": "free"}` | reply and effects |
| `boss` | `{"code": "132"}` | next round or win |
| `boss_timeout` | `{}` | new round after a penalty |
| `pos` | `{"x", "z", "yaw", "name", "look"}` | other players, `rev`, status, time left |
| `abandon` | `{}` | give up |

Room Pods also answer `GET /room/health` → `{"ok": true, "theme": "<id>"}` for the readiness probe.

Example:

```bash
PID=alice
curl -s -X POST localhost:8080/api/login -d '{"name":"Alice"}'
curl -s -X POST -H "X-Player: $PID" localhost:8080/api/book -d '{"theme":"tower"}' | head -c 300
curl -s -X POST -H "X-Player: $PID" localhost:8080/api/run/inspect -d '{"obj":"telescope"}'
```

## Theme data

The format is described field by field in [06-5 · Custom Themes](../06-Configuration/05-Custom-Themes/README.md). Built-in theme ids: `tower`, `rose`, `candy`, `mirror`, `midnight`.

## Translations

| What | Where | Languages |
|---|---|---|
| UI (menus, HUD, messages) | `web/i18n/*.json` — 306 keys, generated from `tools/themes/ui_keys.py` | all six |
| Theme story text | `data/themes/*/theme.json` (generated) | Korean and English in v0.1.0; others fall back to English |
| Documentation | `README/`, `docs/**/README/`, `CHANGELOG/`, `.github/issue-guide/` | all six |

Adding theme translations: the generator fills ja / zh-CN / es / fr from `tools/themes/i18n/<lang>.json` files (key = first 10 hex digits of the SHA-1 of the English sentence; none exist yet) when you run `gen.py`. Pull requests welcome — see [CONTRIBUTING](../../.github/CONTRIBUTING.md).

## Release files

| Release | File | Contents |
|---|---|---|
| 🎮 Play v0.1.0 (`play-v0.1.0`) | `OnceUponAnEscape-v0.1.0.exe` | Windows app (PyInstaller, one file) |
| | `ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip` | `once-upon-an-escape-standalone/` — Python or Docker |
| | `SHA256SUMS.txt` | checksums |
| ☸️ Kubernetes v0.1.0 (`k8s-v0.1.0`) | `ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip` | `once-upon-an-escape/` — cluster scripts, manifest, image sources |
| | `SHA256SUMS.txt` | checksums |

The same notes, zips and checksums are kept in [`release/v0.1.0/`](../../release/v0.1.0/), together with an unpacked copy of each zip for browsing file by file.

Verify a download:

```bash
sha256sum -c SHA256SUMS.txt --ignore-missing          # Linux / macOS
```

```powershell
Get-FileHash .\ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip -Algorithm SHA256   # Windows
```

## Versions used

| Component | Version |
|---|---|
| Debian | 13 (trixie) |
| Kubernetes (kubeadm, kubelet, kubectl) | 1.34 (tested 1.34.13) |
| containerd | Debian package |
| Calico | v3.31.5 |
| MetalLB | v0.14.8 |
| Python (image) | 3.13-slim; 3.10+ for standalone |
| three.js | 0.170.0 |
| Assets | Poly Haven, CC0 1.0 |

---

[↑ Documentation](../README.md)
