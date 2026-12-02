# Changelog

**English** | [한국어](CHANGELOG.ko.md) | [日本語](CHANGELOG.ja.md) | [简体中文](CHANGELOG.zh-CN.md) | [Español](CHANGELOG.es.md) | [Français](CHANGELOG.fr.md)

All notable changes are listed here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and versions follow [Semantic Versioning](https://semver.org/). One version is published as two releases: **🎮 Play** (tag `play-vX.Y.Z`) and **☸️ Kubernetes** (tag `k8s-vX.Y.Z`).

## [Unreleased]

### Planned

- Theme story text in 日本語, 简体中文, Español and Français (menus are already translated).
- A code-signed Windows app.
- Several lobby replicas with sessions in an external store.
- More themes.

## [0.1.0] - 2026-12-03 — Play v0.1.0 · Kubernetes v0.1.0

First public release. Links: [🎮 Play v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0) · [☸️ Kubernetes v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/k8s-v0.1.0) · [web edition](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/)

### Added — the game

- **Five fairy-tale themes, four areas each**: *The Girl in the High Tower*, *The Castle of the Rose and the Beast*, *The Witch of the Candy House* (horror), *The Queen in the Mirror*, *The Midnight Ball* (finale with a boss fight).
- **Story**: opening cutscenes, scene changes between areas, 21 diaries and letters, characters you can talk to, choices with consequences, **three endings per theme** (true / normal / bad).
- **Speaker portraits** above the dialogue (you on the left, the other character on the right), dialogue log, skip with summary, auto mode.
- **Escape-room mechanics**: number, letter and direction locks; multi-stage puzzle boxes; mirror writing; three turning mirrors that bounce a light beam; UV writing; item combining (`Tab`); keys and tools; a boss fight with symbols.
- **Hint phone** with hint codes printed on clues (2 levels each, 3 hints per game), **lock assist** option, clue ↔ lock symbols.
- **3D object viewer**: turn small objects to find clues on the back.
- **Photo-realistic look**: CC0 photo-scanned models, PBR textures and HDRI lighting from Poly Haven, real-time shadows, ambient occlusion, outline highlight, bloom, SMAA, dust particles, room ambience and sound effects made with WebAudio.
- **Animations**: locks, doors, drawers, boxes, items flying into the inventory, focus zoom, light flicker and camera shake for events.
- **Progress**: nickname profiles, coins, grades S–F, best records, rankings, **23 achievements** with titles and cosmetics.
- **Character customization**: skin, hair style and colour, eye colour, outfit, gloves, lantern colour, title — with a rotating 3D preview.
- **Shop**: hint passes, hourglasses, magnifier, UV torch, theme map, theme passes and cosmetics.
- **Tutorial** (7 steps) on the first game and **help** with `F1`.
- **Co-op** for up to four players with a 4-letter join code; shared inventory, timer and locks; partners visible in the room.
- **Six UI languages**: English, 한국어, 日本語, 简体中文, Español, Français.

### Added — Kubernetes and Docker

- **One room Pod per booking**: the lobby creates a private Pod in `escape-rooms` through the Kubernetes API, waits for its readiness probe, forwards game actions to it and deletes it when the last player leaves.
- Placement on nodes labelled `escape.io/image=ready`, spread with pod anti-affinity, allowed on the control plane by toleration.
- Least-privilege RBAC: the lobby's ServiceAccount may only manage Pods in `escape-rooms`.
- Automatic fallback to in-memory rooms when Pods are off (`ESCAPE_SESSION_PODS=0`), the limit `ESCAPE_MAX_ROOMS` is reached, or a Pod fails.
- Three clean-up safety nets: game timer, reaper thread, `activeDeadlineSeconds`.
- Custom themes from the ConfigMap `escape-custom-themes`, passed to room Pods inline; example theme `examples/custom-theme/lantern.json`.
- Room board in the lobby: running rooms with node and Pod IP.
- `cluster/01–06`: scripts to build a three-node kubeadm cluster on VMware Workstation (Debian 13, containerd, Kubernetes 1.34, Calico v3.31.5, MetalLB v0.14.8) and a test app.
- `scripts/build-and-deploy.sh`: build with Podman, import into containerd, copy to workers (`DISTRIBUTE=0` to skip), label nodes, deploy, wait.

### Added — editions and publishing

- **Web edition** on GitHub Pages: the rules run in the browser (`offline.js`), progress in `localStorage`.
- **Windows app**: one `.exe` (PyInstaller) that downloads the assets on first start and opens the browser.
- **Standalone edition**: `start.bat` / `start.sh` / `docker compose`.
- Documentation in six languages: get started, how to play, game guide, concepts, architecture, configuration, sessions, troubleshooting with screenshots, reference.
- Issue forms and an issue guide in six languages, security policy, contributing guide.
- GitHub Actions: Pages deploy, two-edition release with checksums, privacy check.

### Changed

- Started as the prototype *ORBIT: Escape the Loop* (one room per theme); redesigned as *ONCE UPON AN ESCAPE* with fairy-tale themes and four areas each. Names changed from `orbit-*` to `escape-*`.
- Pure first person: the hands were removed and the lantern light moved above the head.
- Puzzles that depended on English words now use numbers or symbols, so every language can solve them.
- Cluster scripts print English (the VM console cannot draw Korean).

### Fixed

- Bad choices could lock players out of the true ending — choices without effects are no longer recorded, final choices are marked 🔒, and every theme has a dialogue that undoes the bad choice.
- Returning from area 2 to area 1 left the player stuck inside the desk; arrival points and the trapdoor were moved and movement now escapes overlaps (`nearestFree`).
- Objects floating above furniture; duplicate overlapping models.
- Hands and lantern glare far too bright.
- Keyboard handlers of closed lock windows still reacting; `Esc` handlers stacking.
- Leaving a co-op game ended it for everyone — now only the leaving player is recorded as abandoned.
- The reaper thread could stop after an error.
- Request logging crashed on some status codes.
- Pod labels with non-ASCII nicknames were rejected — the player label is now a hash.
- The asset index was overwritten by `COPY web/` in the image build.
- `ValueError` from Kubernetes service link variables — `enableServiceLinks: false`.
- Pods stuck in `ContainerCreating` on Debian — containerd CNI `bin_dir` set to `/opt/cni/bin`.
- `apt update` failing on VMs installed from the ISO — `cdrom` sources disabled and a mirror added.
- The puzzle box `glow` helper was shadowed by a local variable; shared gold material no longer changes colour.

### Known issues

- Theme story text is English in 日本語, 简体中文, Español and Français.
- The `.exe` is not code-signed; SmartScreen asks once.
- Active games are lost when the lobby restarts (sessions live in memory).
- The web edition has no co-op.

[Unreleased]: https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/compare/play-v0.1.0...HEAD
[0.1.0]: https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0
