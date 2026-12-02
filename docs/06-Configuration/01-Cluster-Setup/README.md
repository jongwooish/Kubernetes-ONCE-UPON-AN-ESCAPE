# 06-1 · Cluster Setup

**English** | [한국어](README/README.ko.md) | [日本語](README/README.ja.md) | [简体中文](README/README.zh-CN.md) | [Español](README/README.es.md) | [Français](README/README.fr.md)

[← 06 · Configuration](../README.md) · Next: [06-2 · Deploy the Game →](../02-Deploy-Game/README.md)

Build a three-node Kubernetes cluster on VMware Workstation, step by step. Scripts are in [`cluster/`](../../../cluster/).
New to the words on this page? Keep [04 · Concepts](../../04-Concepts/README.md) open.

```mermaid
flowchart LR
  P0[Check subnet] --> P1[1 · Node prep<br>all nodes] --> P2[2 · containerd<br>all nodes] --> P3[3 · kubeadm<br>init + join] --> P4[4 · Calico<br>kube-cp] --> P5[5 · MetalLB<br>kube-cp] --> P6[6 · Test app<br>kube-cp]
```

## Contents

- [Check your subnet first](#check-your-subnet-first)
- [The three virtual machines](#the-three-virtual-machines)
- [Copy the files to the VMs](#copy-the-files-to-the-vms)
- [Part 1 · Prepare every node](#part-1--prepare-every-node)
- [Part 2 · containerd](#part-2--containerd)
- [Part 3 · Kubernetes and kubeadm](#part-3--kubernetes-and-kubeadm)
- [Part 4 · Calico](#part-4--calico)
- [Part 5 · MetalLB](#part-5--metallb)
- [Part 6 · Test the cluster](#part-6--test-the-cluster)
- [Start over](#start-over)

> [!NOTE]
> The screenshots come from the author's first run. Some show older names (`orbit-…`, folder `KUBE-ESCAPE-v0.1.0`) and `♦` where the VM console could not draw Korean text. The scripts now print English, and the names are `escape-…`.

## Check your subnet first

VMware's NAT network (**VMnet8**) uses a different subnet on every PC. The author's is `192.168.126.0/24` — **yours is probably different**.

1. VMware Workstation → **Edit → Virtual Network Editor**.
2. Find **VMnet8 (NAT)** and read the **Subnet Address**.

<img src="images/vmnet8-subnet.png" width="560" alt="VMnet8 subnet in the Virtual Network Editor">

3. Click **NAT Settings…** and read the **Gateway IP** (usually `x.x.x.2`).

If your subnet is, for example, `192.168.80.0`, replace `192.168.126.` with `192.168.80.` in:

```bash
cd once-upon-an-escape
grep -rl '192\.168\.126\.' cluster k8s          # list the files to change
sed -i 's/192\.168\.126\./192.168.80./g' $(grep -rl '192\.168\.126\.' cluster k8s)
```

Pick addresses that are **outside** VMware's DHCP range (by default `.128–.254`) so they never collide: `.10–.12` for the nodes and `.100–.120` for MetalLB work on every default VMnet8.

## The three virtual machines

| VM | Role | IP (author) | vCPU | RAM | Disk |
|---|---|---|---|---|---|
| `kube-cp` | control plane + lobby + image build | `192.168.126.10` | 2+ | 4 GB+ | 30 GB |
| `kube-w1` | worker (room Pods) | `192.168.126.11` | 2 | 2–4 GB | 20 GB |
| `kube-w2` | worker (room Pods) | `192.168.126.12` | 2 | 2–4 GB | 20 GB |

- **OS:** Debian 13 (trixie), amd64. *Standard system utilities* + *SSH server*; no desktop needed.
- **Network adapter:** NAT (VMnet8).
- **Hostname:** exactly `kube-cp`, `kube-w1`, `kube-w2`.
- kubeadm needs **at least 2 CPUs and 2 GB RAM** on every node; the control plane also builds the image, so give it more.

**Log in with SSH from Windows**, not the VMware console — copy-paste works and text displays correctly:

```powershell
ssh root@192.168.126.10
```

<img src="images/ssh-kube-cp.png" width="720" alt="SSH into kube-cp from PowerShell">

> [!WARNING]
> Logging in as `root` with a password is convenient for a lab, but do not do this on a machine reachable from the internet.
> Debian only allows it if you set `PermitRootLogin yes` in `/etc/ssh/sshd_config`. The alternative is a normal user with `sudo -i`.

## Copy the files to the VMs

On Windows (PowerShell), in the folder where you downloaded the release:

```powershell
scp .\ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip root@192.168.126.10:/root/
```

On `kube-cp`:

```bash
apt-get install -y unzip
cd /root && unzip ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip && cd once-upon-an-escape
sed -i 's/\r$//' cluster/*/*.sh scripts/*.sh      # only needed if the files went through a Windows editor
scp -r cluster root@192.168.126.11:/root/       # copy the cluster scripts to both workers
scp -r cluster root@192.168.126.12:/root/
```

> [!IMPORTANT]
> Unzip **first**, then copy. Do not `rm -rf` the folder you just sent, and do not unzip a zip that is inside another folder of the same name — see [08 · Troubleshooting](../../08-Troubleshooting/README.md).

## Part 1 · Prepare every node

**Where:** all three nodes · **Script:** [`cluster/01-node-prep/prep-node.sh`](../../../cluster/01-node-prep/prep-node.sh)

```bash
cd ~/once-upon-an-escape/cluster/01-node-prep     # on workers: cd ~/cluster/01-node-prep
bash prep-node.sh
```

What it does and why:

| Step | Why |
|---|---|
| Comment out `deb cdrom:` in apt sources, add `deb.debian.org` if there is no mirror | A VM installed from the ISO still points apt at the DVD, so `apt update` fails |
| Install `curl ca-certificates conntrack socat ipset ethtool iptables` | tools kubeadm and kube-proxy need |
| `swapoff -a` and comment swap out of `/etc/fstab` | the kubelet refuses to run with swap on by default |
| Load `overlay`, `br_netfilter` (`/etc/modules-load.d/k8s.conf`) | container file systems and bridged Pod traffic |
| `net.bridge.bridge-nf-call-iptables=1`, `net.ipv4.ip_forward=1` (`/etc/sysctl.d/99-k8s.conf`) | Pod traffic must pass iptables and be routed between nodes |
| Add the three nodes to `/etc/hosts` | nodes find each other by name (`kube-cp:6443`) |

**Static IP** — the script prints the commands. On each node use its own file:

```bash
cp interfaces.kube-cp /etc/network/interfaces      # kube-w1: interfaces.kube-w1, kube-w2: interfaces.kube-w2
echo 'nameserver 192.168.126.2' > /etc/resolv.conf
systemctl restart networking
```

Check the interface name first with `ip -br a` (the files assume `ens33`).

**Check:**

```bash
free -h | grep -i swap            # Swap: 0B
sysctl net.ipv4.ip_forward        # = 1
ping -c 2 kube-w1 && ping -c 2 kube-w2
```

## Part 2 · containerd

**Where:** all three nodes · **Script:** [`cluster/02-containerd/setup-containerd.sh`](../../../cluster/02-containerd/setup-containerd.sh)

```bash
cd ../02-containerd && bash setup-containerd.sh
```

| Setting | Why |
|---|---|
| `SystemdCgroup = true` | the kubelet uses the **systemd** cgroup driver; containerd must use the same one, or Pods restart in a loop |
| CNI `bin_dir = "/opt/cni/bin"` | Debian's containerd looks in `/usr/lib/cni`, but Calico installs its plugins in `/opt/cni/bin`. Without this every Pod stays `ContainerCreating` |

**Check:**

```bash
systemctl is-active containerd                    # active
grep -E 'SystemdCgroup|bin_dir' /etc/containerd/config.toml
```

## Part 3 · Kubernetes and kubeadm

**Script:** [`cluster/03-kubernetes/install-kubernetes.sh`](../../../cluster/03-kubernetes/install-kubernetes.sh) · **Config:** [`kubeadm-config.yaml`](../../../cluster/03-kubernetes/kubeadm-config.yaml)

### 3-1 · All three nodes

```bash
cd ../03-kubernetes && bash install-kubernetes.sh          # Kubernetes 1.34 (K8S_MINOR=1.33 for another version)
```

<img src="images/install-kubernetes.png" width="760" alt="install-kubernetes.sh output">

It adds the official `pkgs.k8s.io` repository, installs kubeadm/kubelet/kubectl and **holds** them (so `apt upgrade` does not change the cluster version by accident), sets containerd's pause image to the one kubeadm expects, pre-pulls the control-plane images and writes `/root/kubeadm-config.yaml`.

### 3-2 · kube-cp only

```bash
kubeadm init --config /root/kubeadm-config.yaml
mkdir -p ~/.kube && cp /etc/kubernetes/admin.conf ~/.kube/config
```

The config sets: API address `192.168.126.10:6443`, `controlPlaneEndpoint: kube-cp:6443`, **Pod CIDR `10.244.0.0/16`**, Service CIDR `10.96.0.0/12`, `cgroupDriver: systemd`.

At the end, `kubeadm init` prints a `kubeadm join …` command. **Copy it.** Lost it? `kubeadm token create --print-join-command`.

### 3-3 · kube-w1 and kube-w2

```bash
kubeadm join kube-cp:6443 --token <token> --discovery-token-ca-cert-hash sha256:<hash>
```

### Check (kube-cp)

```bash
kubectl get nodes
```

<img src="images/nodes-notready.png" width="620" alt="Three nodes NotReady before the CNI">

All three nodes **`NotReady` is correct here** — there is no Pod network yet.

> [!TIP]
> Run `kubectl` only on `kube-cp`. On a worker it tries `localhost:8080` and fails, because only `kube-cp` has `~/.kube/config`.

## Part 4 · Calico

**Where:** kube-cp · **Script:** [`cluster/04-calico/prepare-calico.sh`](../../../cluster/04-calico/prepare-calico.sh)

```bash
cd ../04-calico && bash prepare-calico.sh
kubectl apply -f /root/calico-escape.yaml
kubectl get pods -n kube-system -w        # wait until 3 × calico-node are Running, then Ctrl+C
kubectl get nodes
```

<img src="images/nodes-ready.png" width="620" alt="Three nodes Ready after Calico">

Why a modified copy? Calico's default Pod range `192.168.0.0/16` **contains** the VM subnet `192.168.126.0/24`. The script switches it to `10.244.0.0/16`, the same `podSubnet` as kubeadm ([04 · Concepts › Networking](../../04-Concepts/README.md#12-networking-pod-ips-cni-services-loadbalancer)).

| If you see | Do |
|---|---|
| `ImagePullBackOff` + `toomanyrequests` | Docker Hub's anonymous limit. Wait a few minutes, then `kubectl -n kube-system delete pod -l k8s-app=calico-node` |
| Pods stuck in `ContainerCreating`, `failed to find plugin "calico"` | Part 2 `bin_dir` missing on that node — [08 · Troubleshooting](../../08-Troubleshooting/README.md) |

## Part 5 · MetalLB

**Where:** kube-cp · **File:** [`cluster/05-metallb/metallb-pool.yaml`](../../../cluster/05-metallb/metallb-pool.yaml)

```bash
cd ../05-metallb
kubectl apply -f https://raw.githubusercontent.com/metallb/metallb/v0.14.8/config/manifests/metallb-native.yaml
kubectl wait -n metallb-system --for=condition=Ready pod --all --timeout=180s
kubectl apply -f metallb-pool.yaml
kubectl get pods -n metallb-system -o wide
kubectl get ipaddresspool -n metallb-system
```

<img src="images/metallb-ready.png" width="760" alt="MetalLB controller and speakers Running, address pool">

Expect **1 controller** and **3 speakers** (one per node) `Running`, and a pool `192.168.126.100-192.168.126.120`.
If `apply -f metallb-pool.yaml` fails with a **webhook** error, MetalLB is not ready yet — wait 30 seconds and run it again.

## Part 6 · Test the cluster

**Where:** kube-cp · **File:** [`cluster/06-test/escape-beacon.yaml`](../../../cluster/06-test/escape-beacon.yaml)

```bash
cd ../06-test
kubectl apply -f escape-beacon.yaml
kubectl get pods -o wide                 # 2 × Running, ideally on kube-w1 and kube-w2
kubectl get svc escape-beacon            # EXTERNAL-IP 192.168.126.100
curl http://192.168.126.100
```

<img src="images/beacon-test.png" width="760" alt="nginx answering on the LoadBalancer IP">

`Welcome to nginx!` from `curl` — and the same page in your **Windows browser** at `http://192.168.126.100` — proves three things at once: Pods run on workers, the Pod network works, and MetalLB gives out a reachable IP. 🎉

Clean up, because the game will use the same IP:

```bash
kubectl delete -f escape-beacon.yaml
```

## Start over

On every node:

```bash
kubeadm reset -f
rm -rf /etc/cni/net.d ~/.kube
systemctl restart containerd kubelet
```

Then repeat from [Part 3-2](#3-2--kube-cp-only).

---

Next: [06-2 · Deploy the Game →](../02-Deploy-Game/README.md)
