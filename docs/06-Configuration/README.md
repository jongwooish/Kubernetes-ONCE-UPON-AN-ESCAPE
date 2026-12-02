# 06 · Configuration

**English** | [한국어](README/README.ko.md) | [日本語](README/README.ja.md) | [简体中文](README/README.zh-CN.md) | [Español](README/README.es.md) | [Français](README/README.fr.md)

[← Documentation](../README.md) · Previous: [05 · Architecture](../05-Architecture/README.md) · Next: [07 · Sessions →](../07-Sessions/README.md)

Step-by-step guides for running the game yourself. Pick a path:

```mermaid
flowchart LR
  A{How do you want to run it?} -- "Kubernetes cluster<br>(learning K8s)" --> C1[01 Cluster Setup] --> C2[02 Deploy the Game] --> C3[03 Rooms and Scaling]
  A -- "Docker / Podman<br>on one machine" --> D[04 Docker and Standalone]
  C3 --> T[05 Custom Themes]
  D --> T
  T --> S[06 Settings Reference]
```

| | Guide | Time | You will |
|---|---|---|---|
| 1 | [01 · Cluster Setup](01-Cluster-Setup/README.md) | 60–90 min | build a 3-node kubeadm cluster on VMware Workstation: Debian 13, containerd, Kubernetes 1.34, Calico, MetalLB |
| 2 | [02 · Deploy the Game](02-Deploy-Game/README.md) | 10–20 min | build the image, copy it to every node, deploy the lobby, open `http://192.168.126.100/` |
| 3 | [03 · Rooms and Scaling](03-Rooms-and-Scaling/README.md) | 15 min | watch room Pods appear on workers, change limits, test co-op, clean up |
| 4 | [04 · Docker and Standalone](04-Docker-Standalone/README.md) | 5 min | run the same image with Docker / Podman or plain Python, no Kubernetes |
| 5 | [05 · Custom Themes](05-Custom-Themes/README.md) | 30 min+ | write your own theme JSON and load it with a ConfigMap |
| 6 | [06 · Settings Reference](06-Settings-Reference/README.md) | — | every environment variable, port, path and host-dependent value |

## What you need

| | Kubernetes path | Docker path |
|---|---|---|
| Host PC | Windows 10/11 with **VMware Workstation** (Pro is free for personal use), 16 GB RAM recommended | any OS with Docker or Podman |
| VMs | 3 × Debian 13 (see [01](01-Cluster-Setup/README.md#the-three-virtual-machines)) | — |
| Internet | yes (packages, container images, 3D assets) | yes |
| Release file | [`ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip) | the same zip, or [`…-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) |

## What is inside the Kubernetes zip

```text
once-upon-an-escape/
├── cluster/        01-node-prep … 06-test — cluster build scripts
├── k8s/            escape.yaml — namespaces, RBAC, lobby Deployment, LoadBalancer Service
├── scripts/        build-and-deploy.sh, fetch_assets.py
├── examples/       custom-theme/lantern.json — a small custom theme
├── server/ web/ data/
├── Dockerfile  .dockerignore
└── README.md
```

## Host-dependent values — change these first

| Value | Author's lab | Where |
|---|---|---|
| VM subnet (VMnet8) | `192.168.126.0/24`, gateway `.2` | `cluster/01-node-prep/hosts.add`, `interfaces.*` |
| Node IPs | `.10` kube-cp, `.11` kube-w1, `.12` kube-w2 | same files + `cluster/03-kubernetes/kubeadm-config.yaml` |
| MetalLB pool | `192.168.126.100-120` | `cluster/05-metallb/metallb-pool.yaml` |
| Game IP | `192.168.126.100` | `k8s/escape.yaml` (`metallb.universe.tf/loadBalancerIPs`) |
| Network interface | `ens33` | `cluster/01-node-prep/interfaces.*` |
| Lobby node | `kube-cp` | `k8s/escape.yaml` (`nodeSelector`) |

[How to find your subnet →](01-Cluster-Setup/README.md#check-your-subnet-first)

---

Next: [01 · Cluster Setup →](01-Cluster-Setup/README.md)
