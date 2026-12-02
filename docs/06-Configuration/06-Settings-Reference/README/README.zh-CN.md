# 06-6 · 设置参考

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | **简体中文** | [Español](README.es.md) | [Français](README.fr.md)

[← 06-5 · 自定义主题](../../05-Custom-Themes/README/README.zh-CN.md) · 下一篇：[07 · 会话 →](../../../07-Sessions/README/README.zh-CN.md)

所有可调项都在这里。

## 服务器环境变量

在 `k8s/escape.yaml`（大厅的 `env:`）、`docker-compose.yml` 中设置，或在运行 `python3 -m server.main` 之前在 shell 中设置。

| 变量 | 默认值 | 使用者 | 含义 |
|---|---|---|---|
| `ESCAPE_MODE` | `lobby` | 全部 | `lobby` = 网页 + 商店 + 预约；`room` = 只运行一局游戏（由大厅为房间 Pod 设置） |
| `ESCAPE_LISTEN_PORT` | `8080` | 全部 | HTTP 端口 |
| `ESCAPE_SAVE_DIR` | `<repo>/.save`（镜像中：`/save`） | 大厅 | `players/*.json` 写入的位置 |
| `ESCAPE_SESSION_PODS` | `1` | 大厅 | `1` = 每次预约一个房间 Pod；`0` = 房间在大厅内运行 |
| `ESCAPE_MAX_ROOMS` | `12` | 大厅 | 同时存在的房间 Pod 数；超出后，房间在大厅内运行 |
| `ESCAPE_MAX_PARTY` | `4` | 大厅 | 每个协作房间的玩家数 |
| `ESCAPE_IMAGE` | `localhost/escape:0.1.0` | 大厅 | 房间 Pod 使用的镜像 |
| `ESCAPE_ROOM_NS` | `escape-rooms` | 大厅 | 房间 Pod 所在的 namespace |
| `ESCAPE_NODE_LABEL` | `escape.io/image` | 大厅 | 房间 Pod 要求节点带有 `<label>=ready` |
| `ESCAPE_KUBECTL` | `kubectl` | 大厅 | kubectl 可执行文件的路径 |
| `ESCAPE_EXTRA_THEMES` | `/extra-themes` | 大厅 | 存放自定义 `<id>.json` 主题的文件夹 |
| `ESCAPE_ASSET_DIR` | （未设置） | 大厅 | 从这个文件夹而不是 `web/assets` 提供 `/assets/`（Windows 应用） |
| `ESCAPE_THEME` | — | 房间 | 主题 id（由大厅设置） |
| `ESCAPE_THEME_INLINE` | — | 房间 | 自定义主题的完整 JSON（由大厅设置） |
| `ESCAPE_PERKS` | — | 房间 | 逗号分隔的商店装备：`uv,magnifier,map`（由大厅设置） |
| `ESCAPE_LANG` | `en` | 房间 | 消息使用的语言（浏览器也会发送 `?lang=`） |

## 脚本与构建选项

| 变量 / 参数 | 默认值 | 位置 | 含义 |
|---|---|---|---|
| `DISTRIBUTE` | `1` | `scripts/build-and-deploy.sh` | `0` = 不把镜像复制到工作节点（房间只在 kube-cp 上） |
| `K8S_MINOR` | `1.34` | `cluster/03-kubernetes/install-kubernetes.sh` | 要安装的 Kubernetes 次版本 |
| `CALICO_VERSION` | `v3.31.5` | `cluster/04-calico/prepare-calico.sh` | Calico 清单版本 |
| `KUBECTL_VERSION`（构建参数） | `v1.34.13` | `Dockerfile` | 镜像内的 kubectl |
| `TARGETARCH`（构建参数） | `amd64` | `Dockerfile` | ARM 节点用 `arm64` |
| `ASSET_RES` | 清单中的 `res`（`2k`） | `scripts/fetch_assets.py` | 墙面 / 地面纹理和 HDRI 的分辨率 |
| `ASSET_MODEL_RES` | 清单中的 `model_res`（`1k`） | `scripts/fetch_assets.py` | 家具模型纹理的分辨率 |
| `ESCAPE_ASSET_DIR` | `web/assets` | `scripts/fetch_assets.py` | 下载资源的输出文件夹 |
| `PORT` | `8080` | `standalone/start.sh` | 独立版服务器的端口 |

