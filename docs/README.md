# Documentation

**English** | [한국어](README/README.ko.md) | [日本語](README/README.ja.md) | [简体中文](README/README.zh-CN.md) | [Español](README/README.es.md) | [Français](README/README.fr.md)

[← Back to the project README](../README.md)

## 🎮 For players

| | |
|---|---|
| [01-Play](01-Play/README.md) | Web edition, Windows app, standalone edition, controls, co-op on your LAN, where progress is saved |
| [05-Game-Guide](05-Game-Guide/README.md) | The five themes, every mechanic, spoiler-free hints, achievements and endings |

## ☸️ For Kubernetes / Docker

| | |
|---|---|
| [02-Configuration](02-Configuration/README.md) | Step by step: build the cluster → deploy the game → room Pods on workers, co-op and custom themes |
| [03-Sessions](03-Sessions/README.md) | How a booking becomes a room Pod, how co-op stays in sync, environment variables and the HTTP API |
| [04-Troubleshooting](04-Troubleshooting/README.md) | Every real problem met while building this project, with screenshots and fixes |

## Conventions

- Commands run **as root on `kube-cp`** unless a step says otherwise.
- Red boxes in screenshots mark what to look at.
- `192.168.126.x` addresses are the author's VMware NAT subnet. Replace them with yours.
