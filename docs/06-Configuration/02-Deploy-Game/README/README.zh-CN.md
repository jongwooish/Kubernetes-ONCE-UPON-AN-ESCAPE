# 06-2 · 部署游戏

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | **简体中文** | [Español](README.es.md) | [Français](README.fr.md)

[← 06-1 · 集群搭建](../../01-Cluster-Setup/README/README.zh-CN.md) · 下一篇：[06-3 · 房间与扩展 →](../../03-Rooms-and-Scaling/README/README.zh-CN.md)

在 `kube-cp` 上构建游戏镜像，把它放到每个节点上，再部署大厅。一个脚本就能全部完成：[`scripts/build-and-deploy.sh`](../../../../scripts/build-and-deploy.sh)。

## 目录

- [开始之前](#开始之前)
- [可选：配置到工作节点的 SSH 密钥](#可选配置到工作节点的-ssh-密钥)
- [运行部署脚本](#运行部署脚本)
- [每一步做了什么](#每一步做了什么)
- [打开游戏](#打开游戏)
- [检查一切是否正常](#检查一切是否正常)
- [修改代码后更新](#修改代码后更新)
- [卸载](#卸载)

## 开始之前

- [06-1 · 集群搭建](../../01-Cluster-Setup/README/README.zh-CN.md) 已完成：3 个节点 `Ready`，MetalLB 正在运行，测试应用**已删除**。
- 你在 `kube-cp` 上以 `root` 身份，位于解压后的文件夹 `~/once-upon-an-escape` 中。
- 如果你的网段不是 `192.168.126.0/24`，`k8s/escape.yaml` 已改用**你自己的** IP（[方法](../../01-Cluster-Setup/README/README.zh-CN.md#先确认网段)）。
- `kube-cp` 上已安装 **Podman**（`apt-get install -y podman`）。Kubernetes 本身不需要 Podman；我们只用它来构建镜像。

## 可选：配置到工作节点的 SSH 密钥

为了让房间 Pod 能在工作节点上运行，脚本会以 root 身份用 `scp` 和 `ssh` 把镜像复制到每个工作节点。没有密钥的话，每个工作节点都会询问两次密码。一次性配置好密钥就能避免：

```bash
ssh-keygen -t ed25519 -N '' -f ~/.ssh/id_ed25519      # 已有密钥就跳过
ssh-copy-id root@192.168.126.11
ssh-copy-id root@192.168.126.12
```

不想动工作节点？在下面使用 `DISTRIBUTE=0` —— 这样所有房间 Pod 都会在 `kube-cp` 上运行。

## 运行部署脚本

```bash
cd ~/once-upon-an-escape
sed -i 's/\r$//' scripts/*.sh           # 只有文件经过 Windows 处理时才需要
bash scripts/build-and-deploy.sh         # 房间分布在所有节点
# 或者
DISTRIBUTE=0 bash scripts/build-and-deploy.sh   # 房间只在 kube-cp 上，不用 SSH 到工作节点
```

第一次构建要花几分钟，因为要下载 Python、kubectl 和 3D 资源。之后的构建会复用缓存。

<img src="../images/build-image.png" width="760" alt="podman build 和导入 containerd">

*（截图来自早期没有资源下载步骤的构建；你看到的 `STEP` 行会多几行。）*

## 每一步做了什么

| 步骤 | 命令（简化） | 原因 |
|---|---|---|
| **1/6** 构建 | `podman build -t localhost/escape:0.1.0 .` | 用 [`Dockerfile`](../../../../Dockerfile) 制作镜像 |
| **2/6** 导入 | `podman save` → `ctr -n k8s.io images import` → `kubectl label node kube-cp escape.io/image=ready` | Kubernetes 用的是 containerd，不是 Podman。把镜像移入 containerd 的 `k8s.io` 命名空间，并把本节点标记为“已有镜像” |
| **3/6** 分发 | 把 `.tar` `scp` 到每个工作节点 → `ctr images import` → 给工作节点打标签 | 房间 Pod 只能在有镜像的地方启动（`imagePullPolicy: Never`）。失败的工作节点会被**移除**标签，这样永远不会有房间被调度到那里 |
| **4/6** 删除旧版 | `kubectl delete namespace orbit-system --ignore-not-found` | 清理项目旧名称留下的东西；不存在也无妨 |
| **5/6** 部署 | `kubectl apply -f k8s/escape.yaml`，重启大厅，删除旧的房间 Pod | 创建 / 更新 namespace、RBAC、Deployment 和 Service；用新镜像重新开始 |
| **6/6** 等待 | `kubectl rollout status deployment/escape-lobby` | 等到大厅的 readiness 探针通过，然后打印 Pod、Service 和 URL |

最后你会看到大厅处于 `Running`，Service 的 `EXTERNAL-IP 192.168.126.100`：

<img src="../images/deploy-done.png" width="760" alt="部署完成：大厅 Running，LoadBalancer IP">

## 打开游戏

在你的 Windows PC 上打开 **http://192.168.126.100/**（或你的 MetalLB 地址）。用昵称登录，预约一个主题。

一边玩，一边查看大厅日志和房间 Pod：

```bash
kubectl -n escape-system logs deploy/escape-lobby -f       # 大厅
kubectl -n escape-rooms get pods -o wide -w                # 房间 Pod 出现又消失
```

<img src="../images/lobby-log.png" width="620" alt="大厅日志和观察房间 Pod">

大厅本身也有一个**运营看板**：*大厅 → 运营看板* 列出所有正在运行的房间、所在节点及其 Pod IP。

## 检查一切是否正常

```bash
kubectl get nodes -L escape.io/image                       # 哪些节点有镜像
kubectl -n escape-system get deploy,pods,svc -o wide
kubectl -n escape-rooms get pods -o wide
curl -s http://192.168.126.100/api/health                  # {"ok": true, "version": "0.1.0"}
kubectl auth can-i create pods -n escape-rooms --as=system:serviceaccount:escape-system:escape-game   # yes
```

| 你看到 | 含义 |
|---|---|
| Service `EXTERNAL-IP <pending>` | MetalLB 没有空闲地址 —— 检查地址池，并确认测试应用已删除 |
| 大厅 `ErrImageNeverPull` | `kube-cp` 的 containerd 里没有镜像 —— 再运行一次脚本，检查第 2 步 |
| 大厅 `CrashLoopBackOff`，并出现 `ValueError … ESCAPE_` | 用了没有 `enableServiceLinks: false` 的旧清单 —— [08 · 故障排查](../../../08-Troubleshooting/README/README.zh-CN.md) |
| 房间 Pod `Pending` | 没有节点带 `escape.io/image=ready`，或节点已满 —— `kubectl -n escape-rooms describe pod <name>` |

## 修改代码后更新

修改 `~/once-upon-an-escape` 中的文件，然后再运行同一个脚本。镜像标签仍是 `0.1.0`，所以脚本会重启大厅并删除旧的房间 Pod，确保使用新镜像。

存档会保留，因为它们位于 `kube-cp` 的 `/var/lib/escape` 中。

## 卸载

```bash
kubectl delete -f k8s/escape.yaml                # namespace、RBAC、Deployment、Service（以及所有房间 Pod）
rm -rf /var/lib/escape                           # 玩家档案 —— 只有想删掉时才执行
ctr -n k8s.io images rm localhost/escape:0.1.0   # 在每个有该镜像的节点上执行
kubectl label node --all escape.io/image-
```

---

下一篇：[06-3 · 房间与扩展 →](../../03-Rooms-and-Scaling/README/README.zh-CN.md)
