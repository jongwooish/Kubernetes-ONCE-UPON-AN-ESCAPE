# Documentation

**English** | [한국어](README/README.ko.md) | [日本語](README/README.ja.md) | [简体中文](README/README.zh-CN.md) | [Español](README/README.es.md) | [Français](README/README.fr.md)

[← Back to the project README](../README.md)

The documentation is split into two tracks. Pick the one that fits you — you never need both.

```mermaid
flowchart LR
  S([Start here]) --> P{What do you want?}
  P -- "Just play" --> G1[01 Get Started] --> G2[02 How to Play] --> G3[03 Game Guide]
  P -- "Run it on Kubernetes / Docker" --> K1[04 Concepts] --> K2[05 Architecture] --> K3[06 Configuration] --> K4[07 Sessions]
  G3 -.-> T[08 Troubleshooting]
  K4 -.-> T
  T -.-> R[09 Reference]
```

## 🎮 Track A — Just play

| | Section | What you will find |
|---|---|---|
| 1 | [01 · Get Started](01-Get-Started/README.md) | Which edition to pick (web, Windows `.exe`, standalone), what you need, install, LAN co-op, where saves live, update and uninstall |
| 2 | [02 · How to Play](02-How-to-Play/README.md) | Controls, the screen, inspecting, items and combining, every lock type, hint phone, journal, dialogue and choices, endings and grades, co-op, the lobby (shop, character, achievements, rankings, settings) |
| 3 | [03 · Game Guide](03-Game-Guide/README.md) | The world and the five themes, their areas and characters, how endings are decided, all 23 achievements, spoiler-free hints, and full walkthroughs (folded) |

## ☸️ Track B — Kubernetes / Docker

| | Section | What you will find |
|---|---|---|
| 4 | [04 · Concepts](04-Concepts/README.md) | Easy theory: containers vs VMs, images, Docker / Podman / containerd, the parts of Kubernetes, Pod, Deployment, Service, Namespace, RBAC, CNI, LoadBalancer, labels and affinity, probes — and where this game uses each one |
| 5 | [05 · Architecture](05-Architecture/README.md) | How the game is built: one image with two roles, lobby and room Pods, request flow, co-op sync, the web edition's offline engine, the Windows app |
| 6 | [06 · Configuration](06-Configuration/README.md) | Step by step: build the cluster → deploy the game → room Pods on workers → Docker / standalone → custom themes → every setting |
| 7 | [07 · Sessions](07-Sessions/README.md) | A game session from booking to clean-up, room Pod lifecycle, co-op, saves — and the development log of how this project was built |

## 🧰 Both tracks

| | Section | What you will find |
|---|---|---|
| 8 | [08 · Troubleshooting](08-Troubleshooting/README.md) | Every real problem met while building and playing, with screenshots and fixes |
| 9 | [09 · Reference](09-Reference/README.md) | Every script and file in the repository, HTTP API, theme JSON format, release files and checksums |

## Downloads

| Release | Files |
|---|---|
| [🎮 Play v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0) | [`OnceUponAnEscape-v0.1.0.exe`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe) · [`ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) · `SHA256SUMS.txt` |
| [☸️ Kubernetes v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/k8s-v0.1.0) | [`ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip) · `SHA256SUMS.txt` |
| 🌐 Web edition | https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/ |

The same files are also kept in the repository under [`release/v0.1.0/`](../release/v0.1.0/).

## Conventions

- Kubernetes commands run **as root on `kube-cp`** unless a step says otherwise.
- **Red boxes** in screenshots mark what to look at.
- `192.168.126.x` addresses are the author's VMware NAT subnet. Replace them with yours — [how to check](06-Configuration/01-Cluster-Setup/README.md#check-your-subnet-first).
- `>` blocks marked **NOTE / TIP / IMPORTANT / WARNING** are worth reading before you run the command below them.
