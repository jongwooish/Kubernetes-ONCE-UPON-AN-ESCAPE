# 06-1 · 集群搭建

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | **简体中文** | [Español](README.es.md) | [Français](README.fr.md)

[← 06 · 配置](../../README/README.zh-CN.md) · 下一篇：[06-2 · 部署游戏 →](../../02-Deploy-Game/README/README.zh-CN.md)

在 VMware Workstation 上一步步搭建一个三节点的 Kubernetes 集群。脚本在 [`cluster/`](../../../../cluster/) 里。
对本页的术语还不熟？把 [04 · 概念](../../../04-Concepts/README/README.zh-CN.md) 放在旁边打开。

```mermaid
flowchart LR
  P0[确认网段] --> P1[1 · 节点准备<br>所有节点] --> P2[2 · containerd<br>所有节点] --> P3[3 · kubeadm<br>init + join] --> P4[4 · Calico<br>kube-cp] --> P5[5 · MetalLB<br>kube-cp] --> P6[6 · 测试应用<br>kube-cp]
```

## 目录

- [先确认网段](#先确认网段)
- [三台虚拟机](#三台虚拟机)
- [把文件复制到 VM](#把文件复制到-vm)
- [Part 1 · 准备每个节点](#part-1--准备每个节点)
- [Part 2 · containerd](#part-2--containerd)
- [Part 3 · Kubernetes 与 kubeadm](#part-3--kubernetes-与-kubeadm)
- [Part 4 · Calico](#part-4--calico)
- [Part 5 · MetalLB](#part-5--metallb)
- [Part 6 · 测试集群](#part-6--测试集群)
- [从头再来](#从头再来)

> [!NOTE]
> 截图来自作者第一次运行时。有些截图里还是旧名称（`orbit-…`、文件夹 `KUBE-ESCAPE-v0.1.0`），还有些地方因为 VM 控制台无法显示韩文而出现 `♦`。现在脚本输出的是英文，名称也都是 `escape-…`。

## 先确认网段

VMware 的 NAT 网络（**VMnet8**）在每台 PC 上使用的网段都不一样。作者的是 `192.168.126.0/24` —— **你的很可能不同**。

1. VMware Workstation → **Edit → Virtual Network Editor**。
2. 找到 **VMnet8 (NAT)**，查看 **Subnet Address**。

<img src="../images/vmnet8-subnet.png" width="560" alt="Virtual Network Editor 中的 VMnet8 网段">

3. 点击 **NAT Settings…**，查看 **Gateway IP**（通常是 `x.x.x.2`）。

假如你的网段是 `192.168.80.0`，就在以下文件中把 `192.168.126.` 替换为 `192.168.80.`：

```bash
cd once-upon-an-escape
grep -rl '192\.168\.126\.' cluster k8s          # 列出需要修改的文件
sed -i 's/192\.168\.126\./192.168.80./g' $(grep -rl '192\.168\.126\.' cluster k8s)
```

选择 VMware DHCP 范围（默认 `.128–.254`）**之外**的地址，这样永远不会冲突：节点用 `.10–.12`、MetalLB 用 `.100–.120`，在任何默认的 VMnet8 上都可行。

## 三台虚拟机

| VM | 角色 | IP（作者） | vCPU | 内存 | 磁盘 |
|---|---|---|---|---|---|
| `kube-cp` | 控制平面 + 大厅 + 镜像构建 | `192.168.126.10` | 2+ | 4 GB+ | 30 GB |
| `kube-w1` | 工作节点（房间 Pod） | `192.168.126.11` | 2 | 2–4 GB | 20 GB |
| `kube-w2` | 工作节点（房间 Pod） | `192.168.126.12` | 2 | 2–4 GB | 20 GB |

- **操作系统：** Debian 13（trixie），amd64。*Standard system utilities* + *SSH server*；不需要桌面。
- **网络适配器：** NAT（VMnet8）。
- **主机名：** 必须正好是 `kube-cp`、`kube-w1`、`kube-w2`。
- kubeadm 要求每个节点**至少 2 个 CPU 和 2 GB 内存**；控制平面还要构建镜像，所以多给它一些。

**从 Windows 用 SSH 登录**，而不是用 VMware 控制台 —— 这样可以复制粘贴，文字也能正确显示：

```powershell
ssh root@192.168.126.10
```

<img src="../images/ssh-kube-cp.png" width="720" alt="从 PowerShell SSH 登录 kube-cp">

> [!WARNING]
> 在实验环境里用密码以 `root` 登录很方便，但不要在能从互联网访问的机器上这样做。
> Debian 只有在 `/etc/ssh/sshd_config` 中设置了 `PermitRootLogin yes` 时才允许这样登录。另一种做法是用普通用户再 `sudo -i`。

## 把文件复制到 VM

在 Windows（PowerShell）中，进入下载发布文件的文件夹：

```powershell
scp .\ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip root@192.168.126.10:/root/
```

在 `kube-cp` 上：

```bash
apt-get install -y unzip
cd /root && unzip ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip && cd once-upon-an-escape
sed -i 's/\r$//' cluster/*/*.sh scripts/*.sh      # 只有文件经过 Windows 编辑器处理时才需要
scp -r cluster root@192.168.126.11:/root/       # 把集群脚本复制到两个工作节点
scp -r cluster root@192.168.126.12:/root/
```

> [!IMPORTANT]
> **先解压**，再复制。不要 `rm -rf` 刚刚发送的文件夹，也不要去解压位于同名文件夹里的 zip —— 见 [08 · 故障排查](../../../08-Troubleshooting/README/README.zh-CN.md)。

## Part 1 · 准备每个节点

**在哪里：** 全部三个节点 · **脚本：** [`cluster/01-node-prep/prep-node.sh`](../../../../cluster/01-node-prep/prep-node.sh)

```bash
cd ~/once-upon-an-escape/cluster/01-node-prep     # 在工作节点上：cd ~/cluster/01-node-prep
bash prep-node.sh
```

它做了什么、为什么：

| 步骤 | 原因 |
|---|---|
| 注释掉 apt 源中的 `deb cdrom:`，没有镜像源时添加 `deb.debian.org` | 用 ISO 安装的 VM 仍让 apt 指向 DVD，导致 `apt update` 失败 |
| 安装 `curl ca-certificates conntrack socat ipset ethtool iptables` | kubeadm 和 kube-proxy 需要的工具 |
| `swapoff -a`，并在 `/etc/fstab` 中注释掉 swap | 默认情况下，开启 swap 时 kubelet 拒绝运行 |
| 加载 `overlay`、`br_netfilter`（`/etc/modules-load.d/k8s.conf`） | 容器文件系统以及经过网桥的 Pod 流量 |
| `net.bridge.bridge-nf-call-iptables=1`、`net.ipv4.ip_forward=1`（`/etc/sysctl.d/99-k8s.conf`） | Pod 流量必须经过 iptables，并能在节点之间路由 |
| 把三个节点加入 `/etc/hosts` | 节点之间按名称互相找到（`kube-cp:6443`） |

**静态 IP** —— 脚本会打印出命令。每个节点使用它自己的文件：

```bash
cp interfaces.kube-cp /etc/network/interfaces      # kube-w1：interfaces.kube-w1，kube-w2：interfaces.kube-w2
echo 'nameserver 192.168.126.2' > /etc/resolv.conf
systemctl restart networking
```

先用 `ip -br a` 确认网卡名称（这些文件假定是 `ens33`）。

**检查：**

```bash
free -h | grep -i swap            # Swap: 0B
sysctl net.ipv4.ip_forward        # = 1
ping -c 2 kube-w1 && ping -c 2 kube-w2
```

## Part 2 · containerd

**在哪里：** 全部三个节点 · **脚本：** [`cluster/02-containerd/setup-containerd.sh`](../../../../cluster/02-containerd/setup-containerd.sh)

```bash
cd ../02-containerd && bash setup-containerd.sh
```

| 设置 | 原因 |
|---|---|
| `SystemdCgroup = true` | kubelet 使用 **systemd** cgroup 驱动；containerd 必须使用同一个，否则 Pod 会循环重启 |
| CNI `bin_dir = "/opt/cni/bin"` | Debian 的 containerd 会去 `/usr/lib/cni` 找，但 Calico 把插件装在 `/opt/cni/bin`。不设置的话，所有 Pod 都会停在 `ContainerCreating` |

**检查：**

```bash
systemctl is-active containerd                    # active
grep -E 'SystemdCgroup|bin_dir' /etc/containerd/config.toml
```

## Part 3 · Kubernetes 与 kubeadm

**脚本：** [`cluster/03-kubernetes/install-kubernetes.sh`](../../../../cluster/03-kubernetes/install-kubernetes.sh) · **配置：** [`kubeadm-config.yaml`](../../../../cluster/03-kubernetes/kubeadm-config.yaml)

### 3-1 · 全部三个节点

```bash
cd ../03-kubernetes && bash install-kubernetes.sh          # Kubernetes 1.34（其他版本用 K8S_MINOR=1.33）
```

<img src="../images/install-kubernetes.png" width="760" alt="install-kubernetes.sh 的输出">

它会添加官方的 `pkgs.k8s.io` 软件源，安装 kubeadm/kubelet/kubectl 并 **hold（锁定）**它们（这样 `apt upgrade` 不会意外改变集群版本），把 containerd 的 pause 镜像设为 kubeadm 期望的版本，预先拉取控制平面镜像，并写出 `/root/kubeadm-config.yaml`。

### 3-2 · 仅 kube-cp

```bash
kubeadm init --config /root/kubeadm-config.yaml
mkdir -p ~/.kube && cp /etc/kubernetes/admin.conf ~/.kube/config
```

该配置设置了：API 地址 `192.168.126.10:6443`、`controlPlaneEndpoint: kube-cp:6443`、**Pod CIDR `10.244.0.0/16`**、Service CIDR `10.96.0.0/12`、`cgroupDriver: systemd`。

最后，`kubeadm init` 会打印一条 `kubeadm join …` 命令。**把它复制下来。** 弄丢了？运行 `kubeadm token create --print-join-command`。

### 3-3 · kube-w1 和 kube-w2

```bash
kubeadm join kube-cp:6443 --token <token> --discovery-token-ca-cert-hash sha256:<hash>
```

### 检查（kube-cp）

```bash
kubectl get nodes
```

<img src="../images/nodes-notready.png" width="620" alt="安装 CNI 之前三个节点都是 NotReady">

此时三个节点都是 **`NotReady`，这是正常的** —— 还没有 Pod 网络。

> [!TIP]
> 只在 `kube-cp` 上运行 `kubectl`。在工作节点上它会去连 `localhost:8080` 而失败，因为只有 `kube-cp` 有 `~/.kube/config`。

## Part 4 · Calico

**在哪里：** kube-cp · **脚本：** [`cluster/04-calico/prepare-calico.sh`](../../../../cluster/04-calico/prepare-calico.sh)

```bash
cd ../04-calico && bash prepare-calico.sh
kubectl apply -f /root/calico-escape.yaml
kubectl get pods -n kube-system -w        # 等到 3 个 calico-node 都 Running，再按 Ctrl+C
kubectl get nodes
```

<img src="../images/nodes-ready.png" width="620" alt="安装 Calico 后三个节点都是 Ready">

为什么要用修改过的副本？Calico 默认的 Pod 地址段 `192.168.0.0/16` **包含**了 VM 网段 `192.168.126.0/24`。脚本把它改为 `10.244.0.0/16`，与 kubeadm 的 `podSubnet` 相同（[04 · 概念 › 网络](../../../04-Concepts/README/README.zh-CN.md#12-网络pod-ipcniserviceloadbalancer)）。

| 如果你看到 | 这样做 |
|---|---|
| `ImagePullBackOff` + `toomanyrequests` | Docker Hub 的匿名拉取限制。等几分钟，然后 `kubectl -n kube-system delete pod -l k8s-app=calico-node` |
| Pod 卡在 `ContainerCreating`，`failed to find plugin "calico"` | 该节点缺少 Part 2 的 `bin_dir` —— [08 · 故障排查](../../../08-Troubleshooting/README/README.zh-CN.md) |

## Part 5 · MetalLB

**在哪里：** kube-cp · **文件：** [`cluster/05-metallb/metallb-pool.yaml`](../../../../cluster/05-metallb/metallb-pool.yaml)

```bash
cd ../05-metallb
kubectl apply -f https://raw.githubusercontent.com/metallb/metallb/v0.14.8/config/manifests/metallb-native.yaml
kubectl wait -n metallb-system --for=condition=Ready pod --all --timeout=180s
kubectl apply -f metallb-pool.yaml
kubectl get pods -n metallb-system -o wide
kubectl get ipaddresspool -n metallb-system
```

<img src="../images/metallb-ready.png" width="760" alt="MetalLB controller 和 speaker 都是 Running，以及地址池">

应该看到 **1 个 controller** 和 **3 个 speaker**（每个节点一个）处于 `Running`，以及地址池 `192.168.126.100-192.168.126.120`。
如果 `apply -f metallb-pool.yaml` 报 **webhook** 错误，说明 MetalLB 还没就绪 —— 等 30 秒再运行一次。

## Part 6 · 测试集群

**在哪里：** kube-cp · **文件：** [`cluster/06-test/escape-beacon.yaml`](../../../../cluster/06-test/escape-beacon.yaml)

```bash
cd ../06-test
kubectl apply -f escape-beacon.yaml
kubectl get pods -o wide                 # 2 个 Running，最好分别在 kube-w1 和 kube-w2 上
kubectl get svc escape-beacon            # EXTERNAL-IP 192.168.126.100
curl http://192.168.126.100
```

<img src="../images/beacon-test.png" width="760" alt="nginx 在 LoadBalancer IP 上作出响应">

`curl` 返回 `Welcome to nginx!` —— 并且在 **Windows 浏览器**中打开 `http://192.168.126.100` 也看到同样的页面 —— 一次证明了三件事：Pod 在工作节点上运行、Pod 网络正常、MetalLB 分配出了可访问的 IP。🎉

清理掉，因为游戏会使用同一个 IP：

```bash
kubectl delete -f escape-beacon.yaml
```

## 从头再来

在每个节点上：

```bash
kubeadm reset -f
rm -rf /etc/cni/net.d ~/.kube
systemctl restart containerd kubelet
```

然后从 [Part 3-2](#3-2--仅-kube-cp) 重新开始。

---

下一篇：[06-2 · 部署游戏 →](../../02-Deploy-Game/README/README.zh-CN.md)
