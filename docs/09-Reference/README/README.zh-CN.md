# 09 · 参考

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | **简体中文** | [Español](README.es.md) | [Français](README.fr.md)

[← 文档](../../README/README.zh-CN.md) · 上一篇：[08 · 故障排查](../../08-Troubleshooting/README/README.zh-CN.md)

速查表：仓库中的每个文件、每个脚本、HTTP API、测试和发布文件。

## 目录

- [仓库地图](#仓库地图)
- [脚本](#脚本)
- [工具与测试](#工具与测试)
- [HTTP API](#http-api)
- [主题数据](#主题数据)
- [翻译](#翻译)
- [发布文件](#发布文件)
- [使用的版本](#使用的版本)

## 仓库地图

```text
Kubernetes-ONCE-UPON-AN-ESCAPE/
├── README.md, README/            6 种语言的项目 README
├── CHANGELOG/                    6 种语言的更新日志
├── Dockerfile, .dockerignore     游戏镜像（大厅 + 房间）
├── server/                       Python 游戏服务器（只用标准库）
│   ├── main.py                   HTTP 服务器、路由、静态文件
│   ├── sessions.py               预约、房间 Pod、协作、reaper
│   ├── run.py                    规则引擎（一局游戏）
│   ├── store.py                  玩家档案、商店、纪录、排行榜
│   ├── achievements.py           23 项成就
│   └── themes.py                 主题加载、翻译、去除机密内容
├── web/                          浏览器客户端
│   ├── index.html                页面、three.js 的 import map
│   ├── css/style.css
│   ├── js/*.js                   15 个 ES 模块（见 05 · 架构）
│   ├── i18n/*.json               界面文本：en ko ja zh-CN es fr
│   └── assets/manifest.json      要下载的 Poly Haven 资源列表
├── data/themes/<id>/theme.json   五个主题（自动生成）
├── k8s/escape.yaml               namespace、RBAC、大厅 Deployment、Service
├── cluster/01…06/                集群搭建脚本和文件
├── scripts/                      build-and-deploy.sh, fetch_assets.py
├── standalone/                   start.bat, start.sh, docker-compose.yml, Dockerfile, README.md
├── desktop/launcher.py           Windows .exe 的入口
├── examples/custom-theme/        lantern.json — 一个小型自定义主题
├── tools/                        build_static.py, build_release.py, themes/（生成器 + 测试）
├── release/v0.1.0/               发布说明、zip、校验和
├── docs/                         本文档
└── .github/                      工作流、issue 表单、issue 指南、安全策略、贡献指南
```

## 脚本

| 脚本 | 在哪里运行 | 做什么 |
|---|---|---|
| [`cluster/01-node-prep/prep-node.sh`](../../../cluster/01-node-prep/prep-node.sh) | 每个节点 | apt 源、软件包、关闭 swap、内核模块、sysctl、`/etc/hosts` |
| [`cluster/02-containerd/setup-containerd.sh`](../../../cluster/02-containerd/setup-containerd.sh) | 每个节点 | 带 `SystemdCgroup` 和 CNI `bin_dir` 的 containerd |
| [`cluster/03-kubernetes/install-kubernetes.sh`](../../../cluster/03-kubernetes/install-kubernetes.sh) | 每个节点 | kubeadm / kubelet / kubectl（hold 锁定）、pause 镜像、预拉取、`/root/kubeadm-config.yaml` |
| [`cluster/04-calico/prepare-calico.sh`](../../../cluster/04-calico/prepare-calico.sh) | kube-cp | 使用 Pod CIDR `10.244.0.0/16` 的 Calico 清单 |
| [`scripts/build-and-deploy.sh`](../../../scripts/build-and-deploy.sh) | kube-cp | 构建 → 导入 → 分发 → 打标签 → 部署 → 等待 |
| [`scripts/fetch_assets.py`](../../../scripts/fetch_assets.py) | 任何地方 | 从 Poly Haven 下载 CC0 模型、纹理、HDRI；写出 `index.json` |
| [`standalone/start.sh`](../../../standalone/start.sh) / [`start.bat`](../../../standalone/start.bat) | 你的 PC | 首次下载资源、启动服务器、打开浏览器 |
| [`desktop/launcher.py`](../../../desktop/launcher.py) | Windows（作为 `.exe`） | 用户文件夹、资源、空闲端口、服务器、浏览器 |

## 工具与测试

| 命令 | 用途 |
|---|---|
| `python3 tools/themes/gen.py data/themes` | 从 `theme_*.py` 重新生成五个主题的 JSON 文件 |
| `python3 tools/themes/test_v2.py` | 用引擎跑一遍每个主题的解法；检查结局、数据完整性，以及没有答案泄露给浏览器 —— 应输出 `PROBLEMS: 0` |
| `python3 tools/themes/check_space.py` | 检查出生点和到达点不在家具里面，门没有被挡住 —— 应输出 `SPACE PROBLEMS: 0` |
| `python3 tools/build_static.py _site` | 构建网页版（加 `--no-assets` 跳过下载） |
| `python3 tools/build_release.py dist` | 构建两个发布 zip |

## HTTP API

所有响应都是 JSON。lobby 模式的请求（`login` 和 `health` 除外）需要带上请求头 `X-Player: <URL 编码的玩家 id>`。每个请求都可以加上 `?lang=<ko|en|ja|zh-CN|es|fr>`。

### 大厅 —— GET

| 路径 | 返回 |
|---|---|
| `/api/health` | `{"ok": true, "version": "0.1.0"}` |
| `/api/lobby` | 档案、主题卡片、商店、成就、称号、当前会话 |
| `/api/theme/<id>` | **不含**答案、提示、解法或效果的主题 |
| `/api/session` | `{"session": {theme, mode, pod, node, code, party, …}}` 或 `null` |
| `/api/leaderboard` | 各主题的最佳纪录和综合排名 |
| `/api/rooms` | 运营看板：正在运行的房间 Pod（`name, theme, player, phase, node, ip`）以及内存中的房间 |

### 大厅 —— POST

| 路径 | 请求体 | 作用 |
|---|---|---|
| `/api/login` | `{"name": "Alice"}` | 创建或加载档案 → `{"ok", "pid", "new", "profile"}` |
| `/api/buy` | `{"item": "uv"}` 或 `{"item": "ticket_candy"}` | 购买商店道具或主题通行券 |
| `/api/look` | `{"skin": 2, "hair": 1, "outfit": "…", "title": "novice", …}` | 修改角色 |
| `/api/tutorial_done` | `{}` | 标记教程已看过 |
| `/api/reset` | `{}` | 重置该档案 |
| `/api/book` | `{"theme": "tower", "use": {"hourglass": 1}}` | 开始一局游戏 → `{"ok", "session", "state"}` |
| `/api/party/join` | `{"code": "KQ7M"}` | 加入一个协作房间 |
| `/api/consume` | `{"kind": "hint_ticket"}` | 在游戏中使用消耗品 |
| `/api/finish` | `{}` | 结束游戏 → 金钥匙、评级、结局、成就 |
| `/api/run/<action>` | 见下文 | 转发给房间 |

### 房间操作（`/api/run/<action>` → `/room/<action>`）

| 操作 | 请求体 | 返回 |
|---|---|---|
| `state` | `{}` | 本局的完整状态（`status, remaining, inventory, opened, revealed, flags, diaries, rev, …`） |
| `inspect` | `{"obj": "telescope"}` | 文字、提示码、记录，以及能否拾取 / 交谈 / 转动 |
| `take` | `{"obj": "sheet"}` | `{"ok", "item"}` |
| `use` | `{"item": "brass_key", "obj": "wardrobe"}` | 效果 |
| `unlock` | `{"obj": "chest", "code": "0820", "assist": false}` | 效果；开启锁辅助时为 `{"ok": false, "reason": "wrong", "correct": 2}` |
| `combine` | `{"a": "bedsheet", "b": "silk_ribbon"}` | 新道具 |
| `toggle` | `{"obj": "mirror_a"}` | 新的朝向；如果某组机关被解开，还有效果 |
| `hint` | `{"code": "T1"}` | `{"level", "total", "text"}` |
| `consumable` | `{"kind": "hourglass"}` | 已应用 |
| `talk` | `{"obj": "raven"}` | 对话台词和选项 |
| `choose` | `{"obj": "raven", "node": "r1", "choice": "free"}` | 回应和效果 |
| `boss` | `{"code": "132"}` | 下一回合或胜利 |
| `boss_timeout` | `{}` | 受罚后进入新回合 |
| `pos` | `{"x", "z", "yaw", "name", "look"}` | 其他玩家、`rev`、状态、剩余时间 |
| `abandon` | `{}` | 放弃 |

房间 Pod 还会为 readiness 探针响应 `GET /room/health` → `{"ok": true, "theme": "<id>"}`。

示例：

```bash
PID=alice
curl -s -X POST localhost:8080/api/login -d '{"name":"Alice"}'
curl -s -X POST -H "X-Player: $PID" localhost:8080/api/book -d '{"theme":"tower"}' | head -c 300
curl -s -X POST -H "X-Player: $PID" localhost:8080/api/run/inspect -d '{"obj":"telescope"}'
```

## 主题数据

格式在 [06-5 · 自定义主题](../../06-Configuration/05-Custom-Themes/README/README.zh-CN.md) 中有逐项说明。内置主题的 id：`tower`、`rose`、`candy`、`mirror`、`midnight`。

## 翻译

| 内容 | 位置 | 语言 |
|---|---|---|
| 界面（菜单、HUD、消息） | `web/i18n/*.json` —— 306 个键，由 `tools/themes/ui_keys.py` 生成 | 全部六种 |
| 主题剧情文本 | `data/themes/*/theme.json`（自动生成） | v0.1.0 中为韩语和英语；其他语言退回英语 |
| 文档 | `README/`、`docs/**/README/`、`CHANGELOG/`、`.github/issue-guide/` | 全部六种 |

添加主题翻译：运行 `gen.py` 时，生成器会从 `tools/themes/i18n/<lang>.json` 文件中填入 ja / zh-CN / es / fr（键 = 英文句子 SHA-1 的前 10 位十六进制数字；目前还没有这些文件）。欢迎提交 Pull Request —— 见 [CONTRIBUTING](../../../.github/CONTRIBUTING.md)。

## 发布文件

| 发布 | 文件 | 内容 |
|---|---|---|
| 🎮 Play v0.1.0（`play-v0.1.0`） | `OnceUponAnEscape-v0.1.0.exe` | Windows 应用（PyInstaller，单文件） |
| | `ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip` | `once-upon-an-escape-standalone/` —— Python 或 Docker |
| | `SHA256SUMS.txt` | 校验和 |
| ☸️ Kubernetes v0.1.0（`k8s-v0.1.0`） | `ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip` | `once-upon-an-escape/` —— 集群脚本、清单、镜像源码 |
| | `SHA256SUMS.txt` | 校验和 |

同样的说明、zip 和校验和也保存在 [`release/v0.1.0/`](../../../release/v0.1.0/) 中，另外还有每个 zip 解压后的副本，方便逐个文件浏览。

校验下载的文件：

```bash
sha256sum -c SHA256SUMS.txt --ignore-missing          # Linux / macOS
```

```powershell
Get-FileHash .\ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip -Algorithm SHA256   # Windows
```

## 使用的版本

| 组件 | 版本 |
|---|---|
| Debian | 13 (trixie) |
| Kubernetes（kubeadm、kubelet、kubectl） | 1.34（测试版本 1.34.13） |
| containerd | Debian 软件包 |
| Calico | v3.31.5 |
| MetalLB | v0.14.8 |
| Python（镜像） | 3.13-slim；独立版需 3.10+ |
| three.js | 0.170.0 |
| 资源 | Poly Haven，CC0 1.0 |

---

[↑ 文档](../../README/README.zh-CN.md)
