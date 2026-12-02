# 01 · 快速开始

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | **简体中文** | [Español](README.es.md) | [Français](README.fr.md)

[← 文档目录](../../README/README.zh-CN.md) · 下一篇：[02 · 玩法说明 →](../../02-How-to-Play/README/README.zh-CN.md)

本页面向**只想玩游戏**的玩家。你不需要任何 Kubernetes、Docker 或服务器知识。
如果想在 Kubernetes 集群上运行游戏，请直接前往 [06 · 配置](../../06-Configuration/README/README.zh-CN.md)。

## 目录

- [该选哪个版本？](#该选哪个版本)
- [你需要准备什么](#你需要准备什么)
- [网页版](#网页版)
- [Windows 应用](#windows-应用)
- [独立版（Python 或 Docker）](#独立版python-或-docker)
- [在同一网络中一起玩](#在同一网络中一起玩)
- [进度保存在哪里](#进度保存在哪里)
- [更新与卸载](#更新与卸载)
- [遇到问题时](#遇到问题时)

## 该选哪个版本？

所有版本的游戏内容都一样：5 个主题，每个主题 4 个区域，相同的故事、结局、成就和商店。
区别只有两点：**规则在哪里运行**，以及**朋友能不能加入**。

```mermaid
flowchart TD
  A[我想玩] --> B{愿意安装东西吗?}
  B -- 不 --> W[🌐 网页版<br>打开链接即可]
  B -- 是 --> C{用哪台电脑?}
  C -- Windows --> E[🪟 Windows 应用<br>一个 .exe]
  C -- Linux / macOS --> S[🐍 独立版<br>Python 或 Docker]
  E --> F{和朋友一起玩?}
  S --> F
  F -- 是 --> L[朋友打开 http://你的IP:8080]
```

| | 🌐 网页版 | 🪟 Windows 应用 | 🐍 独立版 |
|---|---|---|---|
| 安装 | 无需安装 | 下载一个 `.exe` | 解压 + Python 3.10+ 或 Docker |
| 运行环境 | 任意现代浏览器 | Windows 10 / 11（64 位） | Windows、Linux、macOS |
| 规则由谁检查 | 你的浏览器 | 你电脑上的小型服务器 | 你电脑上的小型服务器 |
| 与朋友协作 | — | ✅ 同一网络 | ✅ 同一网络 |
| 实景扫描 3D 家具 | ✅ | ✅（首次运行时下载） | ✅（首次运行时下载） |
| 进度 | 仅限当前浏览器 | 你的 Windows 用户文件夹 | 游戏文件夹 |

> [!TIP]
> 拿不定主意？先从**网页版**开始。喜欢的话，想和朋友一起玩时再换成 Windows 应用或独立版。v0.1.0 中各版本之间的进度不能互通。

## 你需要准备什么

- 一台带键盘和鼠标的**台式机或笔记本电脑**。v0.1.0 不支持触摸屏和手柄。
- 支持 WebGL 2 的较新版 **Chrome、Edge、Firefox 或 Safari**。近 8 年内的电脑基本都没问题。
- **浏览器能连上互联网**。3D 引擎（three.js）和字体从 CDN 加载，Windows 版和独立版也一样。
- Windows 应用或独立版需要约 **1 GB 可用磁盘空间**（游戏本体加下载的 3D 素材）。

## 网页版

1. 打开 **https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/**
2. 在标题画面选择语言。
3. 输入昵称（2~16 个字母或数字），然后点击**进入**。

就这么简单。游戏规则在浏览器内部运行（`web/js/offline.js`），没有服务器，也不会向任何地方发送数据。

需要了解的几点：

- 进度保存在当前浏览器的存储中。换一个浏览器、使用无痕窗口或清除网站数据，都会从零开始。
- 以后输入**相同的昵称**，就能在同一个浏览器里继续同一个存档。
- 网页版**无法协作游玩**，因为没有服务器来共享房间。*协作加入*（*Join a friend*）框里也会说明这一点。

## Windows 应用

1. 打开 [Releases](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases) 页面，选择 **🎮 Play v0.1.0**。
   （直接下载：[`OnceUponAnEscape-v0.1.0.exe`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe)）
2. 下载 `OnceUponAnEscape-v0.1.0.exe`。
3. 双击运行。会打开一个黑色控制台窗口，并显示：
   ```text
   [1/2] Downloading CC0 3D assets from Poly Haven (first run only, a few minutes)...
   [2/2] Game server: http://localhost:8080/
         Friends on the same network can join with http://<this PC's IP>:8080/
         Close this window to quit.
   ```
4. 浏览器会自动打开游戏。如果没有打开，请手动访问 `Game server:` 后面的地址。
5. 游戏期间请**保持控制台窗口打开**。关闭它游戏就会停止。

> [!NOTE]
> 这个 `.exe` 还没有代码签名，Windows SmartScreen 可能会弹出 *"Windows 已保护你的电脑"*。
> 点击**更多信息 → 仍要运行**即可。你可以用发布页面上的 `SHA256SUMS.txt` 校验文件：
> ```powershell
> Get-FileHash .\OnceUponAnEscape-v0.1.0.exe -Algorithm SHA256
> ```

值得了解：

- 首次启动时会从 Poly Haven 下载 61 个模型、16 张纹理和 8 个天空光照（HDRI）。之后启动会跳过这一步。
- 即使下载失败，游戏也能用简单的内置形状照常运行。想重新下载，请删除 `%LOCALAPPDATA%\OnceUponAnEscape\assets` 后再次启动。
- 如果 8080 端口已被其他程序占用，应用会依次尝试 8081、8082 ……并显示最终使用的端口。
- 如果想让朋友加入，Windows 防火墙询问时请允许**专用网络**。

## 独立版（Python 或 Docker）

从 **🎮 Play v0.1.0** 下载 [`ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) 并解压，会得到一个文件夹 `once-upon-an-escape-standalone/`。

### 使用 Python

服务器只用到 Python 标准库，所以不需要 `pip install`。

| 系统 | 步骤 |
|---|---|
| Windows | 安装 [Python 3.10+](https://www.python.org/downloads/)，并在安装程序中勾选 **Add python.exe to PATH**。然后双击 `start.bat`。 |
| Linux / macOS | `cd once-upon-an-escape-standalone && ./start.sh` |

浏览器会打开 `http://localhost:8080/`。关闭终端窗口即可退出。

想换端口：Linux/macOS 用 `PORT=8090 ./start.sh`，Windows 则修改 `start.bat` 里的 `8080`。

### 使用 Docker 或 Podman

```bash
cd once-upon-an-escape-standalone
docker compose up -d --build       # 首次构建会把 3D 素材下载到镜像里
# 打开 http://localhost:8080/
docker compose down                # 停止
```

不使用 compose 的 Podman：

```bash
podman build -t once-upon-an-escape:0.1.0 .
podman run -d -p 8080:8080 -e ESCAPE_SESSION_PODS=0 -v ./save:/save once-upon-an-escape:0.1.0
```

`ESCAPE_SESSION_PODS=0` 让服务器**在同一个进程内**运行游戏房间，而不是向 Kubernetes 申请房间 Pod。具体含义见 [04 · 概念](../../04-Concepts/README/README.zh-CN.md)。

## 在同一网络中一起玩

最多 **4 名玩家**可以共用一个房间：同样的物品、同一个物品栏、同一个计时器。每个人都能看到其他人在移动。

```mermaid
sequenceDiagram
  participant H as 主机电脑 Windows 应用 / 独立版
  participant F as 朋友的浏览器
  H->>H: 预约主题 → 房间开启, 加入码 例如 KQ7M
  F->>H: 打开 http://192.168.0.10:8080/ 并登录
  F->>H: 大厅 → 主题 → 协作加入 → KQ7M
  H-->>F: 同一个房间, 同一个计时器
```

1. **主机：** 启动 Windows 应用或独立版。
2. **主机：** 查看本机的 IP 地址。
   - Windows：`ipconfig` → *IPv4 地址*（例如 `192.168.0.10`）
   - Linux / macOS：`ip a` 或 `ifconfig`
3. **主机：** 在防火墙中放行 8080 端口（Windows 询问时允许*专用网络*）。
4. **朋友：** 在浏览器中打开 `http://<主机IP>:8080/`，使用自己的昵称登录。
5. **主机：** 预约一个主题并进入房间。**加入码**（4 个字符）显示在右上角。
6. **朋友：** 依次点击*大厅 → 主题 → 协作加入*，输入加入码，点击**加入**。

有人离开时，只有那个人停止游戏。房间会一直为其他人保留，直到最后一名玩家离开。

> [!IMPORTANT]
> 所有玩家必须在**同一网络**中（同一个 Wi-Fi 或局域网）。通过互联网联机需要端口转发或 VPN，本指南不涉及。

## 进度保存在哪里

| 版本 | 位置 | 内容 |
|---|---|---|
| 网页版 | 浏览器 `localStorage`（键 `escape.offline.players`） | 存档、金钥匙、纪录 |
| Windows 应用 | `%LOCALAPPDATA%\OnceUponAnEscape\save\players\*.json` | 每个昵称一个文件 |
| 独立版（Python） | `once-upon-an-escape-standalone/.save/players/*.json` | 每个昵称一个文件 |
| 独立版（Docker） | `once-upon-an-escape-standalone/save/players/*.json` | 每个昵称一个文件 |

想从头开始，可以在大厅使用**设置 → 重置进度**，或者删除该昵称对应的 `.json` 文件。

## 更新与卸载

- **更新：** 下载新版本并运行。Windows 应用的存档保存在游戏文件之外，因此会保留；独立版则把 `save` 文件夹复制到新文件夹中即可。
- **卸载 Windows 应用：** 删除 `.exe` 和 `%LOCALAPPDATA%\OnceUponAnEscape` 文件夹。
- **卸载独立版：** 删除文件夹。如果用过 Docker，还要运行 `docker compose down --rmi local`。

## 遇到问题时

| 问题 | 试试这样做 |
|---|---|
| 黑屏，什么都加载不出来 | 浏览器需要联网才能加载 three.js。检查网络连接，然后按 `Ctrl+F5` 刷新。 |
| 家具看起来像普通方块 | 3D 素材下载失败。Windows：删除 `%LOCALAPPDATA%\OnceUponAnEscape\assets` 后重新启动。独立版：`python scripts/fetch_assets.py`。 |
| 非常慢 / 卡顿 | **设置 → 画质 → 低**。关闭其他占资源的标签页。 |
| `Python 3.10+ is required` | 从 python.org 安装 Python，并勾选 **Add python.exe to PATH**。 |
| 朋友连不上 | 是否在同一网络？防火墙是否放行了 8080？用的是主机的 IPv4 地址而不是 `localhost` 吗？ |
| 鼠标转不动视角 | 在游戏画面里点击一次。浏览器只有在点击之后才会锁定鼠标指针。 |

更多带截图的案例：[08 · 故障排除](../../08-Troubleshooting/README/README.zh-CN.md)。还是解决不了？请[提交 issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)。

---

下一篇：[02 · 玩法说明 →](../../02-How-to-Play/README/README.zh-CN.md)