示例 —— 为 ARM 节点构建：`podman build --build-arg TARGETARCH=arm64 -t localhost/escape:0.1.0 .`

## Kubernetes 名称

| 类型 | 名称 | 说明 |
|---|---|---|
| Namespace | `escape-system` | 大厅 |
| Namespace | `escape-rooms` | 房间 Pod |
| ServiceAccount | `escape-game` | 在 `escape-system` 中 |
| Role / RoleBinding | `escape-room-manager` | 在 `escape-rooms` 中；仅限 pods |
| Deployment | `escape-lobby` | `replicas: 1`、`strategy: Recreate` |
| Service | `escape` | `LoadBalancer`、`80 → 8080` |
| ConfigMap（可选） | `escape-custom-themes` | 挂载在 `/extra-themes` |
| hostPath | kube-cp 上的 `/var/lib/escape` | 挂载在 `/save` |
| Pod 标签 | `app=escape-lobby` · `app=escape-room`、`theme=<id>`、`player=<sha1 hash>` | player 标签做了哈希，因为标签只允许 ASCII |
| 节点标签 | `escape.io/image=ready` | 由 `build-and-deploy.sh` 设置 |
| 房间 Pod 名称 | `room-<theme>-<6 hex>` | 例如 `room-tower-3fa9c1` |

## 房间 Pod 规格（自动生成）

| 字段 | 值 |
|---|---|
| `restartPolicy` | `Never` |
| `activeDeadlineSeconds` | 主题分钟数 × 60 + 1800 |
| `imagePullPolicy` | `Never` |
| `enableServiceLinks` | `false` |
| `readinessProbe` | `GET /room/health :8080`，每 1 秒 |
| 资源 | requests `cpu 20m`、`memory 32Mi`；limit `memory 128Mi` |
| 亲和性 | required `escape.io/image In [ready]`；按主机的 preferred 反亲和性（权重 50） |
| 容忍 | `node-role.kubernetes.io/control-plane:NoSchedule` |

## 大厅 Pod 规格

| 字段 | 值 |
|---|---|
| `nodeSelector` | `kubernetes.io/hostname: kube-cp` |
| 探针 | readiness `GET /api/health` 每 3 秒；liveness 在 10 秒后每 20 秒 |
| 资源 | requests `cpu 100m`、`memory 96Mi`；limit `memory 384Mi` |

## 网络与地址（作者的实验环境）

| 项目 | 值 |
|---|---|
| VM 网段（VMnet8） | `192.168.126.0/24`，网关 / DNS `192.168.126.2` |
| 节点 | `kube-cp .10`、`kube-w1 .11`、`kube-w2 .12` |
| API 服务器 | `kube-cp:6443` |
| Pod CIDR | `10.244.0.0/16` |
| Service CIDR | `10.96.0.0/12` |
| MetalLB 地址池 | `192.168.126.100–120` |
| 游戏 URL | `http://192.168.126.100/` |

## 文件与文件夹

| 路径 | 版本 | 内容 |
|---|---|---|
| `/var/lib/escape/players/*.json` | Kubernetes（kube-cp） | 玩家档案 |
| `.save/players/*.json` | 独立版（Python） | 玩家档案 |
| `./save/players/*.json` | 独立版（Docker） | 玩家档案 |
| `%LOCALAPPDATA%\OnceUponAnEscape\save` | Windows 应用 | 玩家档案 |
| `%LOCALAPPDATA%\OnceUponAnEscape\assets` | Windows 应用 | 下载的 3D 资源 |
| `web/assets/ph/`、`web/assets/index.json` | 所有服务器版本 | 下载的 3D 资源及其索引 |

## 浏览器存储

| 键 | 内容 |
|---|---|
| `escape.pid` | 本浏览器的玩家 id（登录后） |
| `escape.settings` | 设置：语言、文字速度、自动跳过已看场景、鼠标灵敏度、音效、画质（默认 `high`）、锁辅助、已看过的场景和提示 |
| `escape.offline.players` | 仅网页版：所有档案 |

## HTTP 端点

带有请求和响应示例的完整列表见 [09 · 参考 › HTTP API](../../../09-Reference/README/README.zh-CN.md#http-api)。

---

下一篇：[07 · 会话 →](../../../07-Sessions/README/README.zh-CN.md)
