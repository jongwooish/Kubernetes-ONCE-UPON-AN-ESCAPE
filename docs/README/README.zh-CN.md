# 文档

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | **简体中文** | [Español](README.es.md) | [Français](README.fr.md)

[← 返回项目 README](../../README/README.zh-CN.md)

文档分为两条路线。选适合你的一条即可，不需要两条都看。

```mermaid
flowchart LR
  S([从这里开始]) --> P{你想做什么？}
  P -- "只想玩游戏" --> G1[01 入门] --> G2[02 玩法] --> G3[03 游戏指南]
  P -- "在 Kubernetes / Docker 上运行" --> K1[04 概念] --> K2[05 架构] --> K3[06 配置] --> K4[07 会话]
  G3 -.-> T[08 故障排查]
  K4 -.-> T
  T -.-> R[09 参考]
```

## 🎮 路线 A —— 只想玩游戏

| | 章节 | 内容 |
|---|---|---|
| 1 | [01 · 入门](../01-Get-Started/README/README.zh-CN.md) | 选择版本（网页、Windows `.exe`、独立版）、需要什么、安装、局域网合作、存档位置、更新与卸载 |
| 2 | [02 · 玩法](../02-How-to-Play/README/README.zh-CN.md) | 操作、界面、调查、物品与组合、各种锁、提示电话、手记、对话与选择、结局与评级、合作、大厅（商店、角色、成就、排行榜、设置） |
| 3 | [03 · 游戏指南](../03-Game-Guide/README/README.zh-CN.md) | 世界观与五个主题、区域与角色、结局如何决定、23 项成就、无剧透提示、完整攻略（折叠） |

## ☸️ 路线 B —— Kubernetes / Docker

| | 章节 | 内容 |
|---|---|---|
| 4 | [04 · 概念](../04-Concepts/README/README.zh-CN.md) | 通俗理论：容器与虚拟机、镜像、Docker / Podman / containerd、Kubernetes 组件、Pod、Deployment、Service、Namespace、RBAC、CNI、LoadBalancer、标签与亲和性、探针 —— 以及本游戏在哪里用到它们 |
| 5 | [05 · 架构](../05-Architecture/README/README.zh-CN.md) | 游戏是如何构建的：一个镜像两种角色、大厅与房间 Pod、请求流程、合作同步、网页版离线引擎、Windows 应用 |
| 6 | [06 · 配置](../06-Configuration/README/README.zh-CN.md) | 逐步操作：搭建集群 → 部署游戏 → 工作节点上的房间 Pod → Docker / 独立版 → 自定义主题 → 所有设置项 |
| 7 | [07 · 会话](../07-Sessions/README/README.zh-CN.md) | 从预约到清理的游戏会话、房间 Pod 的生命周期、合作、存档 —— 以及本项目的开发记录 |

## 🧰 通用

| | 章节 | 内容 |
|---|---|---|
| 8 | [08 · 故障排查](../08-Troubleshooting/README/README.zh-CN.md) | 开发和游玩中真实遇到的问题，附截图和解决方法 |
| 9 | [09 · 参考](../09-Reference/README/README.zh-CN.md) | 仓库中的所有脚本和文件、HTTP API、主题 JSON、发布文件和校验和 |

## 下载

| 发布 | 文件 |
|---|---|
| [🎮 Play v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0) | [`OnceUponAnEscape-v0.1.0.exe`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe) · [`ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) · `SHA256SUMS.txt` |
| [☸️ Kubernetes v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/k8s-v0.1.0) | [`ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip) · `SHA256SUMS.txt` |
| 🌐 网页版 | https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/ |

同样的文件也保存在仓库的 [`release/v0.1.0/`](../../release/v0.1.0/) 中。

## 约定

- 除非另有说明，Kubernetes 命令都**在 `kube-cp` 上以 root** 运行。
- 截图中的**红框**标出了要看的地方。
- `192.168.126.x` 是作者的 VMware NAT 网段，请换成你自己的 —— [确认方法](../06-Configuration/01-Cluster-Setup/README/README.zh-CN.md#先确认网段)。
- 标有 **NOTE / TIP / IMPORTANT / WARNING** 的方框，请在运行其下方命令之前阅读。
