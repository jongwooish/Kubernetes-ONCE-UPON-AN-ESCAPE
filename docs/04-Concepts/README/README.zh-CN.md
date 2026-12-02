# 04 · 概念

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | **简体中文** | [Español](README.es.md) | [Français](README.fr.md)

[← 文档](../../README/README.zh-CN.md) · 下一篇：[05 · 架构 →](../../05-Architecture/README/README.zh-CN.md)

这里用尽量少的术语，讲清 Kubernetes / Docker 路线需要的理论。
每个概念的最后都有一段 **“在本游戏中”**，告诉你在这个仓库的哪里能看到它实际运作。

> [!TIP]
> 开始之前不必把这一页从头读到尾。把它和 [06 · 配置](../../06-Configuration/README/README.zh-CN.md) 并排打开，遇到生词再回来查就好。

## 目录

1. [大局：一家密室逃脱咖啡馆](#1-大局一家密室逃脱咖啡馆)
2. [程序、进程、服务器、端口](#2-程序进程服务器端口)
3. [虚拟机与容器](#3-虚拟机与容器)
4. [镜像、容器与镜像仓库](#4-镜像容器与镜像仓库)
5. [Docker、Podman、containerd —— 谁负责什么](#5-dockerpodmancontainerd--谁负责什么)
6. [为什么需要 Kubernetes？](#6-为什么需要-kubernetes)
7. [Kubernetes 集群的组成部分](#7-kubernetes-集群的组成部分)
8. [描述你想要的状态：YAML 与 `kubectl apply`](#8-描述你想要的状态yaml-与-kubectl-apply)
9. [本游戏用到的 Kubernetes 对象](#9-本游戏用到的-kubernetes-对象)
10. [选择节点：标签、选择器、亲和性、污点](#10-选择节点标签选择器亲和性污点)
11. [健康与资源：探针、requests、limits](#11-健康与资源探针requestslimits)
12. [网络：Pod IP、CNI、Service、LoadBalancer](#12-网络pod-ipcniserviceloadbalancer)
13. [存储：存档放在哪里](#13-存储存档放在哪里)
14. [权限：ServiceAccount 与 RBAC](#14-权限serviceaccount-与-rbac)
15. [一张图看全部](#15-一张图看全部)
16. [术语表](#16-术语表)
17. [延伸阅读](#17-延伸阅读)

---

## 1. 大局：一家密室逃脱咖啡馆

想象一家真实的密室逃脱咖啡馆。

| 在咖啡馆里 | 在本项目中 |
|---|---|
| **前台**接待客人、卖附加项目、接受预约 | **大厅（lobby）** —— 整个游戏只有一个 Web 服务器 |
| 每个预约都有**自己的独立房间** | 每个预约都有**自己的房间 Pod** |
| 客人离开后，房间被打扫并关闭 | 游戏结束后，房间 Pod 被**删除** |
| **经理**决定哪一层有空房间 | **Kubernetes** 决定由哪台计算机（节点）运行房间 |
| 咖啡馆所在的大楼 | **集群**：三台协同工作的虚拟机 |
| 招牌上的街道地址 | **LoadBalancer IP** `192.168.126.100` |

整个思路就是这样。下面的内容逐一解释让它运转起来的各个部分。

## 2. 程序、进程、服务器、端口

- **程序**是磁盘上的一个文件，例如 `server/main.py`。
- **进程**是正在运行的程序。它占用内存，操作系统会给它一个 ID。
- **服务器**是一个等待请求并作出回应的进程。我们的游戏服务器等待的是浏览器。
- **端口**是计算机上带编号的门。一台计算机有很多端口；一个进程监听其中一个。
  我们的服务器监听 **8080**。浏览器默认使用 **80**，所以 Kubernetes Service 会把 `80 → 8080` 做映射。

> **在本游戏中：** `python3 -m server.main` 启动服务器。`ESCAPE_LISTEN_PORT=8080` 决定端口。

## 3. 虚拟机与容器

两者都能让软件在一个隔离的盒子里运行，只是层次不同。

```mermaid
flowchart TB
  subgraph VM["虚拟机"]
    direction TB
    H1[硬件] --> HV[虚拟机管理程序<br>VMware Workstation]
    HV --> G1[客户机操作系统<br>Debian 内核] --> A1[应用]
    HV --> G2[客户机操作系统<br>Debian 内核] --> A2[应用]
  end
  subgraph CT["容器"]
    direction TB
    H2[硬件] --> OS[一个操作系统内核<br>Linux]
    OS --> R[容器运行时]
    R --> C1[容器<br>应用 + 库]
    R --> C2[容器<br>应用 + 库]
  end
```

| | 虚拟机 | 容器 |
|---|---|---|
| 里面有什么 | 一整套带有自己内核的操作系统 | 只有应用和它需要的文件 |
| 启动时间 | 几十秒到几分钟 | 约一秒 |
| 大小 | 若干 GB | 几 MB 到几百 MB |
| 隔离程度 | 非常强（独立内核） | 对大多数应用足够强（共享内核，靠 *namespaces* 和 *cgroups* 隔开） |
| 适合 | 运行不同的操作系统、实验环境 | 打包并运行同一个应用的大量副本 |

容器之所以可行，靠的是 Linux 的两项功能：

- **Namespaces** 让进程看到属于自己的系统视图 —— 自己的进程列表、自己的网络、自己的文件。在盒子里，应用以为只有自己。
- **cgroups**（控制组）限制盒子可以使用多少 CPU 和内存。

> **在本游戏中：** 我们**两者都用**。三台 **VM**（`kube-cp`、`kube-w1`、`kube-w2`）是集群的“计算机”。在它们之上，大厅和每个房间都以**容器**形式运行。房间大约一秒就能启动，所以每个预约都能得到一个全新的房间。

## 4. 镜像、容器与镜像仓库

- **镜像**是一个只读的包：操作系统基础层、Python、我们的代码、3D 资源以及启动命令。可以把它想成**冷冻好的菜谱 + 食材**。
- **容器**是镜像的一个运行副本。一个镜像可以启动很多容器，就像用一份菜谱烤出很多蛋糕。
- **镜像仓库（registry）**是存放镜像的商店（Docker Hub、GitHub Container Registry ……）。`docker.io/library/python:3.13-slim` 来自 Docker Hub。
- **Dockerfile**（也叫 *Containerfile*）是构建镜像的菜谱，每一步生成一层。

我们的 [`Dockerfile`](../../../Dockerfile)，逐步说明：

```dockerfile
FROM docker.io/library/python:3.13-slim        # 1. 从一个小巧的 Debian + Python 镜像开始
RUN python3 -c "...urlretrieve(.../kubectl)"   # 2. 加入 kubectl，让大厅可以创建房间 Pod
WORKDIR /app
COPY server/ data/ ...                         # 3. 复制游戏服务器和主题数据
RUN python3 scripts/fetch_assets.py            # 4. 把 CC0 3D 资源下载到镜像里
COPY web/ /app/web/                            # 5. 复制浏览器客户端
ENV ESCAPE_LISTEN_PORT=8080 ESCAPE_SAVE_DIR=/save
EXPOSE 8080
CMD ["python3", "-m", "server.main"]           # 6. 容器启动时运行什么
```

**层与缓存。** 每一步都会生成一层。如果某一步以及它之前的所有步骤都没有变化，构建工具会复用旧的层。所以耗时的资源下载（第 4 步）放在 `COPY web/` *之前* —— 修改 JavaScript 不会重新下载资源。

> **在本游戏中：** 一个镜像 `localhost/escape:0.1.0` 扮演**两种角色**。由环境变量 `ESCAPE_MODE` 决定：`lobby`（网页 + 商店 + 预约）或 `room`（一个主题、一局游戏）。

## 5. Docker、Podman、containerd —— 谁负责什么

很多工具的职责里都带着“容器”二字。它们工作在不同的层次：

```mermaid
flowchart LR
  U[你] --> P[Podman / Docker<br>构建、运行、保存镜像]
  K[kubelet<br>Kubernetes 节点代理] -->|CRI| CD[containerd<br>保存并运行容器]
  CD --> RC[runc<br>启动 Linux 进程]
  P -. podman save → ctr import .-> CD
```

| 工具 | 层次 | 本项目中的用途 |
|---|---|---|
| **Docker** | 开发者工具：构建、运行、compose | 独立版（`docker compose up`） |
| **Podman** | 兼容 Docker，没有后台守护进程，很多 Linux 上预装 | 在 `kube-cp` 上构建镜像（`podman build`） |
| **containerd** | Kubernetes 在每个节点上对接的运行时 | 运行大厅和房间 Pod |
| **ctr** | containerd 自带的命令行工具 | 把我们的镜像导入 containerd |
| **CRI** | Container Runtime Interface —— kubelet 与运行时之间的“插头” | （自动） |
| **runc** | 最底层的部分：真正启动隔离的 Linux 进程 | （自动） |

**为什么要 `podman save` 和 `ctr import`？** 通常你会把镜像推送到镜像仓库，再由每个节点拉取。这个实验环境里没有镜像仓库，所以 `scripts/build-and-deploy.sh` 手动完成这件事：

```bash
podman build -t localhost/escape:0.1.0 .                     # 构建
podman save -o /tmp/escape-0.1.0.tar localhost/escape:0.1.0  # 镜像 → 一个 .tar 文件
ctr -n k8s.io images import /tmp/escape-0.1.0.tar            # .tar → containerd（命名空间 k8s.io = Kubernetes 使用的那个）
scp /tmp/escape-0.1.0.tar root@kube-w1:/tmp/ && ssh root@kube-w1 ctr -n k8s.io images import ...   # 每个工作节点同样操作
```

由于镜像已经在节点上，Pod 使用 `imagePullPolicy: Never` —— “不要尝试下载”。

> **在本游戏中：** 拥有该镜像的节点会被打上标签 `escape.io/image=ready`。房间 Pod 只会被放到带有这个标签的节点上（[第 10 节](#10-选择节点标签选择器亲和性污点)）。

## 6. 为什么需要 Kubernetes？

单靠 Docker 只能在**一台**计算机上运行容器。一旦有了多台计算机和大量容器，就得有人回答这样的问题：

- 哪台计算机还有空间放下一个容器？
- 某个容器崩溃了 —— 谁来重启它？
- 容器来来去去，IP 地址也随之变化 —— 用户怎么找到它们？
- 谁有权创建或删除容器？

**Kubernetes**（常写作 **K8s** —— K、中间 8 个字母、s）负责回答这些问题。你告诉它**你想要什么**（“一个大厅，可以通过这个 IP 访问”），它就会持续工作，直到现实与之相符。这叫做**期望状态（desired state）**或**声明式**管理。

```mermaid
flowchart LR
  D[期望状态<br>你写的 YAML] --> C{控制器<br>进行比较}
  A[实际状态<br>正在运行的东西] --> C
  C -->|不一致？| F[修正：<br>启动、停止、迁移]
  F --> A
```

这个循环永不停止。手动删除大厅 Pod，几秒后 Deployment 控制器就会创建一个新的。

## 7. Kubernetes 集群的组成部分

**集群**是一组机器（**节点**）。其中一台或多台是**控制平面**（大脑），其余是**工作节点**（双手）。

```mermaid
flowchart TB
  subgraph CP["kube-cp — 控制平面 (192.168.126.10)"]
    API[kube-apiserver<br>所有请求的正门]
    ETCD[(etcd<br>期望状态的数据库)]
    SCH[kube-scheduler<br>为新 Pod 挑选节点]
    CM[controller-manager<br>负责修正的循环]
    API <--> ETCD
    SCH --> API
    CM --> API
  end
  subgraph W1["kube-w1 — 工作节点 (.11)"]
    K1[kubelet] --> C1[containerd]
    P1[kube-proxy]
  end
  subgraph W2["kube-w2 — 工作节点 (.12)"]
    K2[kubelet] --> C2[containerd]
    P2[kube-proxy]
  end
  K1 --> API
  K2 --> API
  U[kubectl] --> API
```

| 组件 | 运行在 | 职责 |
|---|---|---|
| **kube-apiserver** | 控制平面 | 进入集群的唯一入口。`kubectl`、kubelet 和控制器都与它通信 |
| **etcd** | 控制平面 | 小巧可靠的键值数据库，保存所有对象 |
| **kube-scheduler** | 控制平面 | 查看尚未分配节点的新 Pod，并挑选最合适的节点 |
| **kube-controller-manager** | 控制平面 | 运行各种控制器（Deployment、ReplicaSet、Node ……），保持期望 = 实际 |
| **kubelet** | 每个节点 | 节点的代理。接收分配给本节点的 Pod，并让 containerd 运行它们 |
| **kube-proxy** | 每个节点 | 编写网络规则，让 Service IP 能到达正确的 Pod |
| **容器运行时** | 每个节点 | 在我们这里是 containerd |
| **CNI 插件** | 每个节点 | 给 Pod 分配 IP 地址并把它们连接起来（Calico） |

你会输入的工具：

- **kubeadm** 用来搭建集群：在控制平面上 `kubeadm init`，在工作节点上 `kubeadm join`。
- **kubectl** 是遥控器：`kubectl get pods`、`kubectl apply -f`、`kubectl logs`。
- **kubeconfig**（`~/.kube/config`）这个文件告诉 kubectl API 服务器在哪里、你是谁。在这里它只存在于 `kube-cp` 上，所以在工作节点上运行 `kubectl` 会失败（[08 · 故障排查](../../08-Troubleshooting/README/README.zh-CN.md)）。

> **在本游戏中：** 集群由 [`cluster/`](../../../cluster/) 里的脚本搭建 —— Debian 13、Kubernetes 1.34、containerd、Calico、MetalLB。

## 8. 描述你想要的状态：YAML 与 `kubectl apply`

Kubernetes 对象用 **YAML** 书写 —— 带缩进的 `key: value` 文本。每个对象都有相同的四个部分：

```yaml
apiVersion: apps/v1          # 由哪个 API 版本定义这种类型
kind: Deployment             # 对象的类型
metadata:                    # 名称、命名空间、标签
  name: escape-lobby
  namespace: escape-system
spec:                        # 你想要什么（期望状态）
  replicas: 1
  ...
```

`kubectl apply -f k8s/escape.yaml` 会把整个文件发送给 API 服务器。重复运行也是安全的：Kubernetes 只修改有差异的部分。一个文件里可以放多个对象，用 `---` 分隔。

> **在本游戏中：** 所有常驻的东西都在一个文件里：[`k8s/escape.yaml`](../../../k8s/escape.yaml)。房间 Pod **不在**这个文件里 —— 大厅用 Python 动态创建它们（`server/sessions.py`、`_pod_manifest`）。

## 9. 本游戏用到的 Kubernetes 对象

### Namespace —— 存放对象的文件夹

**Namespace** 把对象分组，并允许按组设置权限。名称只需要在同一个 namespace 内唯一。

> **在本游戏中：** `escape-system` 放大厅；`escape-rooms` 放房间 Pod。清理所有房间只需一条命令：`kubectl -n escape-rooms delete pod -l app=escape-room`。

### Pod —— Kubernetes 运行的最小单位

**Pod** 是一个或多个共享 IP 地址、运行在同一节点上的容器。通常：一个 Pod = 一个容器。

- Pod 是**一次性的**。Pod 死掉后不会被修复，而是新建一个。
- 每个 Pod 都从 CNI 获得自己的 IP 地址（例如 `10.244.1.23`）。

> **在本游戏中：** 每次预约都会创建一个名字类似 `room-tower-3fa9c1` 的 Pod。它设置了 `restartPolicy: Never`（结束的游戏不应重启）和 `activeDeadlineSeconds` = 时间限制 + 30 分钟，这样被遗忘的房间会自行删除。

### Deployment —— “保持 N 个这种 Pod 在运行”

**Deployment** 管理一个 **ReplicaSet**，后者让所请求数量的 Pod 副本（**replicas**）保持存活，并在更新时替换它们。

> **在本游戏中：** `escape-lobby` 设置了 `replicas: 1` 和 `strategy: Recreate`。只有一个副本，因为进行中的游戏保存在大厅的内存里；*Recreate* 会先停止旧大厅再启动新大厅，所以两个大厅永远不会争抢同一批存档文件。

### Service —— 稳定的名称和地址

每次 Pod 被重建，Pod IP 都会变化。**Service** 为一组（通过**标签**选出的）Pod 提供一个稳定的地址，并把流量分发给它们。

| 类型 | 可从哪里访问 | 典型用途 |
|---|---|---|
| `ClusterIP`（默认） | 仅集群内部 | Pod 到 Pod |
| `NodePort` | `<任意节点 IP>:30000–32767` | 快速测试 |
| `LoadBalancer` | 一个真实的外部 IP | 集群外的用户 |

> **在本游戏中：** Service `escape` 是 `type: LoadBalancer`，选择带有 `app: escape-lobby` 的 Pod，并把端口 **80 → 8080** 映射。MetalLB 给它分配 `192.168.126.100`。房间 Pod **没有** Service：只有大厅与它们通信，直接使用 Pod IP。

### ConfigMap —— 以对象形式存放的设置和文件

**ConfigMap** 保存文本（设置、小文件），并能以文件形式挂载到 Pod 里。

> **在本游戏中：** 可选的 ConfigMap `escape-custom-themes` 挂载在 `/extra-themes`。把你自己的主题 JSON 放进去，它就会出现在大厅里（[06 · 配置 → 自定义主题](../../06-Configuration/05-Custom-Themes/README/README.zh-CN.md)）。

### ServiceAccount、Role、RoleBinding —— 见[第 14 节](#14-权限serviceaccount-与-rbac)。

## 10. 选择节点：标签、选择器、亲和性、污点

**标签（label）**是贴在任意对象上的 `key=value` 标记。**选择器（selector）**按标签查找对象。

```bash
kubectl label node kube-w1 escape.io/image=ready
kubectl get nodes -L escape.io/image          # 把该标签显示为一列
kubectl get pods -l app=escape-room           # 按标签选择
```

影响 Pod 运行位置的方式，从简单到灵活：

| 工具 | 含义 | 在本游戏中 |
|---|---|---|
| `nodeSelector` | “只要带有完全相同标签的节点” | 大厅：`kubernetes.io/hostname: kube-cp`（存档在这个节点上） |
| **节点亲和性**（required） | 同上，但可以用 `In`、`NotIn`、`Exists` 等运算符 | 房间 Pod：只去 `escape.io/image` 为 `ready` 的节点 |
| **Pod 反亲和性**（preferred） | “尽量别把我放在这类 Pod 旁边” | 房间 Pod 偏好房间较少的节点（`weight: 50`），让房间分散开 |
| **污点 taint**（在节点上） | “除非能容忍，否则 Pod 别靠近” | 控制平面带有 `node-role.kubernetes.io/control-plane:NoSchedule` |
| **容忍 toleration**（在 Pod 上） | “我接受那个污点” | 大厅和房间 Pod 都容忍它，所以它们*可以*运行在 `kube-cp` 上 |

*Required* 规则必须满足，否则 Pod 会停在 `Pending`。*Preferred* 规则是带权重的愿望。

## 11. 健康与资源：探针、requests、limits

**探针（probe）**让 kubelet 检查容器：

| 探针 | 问题 | 失败时 |
|---|---|---|
| `readinessProbe` | “你准备好接收流量了吗？” | 在就绪之前从 Service 中移除 |
| `livenessProbe` | “你还活着吗？” | 重启容器 |
| `startupProbe` | “你启动完了吗？” | （这里不使用） |

> **在本游戏中：** 大厅响应 `GET /api/health`；房间 Pod 每秒响应 `GET /room/health`。大厅会先用 `kubectl wait --for=condition=Ready` 等待，再把玩家送进去 —— 所以画面淡入的那一刻，房间已经就绪。

**requests 和 limits** 描述 CPU 和内存：

- **request** = Pod 能保证得到的量。调度器只会把 Pod 放到 requests 放得下的地方。
- **limit** = 上限。内存用量超过 limit，容器就会被杀掉（**OOMKilled**）。
- CPU 以 **millicores（毫核）**计：`1000m` = 一个 CPU 核心，`20m` = 一个核心的 2 %。

| Pod | CPU request | 内存 request | 内存 limit |
|---|---|---|---|
| 大厅 | 100m | 96 Mi | 384 Mi |
| 每个房间 | 20m | 32 Mi | 128 Mi |

房间之所以很小，是因为它只负责检查规则；所有 3D 绘制都在玩家的浏览器里完成。

## 12. 网络：Pod IP、CNI、Service、LoadBalancer

这个实验环境里有三个不同的地址段。把它们区分开，是这里最重要的网络概念：

| 地址段 | 谁在用 | 例子 |
|---|---|---|
| `192.168.126.0/24` | VMware NAT 网络（**VMnet8**）上的 VM | `kube-cp` = `.10`，游戏 = `.100` |
| `10.244.0.0/16` | **Pod IP**，由 Calico 分配 | `10.244.1.23` |
| `10.96.0.0/12` | **Service ClusterIP**，虚拟的 | `10.96.0.10`（DNS） |

**CNI 与 Calico。** Kubernetes 自己并不连接 Pod。**CNI 插件**（Container Network Interface）给每个 Pod 分配 IP，并在节点之间路由流量。我们使用 **Calico**。在安装 CNI 之前，所有节点都是 `NotReady`。

> [!IMPORTANT]
> Calico 默认的 Pod 地址段是 `192.168.0.0/16`，它**包含**了我们的 VM 网络 `192.168.126.0/24`。两个网络声称拥有相同的地址，路由就会出错。所以 `cluster/04-calico/prepare-calico.sh` 会把它改写为 `10.244.0.0/16`，也就是传给 `kubeadm init` 的同一个 `podSubnet`。

**kube-proxy** 在每个节点上用 iptables 规则，把 Service 的虚拟 IP 转换成真实的 Pod IP。

**LoadBalancer 与 MetalLB。** 在云上（AWS、GCP ……），`type: LoadBalancer` 会向云平台申请一个公网 IP。我们自己的 VM 上没有云，所以 Service 会永远停在 `<pending>`。**MetalLB** 填补了这个空缺：

1. 你给 MetalLB 一个 VM 网络上的空闲地址**池**：`192.168.126.100–120`。
2. 出现 LoadBalancer Service 时，MetalLB 从池中挑一个地址。
3. 在 **L2 模式**下，由一个节点回应该地址的 **ARP** 请求（“`192.168.126.100` 就是我！”），这样 Windows 浏览器发出的流量就能到达集群。

```mermaid
sequenceDiagram
  participant B as Windows 上的浏览器
  participant N as 某个节点 MetalLB speaker
  participant S as Service escape
  participant L as 大厅 Pod 10.244.x.x:8080
  participant R as 房间 Pod 10.244.y.y:8080
  B->>N: ARP: 谁拥有 192.168.126.100？
  N-->>B: 我 （本节点的 MAC）
  B->>N: GET http://192.168.126.100/
  N->>S: kube-proxy 规则
  S->>L: 端口 80 → 8080
  B->>L: POST /api/run/unlock （尝试开锁）
  L->>R: POST http://10.244.y.y:8080/room/unlock
  R-->>L: 结果
  L-->>B: 结果
```

**Service links。** 默认情况下，Kubernetes 会把同一 namespace 里的每个 Service 以环境变量的形式放进每个容器，比如 `ESCAPE_PORT=tcp://10.96.x.x:80`。我们的应用也读取 `ESCAPE_*` 变量，所以一个名为 `escape` 的 Service 就把它弄坏了。我们所有的 Pod 都设置了 `enableServiceLinks: false`（[08 · 故障排查](../../08-Troubleshooting/README/README.zh-CN.md)）。

## 13. 存储：存档放在哪里

写在容器里的文件会随容器一起消失。要保留数据，就要挂载一个 **volume（卷）**。

| 卷类型 | 含义 | 在本游戏中 |
|---|---|---|
| `hostPath` | 节点本身上的一个文件夹 | `kube-cp` 上的 `/var/lib/escape` → 大厅里的 `/save`（玩家档案） |
| `configMap` | 来自 ConfigMap 的文件 | `/extra-themes` 中的自定义主题 |
| `persistentVolumeClaim` | 来自存储系统的存储 | （未使用 —— 实验环境里单节点文件夹就够了） |

由于 `hostPath` 绑定在一个节点上，大厅通过 `nodeSelector` 被固定在 `kube-cp` 上。房间 Pod **不保存任何文件**：游戏结束时，由大厅把结果写入玩家的档案。

## 14. 权限：ServiceAccount 与 RBAC

与 API 服务器通信的 Pod 需要一个身份和相应的权限。

- **ServiceAccount** 是 Pod 的身份。它的令牌会自动挂载进 Pod，Pod 里的 `kubectl` 就使用它。
- **RBAC**（基于角色的访问控制）规定一个身份可以做什么：
  - **Role** 列出在**一个 namespace** 内，对哪些 `resources` 允许哪些 `verbs`；
  - **RoleBinding** 把这个 Role 授予某个 ServiceAccount（或用户）。

> **在本游戏中：** ServiceAccount `escape-game`（在 `escape-system` 中）绑定到 `escape-rooms` 中的 Role `escape-room-manager`，它只允许对 `pods` 执行 `create, get, list, watch, delete, patch`。大厅碰不了其他任何东西 —— 不能碰 Service，不能碰 Secret，也不能碰其他 namespace。这就是**最小权限原则**。

```bash
kubectl auth can-i create pods -n escape-rooms --as=system:serviceaccount:escape-system:escape-game   # yes
kubectl auth can-i delete pods -n kube-system  --as=system:serviceaccount:escape-system:escape-game   # no
```

## 15. 一张图看全部

```mermaid
flowchart TB
  subgraph NET["VMware NAT · 192.168.126.0/24"]
    WIN[Windows 浏览器]
    subgraph CL["Kubernetes 集群"]
      MLB[[MetalLB<br>192.168.126.100]]
      subgraph SYS["namespace escape-system"]
        SVC[Service escape<br>LoadBalancer 80→8080]
        DEP[Deployment escape-lobby<br>replicas 1]
        LOB[Pod 大厅<br>ServiceAccount escape-game]
        HP[(hostPath<br>/var/lib/escape)]
        CMAP[(ConfigMap<br>escape-custom-themes)]
      end
      subgraph RMS["namespace escape-rooms"]
        R1[Pod room-tower-…]
        R2[Pod room-rose-…]
      end
      RB{{Role + RoleBinding<br>仅限 pods}}
      API[kube-apiserver]
    end
  end
  WIN --> MLB --> SVC --> LOB
  DEP --> LOB
  LOB --- HP
  LOB --- CMAP
  LOB -- kubectl apply/delete --> API
  RB -. 允许 .-> LOB
  API --> R1
  API --> R2
  LOB -- /api/run/* → /room/* --> R1
  LOB -- /api/run/* → /room/* --> R2
```

| 概念 | 文件 | 看哪里 |
|---|---|---|
| 镜像、层 | [`Dockerfile`](../../../Dockerfile) | `FROM`、`RUN fetch_assets.py`、`CMD` |
| Namespace、RBAC、Deployment、Service | [`k8s/escape.yaml`](../../../k8s/escape.yaml) | `kind:` 行 |
| 房间 Pod 规格（亲和性、探针、limits、期限） | [`server/sessions.py`](../../../server/sessions.py) | `_pod_manifest` |
| 创建 / 等待 / 删除房间 Pod | [`server/sessions.py`](../../../server/sessions.py) | `_start_pod`、`end_session` |
| 构建 → 导入 → 打标签 → 部署 | [`scripts/build-and-deploy.sh`](../../../scripts/build-and-deploy.sh) | `[1/6]` … `[6/6]` |
| 搭建集群 | [`cluster/`](../../../cluster/) | `01-node-prep` … `06-test` |

## 16. 术语表

| 术语 | 简短解释 |
|---|---|
| **Cluster（集群）** | 由 Kubernetes 作为一个整体管理的一组机器 |
| **Node（节点）** | 集群中的一台机器（这里是一台 VM） |
| **Control plane（控制平面）** | 运行 API 服务器、etcd、调度器和控制器的节点 |
| **Worker（工作节点）** | 运行应用 Pod 的节点 |
| **Pod** | Kubernetes 运行的最小单位：一个或多个容器，共用一个 IP |
| **Deployment / ReplicaSet** | 保持 N 个 Pod 副本运行并负责更新 |
| **Service** | 位于一组 Pod 前面的稳定地址 |
| **Namespace** | 存放对象的文件夹 |
| **Label / selector** | 对象上的标记 / 按标记查询 |
| **Taint / toleration** | 节点上的“请远离”标记 / 忽略该标记的许可 |
| **Affinity（亲和性）** | 规定 Pod 偏好或必须在哪里运行的规则 |
| **Probe（探针）** | 由 kubelet 执行的健康检查 |
| **CNI** | 给 Pod 分配网络地址的插件（Calico） |
| **MetalLB** | 在裸机或 VM 集群上给 LoadBalancer Service 分配真实 IP |
| **ARP** | 本地网络上的“谁拥有这个 IP？”询问 |
| **RBAC** | 规定谁可以做什么的规则 |
| **kubeadm / kubectl / kubelet** | 搭建集群 / 遥控器 / 节点代理 |
| **containerd / ctr** | 每个节点上的容器运行时 / 它的命令行工具 |
| **OOMKilled** | 容器因内存用量超过 limit 而被停止 |
| **Desired state（期望状态）** | 你在 YAML 里声明的东西；Kubernetes 让现实一直与之相符 |

## 17. 延伸阅读

- Kubernetes 文档 —— 概念：https://kubernetes.io/docs/concepts/
- kubeadm：https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/
- Calico：https://docs.tigera.io/calico/latest/about/
- MetalLB —— 概念与 L2 模式：https://metallb.universe.tf/concepts/
- containerd：https://containerd.io/docs/
- Podman：https://docs.podman.io/

---

下一篇：[05 · 架构 →](../../05-Architecture/README/README.zh-CN.md)
