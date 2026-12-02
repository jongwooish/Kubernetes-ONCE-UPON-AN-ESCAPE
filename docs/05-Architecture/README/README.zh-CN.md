# 05 · 架构

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | **简体中文** | [Español](README.es.md) | [Français](README.fr.md)

[← 文档](../../README/README.zh-CN.md) · 上一篇：[04 · 概念](../../04-Concepts/README/README.zh-CN.md) · 下一篇：[06 · 配置 →](../../06-Configuration/README/README.zh-CN.md)

游戏是怎样组装起来的：服务器、浏览器客户端、主题引擎，以及同一套代码如何以四个版本运行。

## 目录

1. [设计目标](#1-设计目标)
2. [一套代码，四个版本](#2-一套代码四个版本)
3. [Kubernetes 版](#3-kubernetes-版)
4. [服务器模块](#4-服务器模块)
5. [浏览器客户端模块](#5-浏览器客户端模块)
6. [打开一把锁时发生了什么](#6-打开一把锁时发生了什么)
7. [预约主题](#7-预约主题)
8. [协作同步](#8-协作同步)
9. [主题引擎](#9-主题引擎)
10. [让答案保密](#10-让答案保密)
11. [图形管线](#11-图形管线)
12. [网页版的离线引擎](#12-网页版的离线引擎)
13. [Windows 应用](#13-windows-应用)
14. [构建与发布流程](#14-构建与发布流程)

---

## 1. 设计目标

| 目标 | 决定 |
|---|---|
| 在哪里都容易运行 | **只用 Python 标准库** —— 不需要 `pip install`，不用框架 |
| 真正的 Kubernetes 工作负载 | 每次预约都通过 Kubernetes API 创建并删除一个**真实的 Pod** |
| 公平的谜题 | 答案**在服务器上检查**；浏览器永远拿不到答案 |
| 好看又轻量 | 3D 绘制**在浏览器里**完成（three.js）；服务器只检查规则 |
| 处处都是同一个游戏 | 一个规则引擎（`server/run.py`），大厅、房间 Pod、独立版和 Windows 应用共用；网页版使用忠实移植的 JavaScript 版本 |
| 不写代码也能加内容 | 主题是 **JSON 数据**；可以用 ConfigMap 添加主题 |

## 2. 一套代码，四个版本

```mermaid
flowchart TB
  subgraph CODE["同一个仓库"]
    S[server/*.py<br>规则 + HTTP]
    W[web/<br>three.js 客户端]
    D[data/themes/*.json]
  end
  CODE --> K8S["☸️ Kubernetes<br>大厅 Pod + 房间 Pod"]
  CODE --> SA["🐍 独立版<br>一个 Python 进程"]
  CODE --> EXE["🪟 Windows 应用<br>PyInstaller .exe"]
  CODE --> WEB["🌐 网页版<br>GitHub Pages，无服务器"]
```

| | 规则在哪里运行 | 房间在哪里 | 存档 | 协作 |
|---|---|---|---|---|
| ☸️ Kubernetes | 大厅 Pod + **每次预约一个房间 Pod** | namespace `escape-rooms` | `kube-cp` 上的 hostPath `/var/lib/escape` | ✅ |
| 🐍 独立版 | 一个 Python 进程 | 内存中（`ESCAPE_SESSION_PODS=0`） | `.save/` 或 `./save/` | ✅ |
| 🪟 Windows 应用 | `.exe` 内的一个 Python 进程 | 内存中 | `%LOCALAPPDATA%\OnceUponAnEscape\save` | ✅ |
| 🌐 网页版 | 浏览器（`web/js/offline.js`） | 页面中 | `localStorage` | — |

“房间 Pod”和“内存中”之间的切换只靠一个环境变量。如果创建 Pod 失败（或者达到了 `ESCAPE_MAX_ROOMS` 上限），大厅会自动**退回到内存中的房间**，所以玩家永远不会被拒之门外。

## 3. Kubernetes 版

```mermaid
flowchart LR
  B([浏览器]) -->|http://192.168.126.100| LB[MetalLB IP]
  LB --> SVC[Service escape :80]
  SVC --> L["escape-lobby Pod :8080<br>ESCAPE_MODE=lobby<br>网页 · 商店 · 预约 · 档案"]
  L -->|kubectl apply / wait / delete| API[(Kubernetes API)]
  API --> R1["room-tower-a1b2c3<br>ESCAPE_MODE=room"]
  API --> R2["room-mirror-d4e5f6<br>ESCAPE_MODE=room"]
  L -->|POST /room/&lt;action&gt;| R1
  L -->|POST /room/&lt;action&gt;| R2
  L --- P[(/save<br>players/*.json)]
```

- **大厅**提供网页客户端、保存玩家档案、出售商店道具，并持有进行中会话的列表。
- **房间 Pod** 只运行一个 `Run`（一个主题、一局游戏），别的什么都不做。它没有磁盘，也没有 Service。
- 浏览器只和大厅通信。大厅按 Pod IP 把游戏操作转发给对应的房间 Pod。

## 4. 服务器模块

全部位于 [`server/`](../../../server/) 下 —— 大约 1,300 行 Python。

| 文件 | 作用 |
|---|---|
| `main.py` | HTTP 服务器（`ThreadingHTTPServer`）。提供 `web/`，在 lobby 模式下路由 `/api/*`，在 room 模式下路由 `/room/*`，设置了 `ESCAPE_ASSET_DIR` 时从中提供 `/assets/` |
| `sessions.py` | 预约。创建房间 Pod（`_pod_manifest`、`_start_pod`），转发操作（`action` → `_room_call`），协作加入码，结束会话，一个清理被遗忘会话的后台 **reaper**，以及运营看板（`rooms`） |
| `run.py` | **规则引擎。** 一个 `Run` = 一局游戏：物品栏、已打开的锁、标志、开关、提示、记录、对话、选择、Boss、结局、协作位置、`rev` 计数器。`dispatch(action, body)` 把 HTTP 操作映射到方法 |
| `store.py` | 玩家档案（每个昵称一个 JSON）：金钥匙、商店、外观、解锁、纪录、结局、记录、评级、排行榜 |
| `achievements.py` | 23 项成就：每项都有一个 `check(profile, context)` 函数和一份奖励 |
| `themes.py` | 加载 `data/themes/*/theme.json` 以及 `/extra-themes` 中的自定义主题；`public()` 在把主题发给浏览器之前去掉所有机密内容 |

## 5. 浏览器客户端模块

全部位于 [`web/js/`](../../../web/js/) 下 —— ES 模块，无需构建步骤。three.js 0.170 通过 `index.html` 中的 import map 从 CDN 加载。

| 文件 | 作用 |
|---|---|
| `main.js` | 游戏循环与粘合层：登录 → 大厅 → 房间、输入、计时器、协作轮询、应用服务器返回的结果 |
| `api.js` | 带 `X-Player` 头的 `fetch` 封装；在网页版中切换到 `offline.js` |
| `offline.js` | 面向网页版的 `run.py` + `store.py` + `achievements.py` 的 JavaScript 移植 |
| `world.js` | three.js 场景：房间、灯光、HDRI、后期处理、碰撞、门、相机、其他玩家 |
| `props.js` | 用 glTF 模型或内置形状构建每个物体（书桌、箱子、镜子 ……），以及动画 |
| `assets.js` / `materials.js` | 加载下载好的 Poly Haven 模型、PBR 纹理和 HDRI；缺失时退回到程序化材质 |
| `avatar.js` | 预览用以及协作伙伴的 3D 角色 |
| `hud.js` | 游戏内窗口：调查、3D 物体查看器、锁、提示电话、手记、提示消息 |
| `screens.js` | 标题、登录、大厅标签页、商店、角色、成就、排行榜、设置、教程、结算 |
| `story.js` / `portraits.js` | 过场动画和带说话人头像（SVG）的对话 |
| `posters.js` | 主题海报插画 |
| `sfx.js` | 用 WebAudio 生成的音效和房间环境音（没有音频文件） |
| `i18n.js` / `settings.js` | 来自 `web/i18n/*.json` 的六种语言文本；设置保存在 `localStorage` |

## 6. 打开一把锁时发生了什么

```mermaid
sequenceDiagram
  autonumber
  participant B as 浏览器 (main.js)
  participant L as 大厅 (sessions.action)
  participant R as 房间 Pod (run.Run)
  B->>L: POST /api/run/unlock {obj:"chest", code:"0820"}<br>X-Player: <你的 id>
  L->>L: 找到你的会话 → Pod IP
  L->>R: POST http://10.244.1.23:8080/room/unlock
  R->>R: 规范化密码，与答案比较
  R-->>L: {ok:true, effects:[{open:"chest"}, {reveal:"letter"}], state:{…, rev:42}}
  L-->>B: 相同的 JSON
  B->>B: 播放开启动画，显示新物体，更新 HUD
```

- 答案一直留在房间 Pod 里。浏览器只知道密码*是否*正确。
- 每次成功的操作都会返回**完整的新状态**，并让 `rev` 加一。

## 7. 预约主题

```mermaid
sequenceDiagram
  autonumber
  participant B as 浏览器
  participant L as 大厅
  participant K as Kubernetes API
  participant R as 新的房间 Pod
  B->>L: POST /api/book {theme:"tower", use:{hourglass:1}}
  L->>L: 主题已解锁？rooms < ESCAPE_MAX_ROOMS？
  L->>K: kubectl apply (Pod room-tower-xxxxxx)
  K->>R: 调度到带有 escape.io/image=ready 的节点，启动容器
  L->>K: kubectl wait --for=condition=Ready (≤ 90 s)
  R-->>K: readiness /room/health OK
  L->>K: 获取 Pod IP
  L-->>B: {ok, session:{mode:"pod", pod, node, code:"KQ7M"}, state}
  Note over B,R: … 游戏中 …
  B->>L: POST /api/finish
  L->>R: 最终状态
  L->>L: store.finish → 金钥匙、评级、结局、成就
  L->>K: kubectl delete pod (不等待)
```

完整的生命周期 —— 包括超时、reaper 和协作中途离开 —— 见 [07 · 会话](../../07-Sessions/README/README.zh-CN.md)。

## 8. 协作同步

为了只用标准库，协作采用**轮询**而不是 WebSocket。

| 计时器 | 间隔 | 请求 | 用途 |
|---|---|---|---|
| `tick` | 250 ms | （本地） | 计时显示、操作提示 |
| `sendPos` | 300 ms | `POST /api/run/pos` | 发送我的位置，接收伙伴的位置、`rev`、状态、剩余时间 |
| `sync` | 5 s | `POST /api/run/state` | 作为保险的完整状态 |

当 `pos` 返回**不同的 `rev`** 时，客户端会立刻获取完整状态。所以伙伴打开一把锁后，大约 0.3 秒内所有人都能看到。6 秒没有发送位置的伙伴会从画面中消失。

一个队伍的所有成员共用**一个 `Run`**（在一个房间 Pod 里）。离开只会为该玩家记录*放弃*；最后一名成员离开时，Pod 才会被删除。

## 9. 主题引擎

一个主题就是一个 JSON 文件（[`data/themes/<id>/theme.json`](../../../data/themes/)），由 [`tools/themes/`](../../../tools/themes/) 生成。主要部分：

| 键 | 内容 |
|---|---|
| `title`、`tagline`、`story`、`genre`、`difficulty`、`fear`、`activity`、`minutes`、`unlock`、`ticket_price` | 卡片信息 |
| `zones`、`rooms`、`spawn`、`palette`、`decor` | 四个区域、它们的大小和外观 |
| `objects` | 一切可以调查的东西：`inspect`、`take`、`lock`（或 `lock.stages`）、`use`、`talk`、`toggle`、`hidden` |
| `items`、`combos` | 物品栏道具，以及 A + B → C 的配方 |
| `toggle_groups` | 通过转动多个物体的组合来解开的机关 |
| `speakers`、`intro`、`scenes`、`diaries`、`endings` | 剧情：头像、过场动画、记录、带有 `needs` 的结局 |
| `hints` | 提示码 → 提示级别列表 |
| `solution`、`expect_ending` | 完整的解法路线，供自动化测试使用 |

发生的事情写成一个 **effects（效果）**列表：

| 效果 | 含义 |
|---|---|
| `open` / `anim` | 打开一个物体 / 播放它的动画 |
| `reveal` / `remove` | 显示一个隐藏物体 / 移除一个物体 |
| `give` | 把一个道具放进物品栏 |
| `flag` / `unflag` | 设置或清除一个剧情标志（选择、结局） |
| `msg` | 显示一条消息 |
| `scene` / `event` | 播放过场动画 / 为成就记录一个事件 |
| `goto` | 移动玩家（新区域） |
| `fx` | 音效、灯光闪烁、镜头晃动 |
| `boss` | 开始 Boss 战 |
| `escape` | 出口 —— 结束本局并决定结局 |

一段对话（`talk`）是一个节点列表。引擎会挑选 `needs` 已满足的、进度最靠后的节点。只有带有效果的选择才会被记录，正因如此，*"Not yet…"* 可以反复出现，而**补救对话**（`unflag`）可以撤销一个糟糕的选择。

`tools/themes/test_v2.py` 用真实引擎跑一遍每个主题的 `solution`，检查是否到达预期结局；`check_space.py` 检查没有物体或出生点与家具重叠。

## 10. 让答案保密

在把主题发给浏览器之前，`themes.public()` 会移除：

- 每一把锁的 `answer`（`stages` 里的也包括）以及 `on_stage` 效果，
- `hints`、`solution`、`toggle_groups` 的解法，
- 场景和对话的**效果**（浏览器能看到文字，但看不到它会解锁什么）。

浏览器的一切都要问服务器。网页版按设计在浏览器里运行规则，所以执意的玩家可以读到数据 —— 这个版本是为了方便，而不是为了比赛。

## 11. 图形管线

```mermaid
flowchart LR
  A[Poly Haven CC0<br>模型 · 纹理 · HDRI] -->|scripts/fetch_assets.py| I[web/assets/ph/*<br>+ index.json]
  I --> G[GLTFLoader / RGBELoader]
  G --> S[three.js 场景<br>PBR 材质、阴影]
  S --> P[EffectComposer]
  P --> P1[GTAO<br>环境光遮蔽]
  P1 --> P2[Outline<br>高亮轮廓]
  P2 --> P3[UnrealBloom<br>辉光]
  P3 --> P4[SMAA<br>抗锯齿]
  P4 --> O[屏幕]
```

- `fetch_assets.py` 读取 [`web/assets/manifest.json`](../../../web/assets/manifest.json)：61 个模型（1k）、16 套纹理（2k）、8 个 HDRI（1k）。它写出使用**相对** URL 的 `index.json`，所以同一批文件在 `/` 下、在 GitHub Pages 子路径下以及在 `.exe` 中都能用。
- 物体通过射线检测贴合到表面上，所以书是放在桌子上，而不是悬在空中。
- **画质**决定开启哪些耗费性能的部分：*低* = 只有辉光，*中* = 再加上瞄准物体的金色轮廓和 SMAA，*高（写实）* = 再加上环境光遮蔽（GTAO）和柔和的实时阴影。
- 缺少资源也不会卡住游戏：每个道具都有内置的后备形状。

## 12. 网页版的离线引擎

`tools/build_static.py` 复制 `web/`，把主题数据写成 `data/themes/<id>.json` 加上 `index.json`，并设置 `window.ESCAPE_STATIC = true`。在该模式下，`api.js` 把每个调用都发给 `offline.js` 中的 `offlineCall()`，它实现了与 Python 服务器相同的规则，并把档案保存在 `localStorage` 中。

一个 Node.js 测试会通过 `offline.js` 玩遍全部五个主题，并把金钥匙、评级和结局与 Python 服务器的结果比较 —— 两者结果相同。

## 13. Windows 应用

[`desktop/launcher.py`](../../../desktop/launcher.py)，由 PyInstaller 打包成一个 `.exe`：

1. 把 `ESCAPE_SAVE_DIR`、`ESCAPE_ASSET_DIR` 设为 `%LOCALAPPDATA%\OnceUponAnEscape\…`，并设置 `ESCAPE_SESSION_PODS=0`。
2. 首次启动时，运行 `fetch_assets.py` 把 3D 资源下载到该文件夹。
3. 从 8080 开始向上找一个空闲端口，启动 `server.main`。
4. 打开默认浏览器。

## 14. 构建与发布流程

| 工作流 | 触发条件 | 做什么 |
|---|---|---|
| [`pages.yml`](../../../.github/workflows/pages.yml) | 推送到 `main` | `tools/build_static.py` → 把网页版部署到 GitHub Pages |
| [`release.yml`](../../../.github/workflows/release.yml) | 标签 `play-v*` | 在 Windows 上构建 `.exe` + 独立版 zip → 发布 **🎮 Play**，附带 `RELEASE_NOTES_PLAY.md` 和 `SHA256SUMS.txt` |
| [`release.yml`](../../../.github/workflows/release.yml) | 标签 `k8s-v*` | 构建 Kubernetes zip → 发布 **☸️ Kubernetes**，附带 `RELEASE_NOTES_K8S.md` 和 `SHA256SUMS.txt` |
| [`privacy-check.yml`](../../../.github/workflows/privacy-check.yml) | 推送到 `main` / PR | 如果提交了密钥、令牌或私人路径就会失败 |

`tools/build_release.py` 构建两个 zip，每个只有一个顶层文件夹（`once-upon-an-escape/` 和 `once-upon-an-escape-standalone/`），并且不嵌套 zip。

---

下一篇：[06 · 配置 →](../../06-Configuration/README/README.zh-CN.md)
