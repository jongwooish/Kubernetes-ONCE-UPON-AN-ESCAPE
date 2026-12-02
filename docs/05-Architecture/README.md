# 05 · Architecture

**English** | [한국어](README/README.ko.md) | [日本語](README/README.ja.md) | [简体中文](README/README.zh-CN.md) | [Español](README/README.es.md) | [Français](README/README.fr.md)

[← Documentation](../README.md) · Previous: [04 · Concepts](../04-Concepts/README.md) · Next: [06 · Configuration →](../06-Configuration/README.md)

How the game is put together: the server, the browser client, the theme engine, and how the same code runs in four editions.

## Contents

1. [Design goals](#1-design-goals)
2. [One codebase, four editions](#2-one-codebase-four-editions)
3. [The Kubernetes edition](#3-the-kubernetes-edition)
4. [Server modules](#4-server-modules)
5. [Browser client modules](#5-browser-client-modules)
6. [What happens when you open a lock](#6-what-happens-when-you-open-a-lock)
7. [Booking a theme](#7-booking-a-theme)
8. [Co-op synchronisation](#8-co-op-synchronisation)
9. [The theme engine](#9-the-theme-engine)
10. [Keeping answers secret](#10-keeping-answers-secret)
11. [Graphics pipeline](#11-graphics-pipeline)
12. [The web edition's offline engine](#12-the-web-editions-offline-engine)
13. [The Windows app](#13-the-windows-app)
14. [Build and release pipeline](#14-build-and-release-pipeline)

---

## 1. Design goals

| Goal | Decision |
|---|---|
| Easy to run anywhere | Python **standard library only** — no `pip install`, no framework |
| A real Kubernetes workload | every booking creates and deletes a **real Pod** through the Kubernetes API |
| Fair puzzles | answers are **checked on the server**; the browser never receives them |
| Pretty but light | 3D drawing happens **in the browser** (three.js); the server only checks rules |
| Same game everywhere | one rule engine (`server/run.py`) used by the lobby, room Pods, standalone and the Windows app; a faithful JavaScript port for the web edition |
| Content without code | themes are **JSON data**; a theme can be added with a ConfigMap |

## 2. One codebase, four editions

```mermaid
flowchart TB
  subgraph CODE["Same repository"]
    S[server/*.py<br>rules + HTTP]
    W[web/<br>three.js client]
    D[data/themes/*.json]
  end
  CODE --> K8S["☸️ Kubernetes<br>lobby Pod + room Pods"]
  CODE --> SA["🐍 Standalone<br>one Python process"]
  CODE --> EXE["🪟 Windows app<br>PyInstaller .exe"]
  CODE --> WEB["🌐 Web edition<br>GitHub Pages, no server"]
```

| | Where the rules run | Where rooms live | Saves | Co-op |
|---|---|---|---|---|
| ☸️ Kubernetes | lobby Pod + **one room Pod per booking** | namespace `escape-rooms` | hostPath `/var/lib/escape` on `kube-cp` | ✅ |
| 🐍 Standalone | one Python process | in memory (`ESCAPE_SESSION_PODS=0`) | `.save/` or `./save/` | ✅ |
| 🪟 Windows app | one Python process inside the `.exe` | in memory | `%LOCALAPPDATA%\OnceUponAnEscape\save` | ✅ |
| 🌐 Web | the browser (`web/js/offline.js`) | in the page | `localStorage` | — |

The switch between "room Pod" and "in memory" is one environment variable. If creating a Pod fails (or the `ESCAPE_MAX_ROOMS` limit is reached), the lobby **falls back to an in-memory room** automatically, so a player is never refused.

## 3. The Kubernetes edition

```mermaid
flowchart LR
  B([Browser]) -->|http://192.168.126.100| LB[MetalLB IP]
  LB --> SVC[Service escape :80]
  SVC --> L["escape-lobby Pod :8080<br>ESCAPE_MODE=lobby<br>web · shop · booking · profiles"]
  L -->|kubectl apply / wait / delete| API[(Kubernetes API)]
  API --> R1["room-tower-a1b2c3<br>ESCAPE_MODE=room"]
  API --> R2["room-mirror-d4e5f6<br>ESCAPE_MODE=room"]
  L -->|POST /room/&lt;action&gt;| R1
  L -->|POST /room/&lt;action&gt;| R2
  L --- P[(/save<br>players/*.json)]
```

- The **lobby** serves the web client, keeps player profiles, sells shop items, and owns the list of active sessions.
- A **room Pod** runs exactly one `Run` (one theme, one game) and nothing else. It has no disk and no Service.
- The browser only ever talks to the lobby. The lobby forwards game actions to the right room Pod by its Pod IP.

## 4. Server modules

All under [`server/`](../../server/) — about 1,300 lines of Python.

| File | Role |
|---|---|
| `main.py` | HTTP server (`ThreadingHTTPServer`). Serves `web/`, routes `/api/*` in lobby mode and `/room/*` in room mode, serves `/assets/` from `ESCAPE_ASSET_DIR` when set |
| `sessions.py` | Bookings. Creates room Pods (`_pod_manifest`, `_start_pod`), forwards actions (`action` → `_room_call`), co-op join codes, ends sessions, a background **reaper** that removes forgotten sessions, and the room board (`rooms`) |
| `run.py` | **The rule engine.** One `Run` = one game: inventory, opened locks, flags, toggles, hints, diaries, dialogue, choices, boss, endings, co-op positions, `rev` counter. `dispatch(action, body)` maps HTTP actions to methods |
| `store.py` | Player profiles (one JSON per nickname): coins, shop, cosmetics, unlocks, records, endings, diaries, grades, leaderboard |
| `achievements.py` | 23 achievements: a `check(profile, context)` function and a reward each |
| `themes.py` | Loads `data/themes/*/theme.json` and custom themes from `/extra-themes`; `public()` strips everything secret before sending a theme to the browser |

## 5. Browser client modules

All under [`web/js/`](../../web/js/) — ES modules, no build step. three.js 0.170 comes from a CDN through an import map in `index.html`.

| File | Role |
|---|---|
| `main.js` | Game loop and glue: login → lobby → room, input, timers, co-op polling, applying server results |
| `api.js` | `fetch` wrapper with the `X-Player` header; switches to `offline.js` in the web edition |
| `offline.js` | JavaScript port of `run.py` + `store.py` + `achievements.py` for the web edition |
| `world.js` | three.js scene: rooms, lights, HDRI, post-processing, collisions, doors, camera, other players |
| `props.js` | Builds each object (desk, chest, mirror …) from glTF models or built-in shapes, plus animations |
| `assets.js` / `materials.js` | Loads the downloaded Poly Haven models, PBR textures and HDRIs; falls back to procedural materials |
| `avatar.js` | 3D character for the preview and for co-op partners |
| `hud.js` | In-game windows: inspect, 3D object viewer, locks, hint phone, journal, toasts |
| `screens.js` | Title, login, lobby tabs, shop, character, achievements, rankings, settings, tutorial, results |
| `story.js` / `portraits.js` | Cutscenes and dialogue with speaker portraits (SVG) |
| `posters.js` | Theme poster art |
| `sfx.js` | Sound effects and room ambience made with WebAudio (no audio files) |
| `i18n.js` / `settings.js` | Six-language strings from `web/i18n/*.json`; settings in `localStorage` |

## 6. What happens when you open a lock

```mermaid
sequenceDiagram
  autonumber
  participant B as Browser (main.js)
  participant L as Lobby (sessions.action)
  participant R as Room Pod (run.Run)
  B->>L: POST /api/run/unlock {obj:"chest", code:"0820"}<br>X-Player: <your id>
  L->>L: find your session → Pod IP
  L->>R: POST http://10.244.1.23:8080/room/unlock
  R->>R: normalise code, compare with the answer
  R-->>L: {ok:true, effects:[{open:"chest"}, {reveal:"letter"}], state:{…, rev:42}}
  L-->>B: same JSON
  B->>B: play the open animation, show the new object, update HUD
```

- The answer stays inside the room Pod. The browser only learns *whether* the code was right.
- Every successful action returns the **full new state** and increases `rev`.

## 7. Booking a theme

```mermaid
sequenceDiagram
  autonumber
  participant B as Browser
  participant L as Lobby
  participant K as Kubernetes API
  participant R as New room Pod
  B->>L: POST /api/book {theme:"tower", use:{hourglass:1}}
  L->>L: theme unlocked? rooms < ESCAPE_MAX_ROOMS?
  L->>K: kubectl apply (Pod room-tower-xxxxxx)
  K->>R: schedule on a node with escape.io/image=ready, start container
  L->>K: kubectl wait --for=condition=Ready (≤ 90 s)
  R-->>K: readiness /room/health OK
  L->>K: get Pod IP
  L-->>B: {ok, session:{mode:"pod", pod, node, code:"KQ7M"}, state}
  Note over B,R: … playing …
  B->>L: POST /api/finish
  L->>R: final state
  L->>L: store.finish → coins, grade, ending, achievements
  L->>K: kubectl delete pod (no wait)
```

The full life cycle — including time-outs, the reaper and co-op leaving — is in [07 · Sessions](../07-Sessions/README.md).

## 8. Co-op synchronisation

Co-op uses **polling**, not WebSockets, to stay within the standard library.

| Timer | Interval | Request | Purpose |
|---|---|---|---|
| `tick` | 250 ms | (local) | timer display, prompts |
| `sendPos` | 300 ms | `POST /api/run/pos` | send my position, receive partners' positions, `rev`, status, time left |
| `sync` | 5 s | `POST /api/run/state` | full state as a safety net |

When `pos` returns a **different `rev`**, the client fetches the full state at once. So when a partner opens a lock, everyone sees it within about 0.3 seconds. Partners who have not sent a position for 6 seconds disappear from the view.

All members of a party share **one `Run`** (in one room Pod). Leaving only records *abandoned* for that player; the Pod is deleted when the last member leaves.

## 9. The theme engine

A theme is a JSON file ([`data/themes/<id>/theme.json`](../../data/themes/)) generated by [`tools/themes/`](../../tools/themes/). Main parts:

| Key | Content |
|---|---|
| `title`, `tagline`, `story`, `genre`, `difficulty`, `fear`, `activity`, `minutes`, `unlock`, `ticket_price` | card information |
| `zones`, `rooms`, `spawn`, `palette`, `decor` | the four areas, their size and look |
| `objects` | everything you can inspect: `inspect`, `take`, `lock` (or `lock.stages`), `use`, `talk`, `toggle`, `hidden` |
| `items`, `combos` | inventory items and A + B → C recipes |
| `toggle_groups` | mechanisms solved by a combination of turned objects |
| `speakers`, `intro`, `scenes`, `diaries`, `endings` | story: portraits, cutscenes, records, endings with `needs` |
| `hints` | hint code → list of hint levels |
| `solution`, `expect_ending` | the full solution path, used by automated tests |

Things that happen are written as a list of **effects**:

| Effect | Meaning |
|---|---|
| `open` / `anim` | open an object / play its animation |
| `reveal` / `remove` | show a hidden object / remove one |
| `give` | put an item in the inventory |
| `flag` / `unflag` | set or clear a story flag (choices, endings) |
| `msg` | show a message |
| `scene` / `event` | play a cutscene / record an event for achievements |
| `goto` | move the player (new area) |
| `fx` | sound, light flicker, camera shake |
| `boss` | start a boss fight |
| `escape` | the exit — finishes the run and decides the ending |

A dialogue (`talk`) is a list of nodes. The engine picks the most advanced node whose `needs` are met. A choice is only recorded when it has effects, which is what keeps *"Not yet…"* repeatable and lets **redeem dialogues** (`unflag`) undo a bad choice.

`tools/themes/test_v2.py` plays every theme's `solution` through the real engine and checks that the expected ending is reached; `check_space.py` checks that no object or spawn point overlaps furniture.

## 10. Keeping answers secret

Before a theme is sent to the browser, `themes.public()` removes:

- every lock `answer` (also inside `stages`) and `on_stage` effects,
- `hints`, `solution`, `toggle_groups` solutions,
- scene and dialogue **effects** (the browser sees the text, not what it will unlock).

The browser asks the server about everything. In the web edition the rules run in the browser by design, so a determined player could read the data — that edition is for convenience, not competition.

## 11. Graphics pipeline

```mermaid
flowchart LR
  A[Poly Haven CC0<br>models · textures · HDRIs] -->|scripts/fetch_assets.py| I[web/assets/ph/*<br>+ index.json]
  I --> G[GLTFLoader / RGBELoader]
  G --> S[three.js scene<br>PBR materials, shadows]
  S --> P[EffectComposer]
  P --> P1[GTAO<br>ambient occlusion]
  P1 --> P2[Outline<br>highlight]
  P2 --> P3[UnrealBloom<br>glow]
  P3 --> P4[SMAA<br>anti-aliasing]
  P4 --> O[Screen]
```

- `fetch_assets.py` reads [`web/assets/manifest.json`](../../web/assets/manifest.json): 61 models (1k), 16 textures (2k), 8 HDRIs (1k). It writes `index.json` with **relative** URLs, so the same files work under `/`, under a GitHub Pages sub-path and from the `.exe`.
- Objects are snapped onto surfaces by ray casting, so books lie on tables instead of floating.
- **Graphics quality** switches the expensive parts: *Low* = bloom only, *Medium* = + gold outline on the aimed object and SMAA, *High* = + ambient occlusion (GTAO) and soft real-time shadows.
- Missing assets never block the game: every prop has a built-in fallback shape.

## 12. The web edition's offline engine

`tools/build_static.py` copies `web/` and writes the theme data as `data/themes/<id>.json` plus `index.json`, and sets `window.ESCAPE_STATIC = true`. In that mode `api.js` sends every call to `offlineCall()` in `offline.js`, which implements the same rules as the Python server and stores profiles in `localStorage`.

A Node.js test plays all five themes through `offline.js` and compares coins, grades and endings with the Python server — both give the same results.

## 13. The Windows app

[`desktop/launcher.py`](../../desktop/launcher.py), packed by PyInstaller into one `.exe`:

1. Sets `ESCAPE_SAVE_DIR`, `ESCAPE_ASSET_DIR` to `%LOCALAPPDATA%\OnceUponAnEscape\…` and `ESCAPE_SESSION_PODS=0`.
2. On the first start, runs `fetch_assets.py` to download the 3D assets into that folder.
3. Finds a free port from 8080 upward and starts `server.main`.
4. Opens the default browser.

## 14. Build and release pipeline

| Workflow | Trigger | What it does |
|---|---|---|
| [`pages.yml`](../../.github/workflows/pages.yml) | push to `main` | `tools/build_static.py` → deploys the web edition to GitHub Pages |
| [`release.yml`](../../.github/workflows/release.yml) | tag `play-v*` | builds the `.exe` on Windows + the standalone zip → release **🎮 Play** with `RELEASE_NOTES_PLAY.md` and `SHA256SUMS.txt` |
| [`release.yml`](../../.github/workflows/release.yml) | tag `k8s-v*` | builds the Kubernetes zip → release **☸️ Kubernetes** with `RELEASE_NOTES_K8S.md` and `SHA256SUMS.txt` |
| [`privacy-check.yml`](../../.github/workflows/privacy-check.yml) | push to `main` / PR | fails if keys, tokens or private paths are committed |

`tools/build_release.py` builds both zips with one top-level folder each (`once-upon-an-escape/` and `once-upon-an-escape-standalone/`) and no nested zips.

---

Next: [06 · Configuration →](../06-Configuration/README.md)
