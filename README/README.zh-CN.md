<div align="center">

# Kubernetes: ONCE UPON AN ESCAPE

**五个童话，五间密室。每位玩家都有一个专属的 Kubernetes Pod。**

在浏览器里玩的第一人称 3D 密室逃脱 —— 背后是一个可以动手学习的 Kubernetes 项目。

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | **简体中文** | [Español](README.es.md) | [Français](README.fr.md)

![Release](https://img.shields.io/github/v/release/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE?style=for-the-badge&color=e8c77a) ![Kubernetes](https://img.shields.io/badge/Kubernetes-1.34-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white) ![Docker](https://img.shields.io/badge/Docker%20%2F%20Podman-2496ED?style=for-the-badge&logo=docker&logoColor=white) ![three.js](https://img.shields.io/badge/three.js-r170-000000?style=for-the-badge&logo=threedotjs&logoColor=white) ![Python](https://img.shields.io/badge/Python-stdlib%20only-3776AB?style=for-the-badge&logo=python&logoColor=white) ![Languages](https://img.shields.io/badge/UI-6%20languages-8A2BE2?style=for-the-badge) [![License: MIT](https://img.shields.io/badge/License-MIT-2ea44f?style=for-the-badge)](../LICENSE)

[▶ 在浏览器中游玩](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/) · [下载](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases) · [文档](../docs/README/README.zh-CN.md) · [更新日志](../CHANGELOG/CHANGELOG.zh-CN.md) · [报告问题](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)

[![Play in browser](https://img.shields.io/badge/▶_在浏览器中游玩-无需安装-e8c77a?style=for-the-badge)](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/) [![Download for Windows](https://img.shields.io/badge/⬇_Windows_.exe-Play_v0.1.0-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe) [![Kubernetes edition](https://img.shields.io/badge/☸_Kubernetes_zip-k8s_v0.1.0-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white)](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip)

<img src="../docs/images/title.jpg" width="880" alt="标题画面">

</div>

> 💬 **发现 bug、卡关了，或者有想法？** 欢迎[提交 Issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)，六种语言都可以。请参阅[如何报告问题](#如何报告问题)。

## 目录

- [选择游玩方式](#选择游玩方式)
- [🎮 只想玩游戏](#-只想玩游戏)
- [☸️ 在 Kubernetes / Docker 上运行](#️-在-kubernetes--docker-上运行)
- [内容一览](#内容一览)
- [架构](#架构)
- [截图](#截图)
- [文档](#文档)
- [项目结构](#项目结构)
- [如何报告问题](#如何报告问题)
- [路线图](#路线图)
- [致谢与许可](#致谢与许可)
- [作者](#作者)

---

## 选择游玩方式

| 我想… | 使用 | 需要 |
|---|---|---|
| **现在就玩** | [▶ 网页版](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/) | 浏览器。无需安装 |
| 在 Windows 上双击就玩 | [⬇ `OnceUponAnEscape-v0.1.0.exe`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe) | Windows 10/11（64 位） |
| 和同一 Wi-Fi 下的朋友一起玩 | Windows 应用，或 [⬇ `…-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) | Windows 应用、Python 3.10+ **或** Docker |
| 用真实工作负载学习 Kubernetes | [⬇ `…-k8s.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip) | 一个 kubeadm 集群（附搭建指南） |

剧情、谜题、结局和成就在各个版本中都相同，只有*房间在哪里运行*不同。所有版本中浏览器都需要联网（three.js 和字体来自 CDN）。

所有文件和校验和：[🎮 Play v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0) · [☸️ Kubernetes v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/k8s-v0.1.0)

## 🎮 只想玩游戏

**1. 网页版（推荐）** —— 打开 **https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/** 并点击 *进入*。
进度保存在该浏览器中。网页版没有合作模式。

**2. Windows 应用** —— [下载 `OnceUponAnEscape-v0.1.0.exe`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe) 并双击。不需要 Python、Docker 或安装，只有一个文件。
首次启动会下载 3D 资源（几分钟），然后浏览器会自动打开。由于文件没有代码签名，Windows 可能显示 *“Windows 已保护你的电脑”*：点击 **更多信息 → 仍要运行**。

**3. 独立版（Linux / macOS / Docker）** —— 解压 [`ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip)，然后：

```bash
start.bat                         # Windows（双击）
./start.sh                        # Linux / macOS
docker compose up -d --build      # 或使用 Docker / Podman
```

朋友打开 `http://<你的电脑IP>:8080/`，输入你房间右上角显示的 **4 位加入码**。

操作：`WASD` 移动 · `Shift` 跑 · `E`/点击 调查 · `1–8` 拿起物品 · `Tab` 组合 · `H` 提示电话 · `J` 手记 · `F1` 帮助 · `Esc` 暂停。
完整指南：[docs/02-How-to-Play](../docs/02-How-to-Play/README/README.zh-CN.md) · 无剧透提示：[docs/03-Game-Guide](../docs/03-Game-Guide/README/README.zh-CN.md)

## ☸️ 在 Kubernetes / Docker 上运行

每当玩家预约一个主题，大厅就会请求 Kubernetes 为该玩家（或队伍）创建一个**专属房间 Pod**，游戏结束后将其删除。

```bash
# 在控制平面节点（kube-cp）上以 root 运行
unzip ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip && cd once-upon-an-escape     # 下载：k8s-v0.1.0 发布
sed -i 's/\r$//' scripts/*.sh                 # 仅当文件经过 Windows 时需要
./scripts/build-and-deploy.sh                  # DISTRIBUTE=0 会把所有房间都放在 kube-cp 上
# → 打开 http://192.168.126.100/
```

| 步骤 | 指南 |
|---|---|
| 0. 刚接触容器或 Kubernetes？先看通俗的理论 | [04 · 概念](../docs/04-Concepts/README/README.zh-CN.md) · [05 · 架构](../docs/05-Architecture/README/README.zh-CN.md) |
| 1. 在 VMware 上搭建三节点 kubeadm 集群（Debian 13、Calico、MetalLB） | [01-Cluster-Setup](../docs/06-Configuration/01-Cluster-Setup/README/README.zh-CN.md) |
| 2. 构建镜像并部署游戏 | [02-Deploy-Game](../docs/06-Configuration/02-Deploy-Game/README/README.zh-CN.md) |
| 3. 工作节点上的房间 Pod、合作、上限、自定义主题 | [03-Rooms-and-Scaling](../docs/06-Configuration/03-Rooms-and-Scaling/README/README.zh-CN.md) |
| 会话和房间 Pod 的工作原理 | [07-Sessions](../docs/07-Sessions/README/README.zh-CN.md) |

> [!IMPORTANT]
> `192.168.126.0/24`（游戏地址 `192.168.126.100`）是**作者电脑上的 VMware NAT 网段**。你的网段很可能不同 —— 请先阅读 [01-Cluster-Setup](../docs/06-Configuration/01-Cluster-Setup/README/README.zh-CN.md#先确认网段)。

## 内容一览

- **5 个主题 × 4 个区域** —— The Girl in the High Tower（高塔少女）· The Castle of the Rose and the Beast（玫瑰与野兽之城）· The Witch of the Candy House（糖果屋的女巫，恐怖）· The Queen in the Mirror（镜中王后）· The Midnight Ball（午夜舞会，Boss 战）
- **剧情** —— 每段对话都有说话者头像，可收集的日记和信件，有后果的选择，**每个主题 3 种结局**（真 / 普通 / 坏）。坏选择总能挽回
- **真正的密室机关** —— 数字锁、字母锁、方向锁，多段式机关盒，紫外线文字，可转动的镜子，物品组合，带提示码的提示电话，线索 ↔ 锁的符号
- **画面与氛围** —— Poly Haven 的 CC0 照片扫描家具、PBR 材质和 HDRI 照明，实时阴影、环境光遮蔽、灰尘、环境音和音效
- **进度** —— 昵称档案、23 项成就和称号、带 3D 预览的角色自定义、商店、排行榜
- **合作** —— 用加入码最多 4 人在同一个房间 Pod 里
- **6 种语言** —— English、한국어、日本語、简体中文、Español、Français（v0.1.0 的主题文本：韩文和英文）

## 架构

```mermaid
flowchart LR
  B([浏览器]) -->|192.168.126.100| LB[MetalLB<br>LoadBalancer]
  LB --> L[escape-lobby Pod<br>escape-system]
  L -->|kubectl apply / delete| K[(Kubernetes API)]
  K --> R1[room-tower-xxxx Pod<br>escape-rooms]
  K --> R2[room-rose-yyyy Pod<br>escape-rooms]
  L -->|/room/* 代理| R1
  L -->|/room/* 代理| R2
  L --- S[(hostPath<br>/var/lib/escape)]
```

- **一个镜像，两种角色** —— `ESCAPE_MODE=lobby`（网页、商店、预约）或 `ESCAPE_MODE=room`（一个主题、一局游戏）。
- **答案永远不会到达浏览器** —— 锁、提示和结局都在服务器上判定。
- **没有 Kubernetes 也没关系** —— 设置 `ESCAPE_SESSION_PODS=0` 后，房间在同一进程中运行（独立版和 Windows 版）；网页版在浏览器中运行相同的规则。

## 截图

| 大厅 | 剧情 |
|---|---|
| <img src="../docs/images/lobby-themes.jpg" width="430"> | <img src="../docs/images/intro-portraits.jpg" width="430"> |

更多截图见 [docs/02-How-to-Play](../docs/02-How-to-Play/README/README.zh-CN.md)。

## 文档

| | |
|---|---|
| [01 · 入门](../docs/01-Get-Started/README/README.zh-CN.md) | 选择版本、安装、局域网合作、存档 |
| [02 · 玩法](../docs/02-How-to-Play/README/README.zh-CN.md) | 操作、物品、锁、提示、对话、结局、合作、大厅 |
| [03 · 游戏指南](../docs/03-Game-Guide/README/README.zh-CN.md) | 主题、角色、结局、成就、提示、攻略 |
| [04 · 概念](../docs/04-Concepts/README/README.zh-CN.md) | 通俗理论：容器、镜像、Kubernetes 对象、CNI、LoadBalancer |
| [05 · 架构](../docs/05-Architecture/README/README.zh-CN.md) | 大厅与房间 Pod、请求流程、合作同步、离线引擎 |
| [06 · 配置](../docs/06-Configuration/README/README.zh-CN.md) | 集群搭建 → 部署 → 扩展 → Docker → 自定义主题 → 设置项 |
| [07 · 会话](../docs/07-Sessions/README/README.zh-CN.md) | 从预约到清理的游戏会话，以及开发记录 |
| [08 · 故障排查](../docs/08-Troubleshooting/README/README.zh-CN.md) | 开发过程中真实遇到的问题，附截图 |
| [09 · 参考](../docs/09-Reference/README/README.zh-CN.md) | 脚本和文件、HTTP API、主题 JSON、发布文件 |

## 项目结构

```text
Kubernetes-ONCE-UPON-AN-ESCAPE/
├── server/        ← 游戏服务器（仅 Python 标准库）：大厅、房间、会话、存储、成就
├── web/           ← 浏览器客户端：three.js 引擎、界面、6 种语言文本、网页版离线引擎
├── data/themes/   ← 5 个主题（由 tools/themes 生成）
├── k8s/           ← escape.yaml：命名空间、RBAC、大厅 Deployment、LoadBalancer Service
├── cluster/       ← 搭建 kubeadm 集群的 01–06 脚本
├── scripts/       ← build-and-deploy.sh、fetch_assets.py（Poly Haven CC0 资源）
├── standalone/    ← 独立版的 start.bat / start.sh / docker-compose.yml
├── desktop/       ← Windows .exe 启动器（PyInstaller）
├── examples/      ← 自定义主题示例
├── tools/         ← 网页版和发布构建器、主题生成器和测试
├── release/       ← v0.1.0 的 zip、解压文件和校验和
├── docs/          ← 6 种语言的文档
├── CHANGELOG/     ← 6 种语言的更新日志
└── .github/       ← Issue 表单和指南、Pages / 发布 / 隐私检查工作流
```

## 如何报告问题

1. 阅读 [Issue 指南](../.github/issue-guide/ISSUE_GUIDE.zh-CN.md)（2 分钟，6 种语言）。
2. 查看 [08-Troubleshooting](../docs/08-Troubleshooting/README/README.zh-CN.md) 和[已有 Issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues)。
3. 点击 **[New issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)** 并选择表单：

| 如果… | 表单 |
|---|---|
| 游玩时出了问题（画面、操作、存档） | 🐞 Game bug |
| 谜题解不开，或剧情 / 结局似乎有误 | 🧩 Puzzle or story problem |
| 构建、部署、房间 Pod、集群、Docker 或 Windows 应用 | ☸️ Install / Kubernetes / Docker problem |
| 想法、新主题、翻译 | 💡 Idea or translation |

请写明版本类型（网页 / Windows / 独立 / Kubernetes）、版本号、你做了什么、期望什么、发生了什么。发布前请**删除密码、令牌和私有 IP**。

## 路线图

- 主题文本的 日本語 / 简体中文 / Español / Français 版本
- 更多主题（小红帽、冰雪女王……）
- 浏览器中的主题编辑器（主题已可从 ConfigMap 加载）
- Helm Chart 和大厅的 HorizontalPodAutoscaler

## 致谢与许可

- **代码和文档：[MIT 许可证](../LICENSE)** © 2026 Jongwoo Yun。第三方资源遵循下方各自的许可。
- 故事：格林、佩罗和博蒙的童话（公有领域）。所有谜题、对话和设计均为本项目原创。
- 3D 资源：[Poly Haven](https://polyhaven.com) —— CC0 1.0，在构建时下载。
- 引擎：[three.js](https://threejs.org) —— MIT。字体：Cinzel、Cormorant Garamond（SIL OFL），来自 Google Fonts。

## 作者

**Jongwoo Yun** —— [@jongwooish](https://github.com/jongwooish)
网络与系统工程 · 也欢迎看看 [SteamOS-Unattended](https://github.com/jongwooish/SteamOS-Unattended) 和 [Claude-Squeeze](https://github.com/jongwooish/Claude-Squeeze)。
