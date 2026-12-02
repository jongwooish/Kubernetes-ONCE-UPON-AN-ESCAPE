# 06-3 · 房间与扩展

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | **简体中文** | [Español](README.es.md) | [Français](README.fr.md)

[← 06-2 · 部署游戏](../../02-Deploy-Game/README/README.zh-CN.md) · 下一篇：[06-4 · Docker 与独立版 →](../../04-Docker-Standalone/README/README.zh-CN.md)

Kubernetes 版最有趣的地方：每一次预约都是一个真实的 Pod。本页介绍如何观察它们、它们落在哪里、如何修改上限，以及如何用多名玩家测试。

## 目录

- [观察房间 Pod 的诞生](#观察房间-pod-的诞生)
- [房间在哪里运行？](#房间在哪里运行)
- [能放下多少个房间？](#能放下多少个房间)
- [修改房间上限](#修改房间上限)
- [不用 Pod 的房间](#不用-pod-的房间)
- [用多名玩家测试](#用多名玩家测试)
- [让工作节点下线维护](#让工作节点下线维护)
- [再添加一个工作节点](#再添加一个工作节点)
- [清理房间](#清理房间)

## 观察房间 Pod 的诞生

打开两个连到 `kube-cp` 的 SSH 窗口。

```bash
# 窗口 1
kubectl -n escape-rooms get pods -o wide -w
# 窗口 2
kubectl -n escape-system logs deploy/escape-lobby -f
```

现在在浏览器中预约 *The Girl in the High Tower*（高塔上的少女）。在窗口 1 中：

```text
NAME                 READY   STATUS              NODE
room-tower-3fa9c1    0/1     Pending             <none>
room-tower-3fa9c1    0/1     ContainerCreating   kube-w2
room-tower-3fa9c1    1/1     Running             kube-w2       ← 此时浏览器画面淡入
...
room-tower-3fa9c1    1/1     Terminating         kube-w2       ← 你逃脱了或离开了
```

看看房间 Pod 的内部：

```bash
kubectl -n escape-rooms get pod room-tower-3fa9c1 -o yaml | less     # 大厅生成的 spec
kubectl -n escape-rooms get pods -L theme,player                     # 标签：theme、player（哈希值）
kubectl -n escape-rooms logs room-tower-3fa9c1
```

## 房间在哪里运行？

大厅按以下放置规则构建每个房间 Pod（`server/sessions.py`、`_pod_manifest`）：

| 规则 | 效果 |
|---|---|
| 节点亲和性 **required**：`escape.io/image In [ready]` | 只去有镜像的节点 |
| 基于 `kubernetes.io/hostname` 的 Pod 反亲和性 **preferred**（权重 50） | 尽可能把房间分散到各个节点 |
| 对 `node-role.kubernetes.io/control-plane` 的容忍 | `kube-cp` 也可以承接房间 |

```bash
kubectl get nodes -L escape.io/image
kubectl -n escape-rooms get pods -o wide        # NODE 列
```

想让房间**只在工作节点上**运行？去掉控制平面上的标签：

```bash
kubectl label node kube-cp escape.io/image-
```

（大厅本身因为有自己的 `nodeSelector`，仍然留在 `kube-cp` 上。）

## 能放下多少个房间？

每个房间请求 **20m CPU** 和 **32 Mi** 内存（limit 128 Mi）。调度器只看 requests：

| 节点 | 可分配资源（示例） | 按 CPU 算的房间数 | 按内存算的房间数 |
|---|---|---|---|
| 2 vCPU、4 GB 的工作节点 | 约 1900m、约 3.5 Gi | 约 90 | 约 100 |

实际上，大厅的上限（`ESCAPE_MAX_ROOMS`，默认 **12**）早在那之前就会达到。

```bash
kubectl describe node kube-w1 | sed -n '/Allocated resources/,/Events/p'
kubectl top pods -n escape-rooms          # 需要 metrics-server（默认未安装）
```

## 修改房间上限

```bash
kubectl -n escape-system set env deployment/escape-lobby ESCAPE_MAX_ROOMS=30
kubectl -n escape-system rollout status deployment/escape-lobby
```

或者编辑 `k8s/escape.yaml` 后执行 `kubectl apply -f k8s/escape.yaml`，这样修改在下次部署后仍然有效。

> [!WARNING]
> 修改环境变量会**重启大厅**。进行中的游戏保存在大厅的内存里，所以会结束。请在没人玩的时候修改，然后删除残留的房间：`kubectl -n escape-rooms delete pod -l app=escape-room`。

达到上限后，新的预约**仍然可用**：它们在大厅进程里运行，而不是在 Pod 里（运营看板会显示为 `(local)`）。没有人会被拒之门外。

## 不用 Pod 的房间

```bash
kubectl -n escape-system set env deployment/escape-lobby ESCAPE_SESSION_PODS=0
```

现在所有房间都在大厅里运行 —— 和独立版一样。设回 `1` 就会重新使用 Pod。这很方便做对比：同一个游戏，有无“每位玩家一个 Pod”的差别。

## 用多名玩家测试

你可以在一台 PC 上扮演多名玩家：

1. 在普通窗口中打开 `http://192.168.126.100/`，以 `alice` 登录。
2. 打开一个**无痕窗口**（或另一个浏览器），以 `bob` 登录。
3. `alice` 预约一个主题；记下右上角的**加入码**。
4. `bob`：*大厅 → 主题 → 协作加入* → 输入加入码 → **加入**。

整个队伍只有**一个**房间 Pod：

```bash
kubectl -n escape-rooms get pods      # 一个 Pod，两名玩家
```

以 `alice` 打开一把锁 —— `bob` 大约 0.3 秒内就能看到。以 `bob` 离开 —— Pod 为 `alice` 继续运行。以 `alice` 离开 —— Pod 被删除。

要测试多个*各自独立*的房间，就多开几个无痕窗口，使用不同的昵称，不输入加入码直接预约。观察它们分散到各个节点上。

## 让工作节点下线维护

```bash
kubectl cordon kube-w1                 # 不再往那里放新 Pod
kubectl label node kube-w1 escape.io/image-
# … 等待 kube-w1 上进行中的游戏结束，或者：
kubectl -n escape-rooms delete pod --field-selector spec.nodeName=kube-w1
# … 维护 …
kubectl uncordon kube-w1
kubectl label node kube-w1 escape.io/image=ready
```

房间 Pod 使用 `restartPolicy: Never`，并且不受 Deployment 管理，所以被删除的房间 Pod **不会被重建** —— 那局游戏就结束了。这是有意为之：一个房间只属于一次预约。

## 再添加一个工作节点

1. 新建第四台 VM（`kube-w3`，例如 `192.168.126.13`），在每个节点上把它加入 `cluster/01-node-prep/hosts.add`。
2. 在它上面运行 [06-1 · 集群搭建](../../01-Cluster-Setup/README/README.zh-CN.md) 的 Part 1–3，然后 `kubeadm join`。
3. 再运行一次 `bash scripts/build-and-deploy.sh` —— 它会把镜像复制到 `kubectl get nodes` 中的**每个**节点并打上标签。

## 清理房间

```bash
kubectl -n escape-rooms get pods
kubectl -n escape-rooms delete pod -l app=escape-room          # 所有房间（进行中的游戏会结束）
kubectl -n escape-rooms delete pod --field-selector=status.phase=Failed
```

你很少需要这样做：游戏结束时房间会被删除，大厅的 reaper 会移除被放弃的会话，而且每个房间 Pod 都设置了 `activeDeadlineSeconds` = 时间限制 + 30 分钟，作为最后的保险。详情：[07 · 会话](../../../07-Sessions/README/README.zh-CN.md)。

---

下一篇：[06-4 · Docker 与独立版 →](../../04-Docker-Standalone/README/README.zh-CN.md)
