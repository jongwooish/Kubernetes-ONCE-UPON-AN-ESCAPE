# 06 · 配置

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | **简体中文** | [Español](README.es.md) | [Français](README.fr.md)

[← 文档](../../README/README.zh-CN.md) · 上一篇：[05 · 架构](../../05-Architecture/README/README.zh-CN.md) · 下一篇：[07 · 会话 →](../../07-Sessions/README/README.zh-CN.md)

亲手运行这个游戏的分步指南。选一条路线：

```mermaid
flowchart LR
  A{你想怎么运行？} -- "Kubernetes 集群<br>学习 K8s" --> C1[01 集群搭建] --> C2[02 部署游戏] --> C3[03 房间与扩展]
  A -- "Docker / Podman<br>单台机器" --> D[04 Docker 与独立版]
  C3 --> T[05 自定义主题]
  D --> T
  T --> S[06 设置参考]
```

| | 指南 | 时间 | 你将会 |
|---|---|---|---|
| 1 | [01 · 集群搭建](../01-Cluster-Setup/README/README.zh-CN.md) | 60–90 分钟 | 在 VMware Workstation 上搭建一个 3 节点的 kubeadm 集群：Debian 13、containerd、Kubernetes 1.34、Calico、MetalLB |
| 2 | [02 · 部署游戏](../02-Deploy-Game/README/README.zh-CN.md) | 10–20 分钟 | 构建镜像，复制到每个节点，部署大厅，打开 `http://192.168.126.100/` |
| 3 | [03 · 房间与扩展](../03-Rooms-and-Scaling/README/README.zh-CN.md) | 15 分钟 | 观察房间 Pod 出现在工作节点上，修改上限，测试协作，清理 |
| 4 | [04 · Docker 与独立版](../04-Docker-Standalone/README/README.zh-CN.md) | 5 分钟 | 不用 Kubernetes，用 Docker / Podman 或纯 Python 运行同一个镜像 |
| 5 | [05 · 自定义主题](../05-Custom-Themes/README/README.zh-CN.md) | 30 分钟以上 | 编写你自己的主题 JSON，并用 ConfigMap 加载 |
| 6 | [06 · 设置参考](../06-Settings-Reference/README/README.zh-CN.md) | — | 所有环境变量、端口、路径以及因主机而异的值 |

## 你需要准备什么

| | Kubernetes 路线 | Docker 路线 |
|---|---|---|
| 主机 PC | 装有 **VMware Workstation** 的 Windows 10/11（Pro 版个人使用免费），建议 16 GB 内存 | 任何装有 Docker 或 Podman 的操作系统 |
| VM | 3 台 Debian 13（见 [01](../01-Cluster-Setup/README/README.zh-CN.md#三台虚拟机)） | — |
| 互联网 | 需要（软件包、容器镜像、3D 资源） | 需要 |
| 发布文件 | [`ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip) | 同一个 zip，或 [`…-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) |

## Kubernetes zip 里有什么

```text
once-upon-an-escape/
├── cluster/        01-node-prep … 06-test — 集群搭建脚本
├── k8s/            escape.yaml — namespace、RBAC、大厅 Deployment、LoadBalancer Service
├── scripts/        build-and-deploy.sh, fetch_assets.py
├── examples/       custom-theme/lantern.json — 一个小型自定义主题
├── server/ web/ data/
├── Dockerfile  .dockerignore
└── README.md
```

## 因主机而异的值 —— 先改这些

| 值 | 作者的实验环境 | 位置 |
|---|---|---|
| VM 网段（VMnet8） | `192.168.126.0/24`，网关 `.2` | `cluster/01-node-prep/hosts.add`、`interfaces.*` |
| 节点 IP | `.10` kube-cp、`.11` kube-w1、`.12` kube-w2 | 同上文件 + `cluster/03-kubernetes/kubeadm-config.yaml` |
| MetalLB 地址池 | `192.168.126.100-120` | `cluster/05-metallb/metallb-pool.yaml` |
| 游戏 IP | `192.168.126.100` | `k8s/escape.yaml`（`metallb.universe.tf/loadBalancerIPs`） |
| 网卡 | `ens33` | `cluster/01-node-prep/interfaces.*` |
| 大厅所在节点 | `kube-cp` | `k8s/escape.yaml`（`nodeSelector`） |

[如何查到你的网段 →](../01-Cluster-Setup/README/README.zh-CN.md#先确认网段)

---

下一篇：[01 · 集群搭建 →](../01-Cluster-Setup/README/README.zh-CN.md)
