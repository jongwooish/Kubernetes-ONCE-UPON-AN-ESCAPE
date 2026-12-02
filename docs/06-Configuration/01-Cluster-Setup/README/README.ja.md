# 06-1 · クラスタ構築

[English](../README.md) | [한국어](README.ko.md) | **日本語** | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← 06 · 構成](../../README/README.ja.md) · 次へ：[06-2 · ゲームのデプロイ →](../../02-Deploy-Game/README/README.ja.md)

VMware Workstation 上に3ノードの Kubernetes クラスタを、一歩ずつ構築します。スクリプトは [`cluster/`](../../../../cluster/) にあります。
このページの言葉が初めてなら、[04 · 概念](../../../04-Concepts/README/README.ja.md) を開いておきましょう。

```mermaid
flowchart LR
  P0[サブネット確認] --> P1[1 · ノード準備<br>全ノード] --> P2[2 · containerd<br>全ノード] --> P3[3 · kubeadm<br>init + join] --> P4[4 · Calico<br>kube-cp] --> P5[5 · MetalLB<br>kube-cp] --> P6[6 · テストアプリ<br>kube-cp]
```

## 目次

- [まずサブネットを確認する](#まずサブネットを確認する)
- [3台の仮想マシン](#3台の仮想マシン)
- [VM にファイルをコピーする](#vm-にファイルをコピーする)
- [Part 1 · すべてのノードを準備する](#part-1--すべてのノードを準備する)
- [Part 2 · containerd](#part-2--containerd)
- [Part 3 · Kubernetes と kubeadm](#part-3--kubernetes-と-kubeadm)
- [Part 4 · Calico](#part-4--calico)
- [Part 5 · MetalLB](#part-5--metallb)
- [Part 6 · クラスタをテストする](#part-6--クラスタをテストする)
- [最初からやり直す](#最初からやり直す)

> [!NOTE]
> スクリーンショットは作者が最初に試したときのものです。古い名前（`orbit-…`、フォルダー `KUBE-ESCAPE-v0.1.0`）や、VM コンソールが韓国語を表示できずに出た `♦` が写っているものがあります。現在のスクリプトは英語で出力し、名前は `escape-…` です。

## まずサブネットを確認する

VMware の NAT ネットワーク（**VMnet8**）は、PC ごとに違うサブネットを使います。作者のものは `192.168.126.0/24` ですが、**あなたのものはおそらく違います**。

1. VMware Workstation → **Edit → Virtual Network Editor**。
2. **VMnet8 (NAT)** を見つけ、**Subnet Address** を読みます。

<img src="../images/vmnet8-subnet.png" width="560" alt="Virtual Network Editor の VMnet8 サブネット">

3. **NAT Settings…** をクリックし、**Gateway IP**（たいてい `x.x.x.2`）を読みます。

たとえばサブネットが `192.168.80.0` なら、次のファイルの `192.168.126.` を `192.168.80.` に置き換えます。

```bash
cd once-upon-an-escape
grep -rl '192\.168\.126\.' cluster k8s          # 変更するファイルの一覧
sed -i 's/192\.168\.126\./192.168.80./g' $(grep -rl '192\.168\.126\.' cluster k8s)
```

VMware の DHCP 範囲（既定では `.128–.254`）の **外** にあるアドレスを選べば、衝突することはありません：ノードに `.10–.12`、MetalLB に `.100–.120` なら、どの既定の VMnet8 でも使えます。

## 3台の仮想マシン

| VM | 役割 | IP（作者） | vCPU | RAM | ディスク |
|---|---|---|---|---|---|
| `kube-cp` | コントロールプレーン + ロビー + イメージのビルド | `192.168.126.10` | 2+ | 4 GB+ | 30 GB |
| `kube-w1` | ワーカー（ルーム Pod） | `192.168.126.11` | 2 | 2–4 GB | 20 GB |
| `kube-w2` | ワーカー（ルーム Pod） | `192.168.126.12` | 2 | 2–4 GB | 20 GB |

- **OS：** Debian 13（trixie）、amd64。*Standard system utilities* + *SSH server*。デスクトップは不要です。
- **ネットワークアダプター：** NAT（VMnet8）。
- **ホスト名：** 正確に `kube-cp`、`kube-w1`、`kube-w2`。
- kubeadm は全ノードに **CPU 2個以上、RAM 2 GB 以上** を必要とします。コントロールプレーンはイメージのビルドもするので、多めに割り当ててください。

VMware のコンソールではなく、**Windows から SSH でログイン** しましょう — コピー＆ペーストが使え、文字も正しく表示されます。

```powershell
ssh root@192.168.126.10
```

<img src="../images/ssh-kube-cp.png" width="720" alt="PowerShell から kube-cp に SSH 接続">

> [!WARNING]
> パスワードで `root` としてログインするのは実習環境では便利ですが、インターネットから到達できるマシンではやめてください。
> Debian では `/etc/ssh/sshd_config` に `PermitRootLogin yes` を設定した場合にのみ許可されます。代わりの方法は、一般ユーザーでログインして `sudo -i` することです。

## VM にファイルをコピーする

Windows（PowerShell）で、リリースをダウンロードしたフォルダーにて：

```powershell
scp .\ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip root@192.168.126.10:/root/
```

`kube-cp` で：

```bash
apt-get install -y unzip
cd /root && unzip ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip && cd once-upon-an-escape
sed -i 's/\r$//' cluster/*/*.sh scripts/*.sh      # ファイルが Windows のエディターを通った場合にだけ必要
scp -r cluster root@192.168.126.11:/root/       # クラスタのスクリプトを両方のワーカーにコピー
scp -r cluster root@192.168.126.12:/root/
```

> [!IMPORTANT]
> **先に** 解凍してから、コピーしてください。送ったばかりのフォルダーを `rm -rf` しないこと、そして同じ名前の別のフォルダーの中にある zip を解凍しないこと — [08 · トラブルシューティング](../../../08-Troubleshooting/README/README.ja.md) を参照してください。

## Part 1 · すべてのノードを準備する

**場所：** 3台すべてのノード · **スクリプト：** [`cluster/01-node-prep/prep-node.sh`](../../../../cluster/01-node-prep/prep-node.sh)

```bash
cd ~/once-upon-an-escape/cluster/01-node-prep     # ワーカーでは：cd ~/cluster/01-node-prep
bash prep-node.sh
```

何をするのか、そしてその理由：

| ステップ | 理由 |
|---|---|
| apt のソースの `deb cdrom:` をコメントアウトし、ミラーがなければ `deb.debian.org` を追加 | ISO からインストールした VM は apt が DVD を指したままなので、`apt update` が失敗する |
| `curl ca-certificates conntrack socat ipset ethtool iptables` をインストール | kubeadm と kube-proxy が必要とするツール |
| `swapoff -a` と `/etc/fstab` のスワップ行のコメントアウト | kubelet は既定では、スワップが有効だと動くのを拒否する |
| `overlay`、`br_netfilter` を読み込む（`/etc/modules-load.d/k8s.conf`） | コンテナのファイルシステムと、ブリッジされた Pod のトラフィック |
| `net.bridge.bridge-nf-call-iptables=1`、`net.ipv4.ip_forward=1`（`/etc/sysctl.d/99-k8s.conf`） | Pod のトラフィックは iptables を通り、ノード間でルーティングされる必要がある |
| 3台のノードを `/etc/hosts` に追加 | ノードが名前でお互いを見つける（`kube-cp:6443`） |

**固定 IP** — スクリプトがコマンドを表示します。各ノードでそれぞれのファイルを使ってください。

```bash
cp interfaces.kube-cp /etc/network/interfaces      # kube-w1: interfaces.kube-w1, kube-w2: interfaces.kube-w2
echo 'nameserver 192.168.126.2' > /etc/resolv.conf
systemctl restart networking
```

先に `ip -br a` でインターフェース名を確認してください（ファイルは `ens33` を前提にしています）。

**確認：**

```bash
free -h | grep -i swap            # Swap: 0B
sysctl net.ipv4.ip_forward        # = 1
ping -c 2 kube-w1 && ping -c 2 kube-w2
```

## Part 2 · containerd

**場所：** 3台すべてのノード · **スクリプト：** [`cluster/02-containerd/setup-containerd.sh`](../../../../cluster/02-containerd/setup-containerd.sh)

```bash
cd ../02-containerd && bash setup-containerd.sh
```

| 設定 | 理由 |
|---|---|
| `SystemdCgroup = true` | kubelet は **systemd** の cgroup ドライバーを使う。containerd も同じものを使わないと、Pod が再起動を繰り返す |
| CNI `bin_dir = "/opt/cni/bin"` | Debian の containerd は `/usr/lib/cni` を探すが、Calico はプラグインを `/opt/cni/bin` にインストールする。これがないと、すべての Pod が `ContainerCreating` のままになる |

**確認：**

```bash
systemctl is-active containerd                    # active
grep -E 'SystemdCgroup|bin_dir' /etc/containerd/config.toml
```

## Part 3 · Kubernetes と kubeadm

**スクリプト：** [`cluster/03-kubernetes/install-kubernetes.sh`](../../../../cluster/03-kubernetes/install-kubernetes.sh) · **設定：** [`kubeadm-config.yaml`](../../../../cluster/03-kubernetes/kubeadm-config.yaml)

### 3-1 · 3台すべてのノード

```bash
cd ../03-kubernetes && bash install-kubernetes.sh          # Kubernetes 1.34（別バージョンなら K8S_MINOR=1.33）
```

<img src="../images/install-kubernetes.png" width="760" alt="install-kubernetes.sh の出力">

公式の `pkgs.k8s.io` リポジトリを追加し、kubeadm/kubelet/kubectl をインストールして **hold** し（`apt upgrade` でうっかりクラスタのバージョンが変わらないように）、containerd の pause イメージを kubeadm が期待するものに設定し、コントロールプレーンのイメージを事前に pull し、`/root/kubeadm-config.yaml` を書き出します。

### 3-2 · kube-cp のみ

```bash
kubeadm init --config /root/kubeadm-config.yaml
mkdir -p ~/.kube && cp /etc/kubernetes/admin.conf ~/.kube/config
```

設定内容：API アドレス `192.168.126.10:6443`、`controlPlaneEndpoint: kube-cp:6443`、**Pod CIDR `10.244.0.0/16`**、Service CIDR `10.96.0.0/12`、`cgroupDriver: systemd`。

最後に `kubeadm init` が `kubeadm join …` コマンドを表示します。**コピーしておいてください。** なくしたら？ `kubeadm token create --print-join-command`。

### 3-3 · kube-w1 と kube-w2

```bash
kubeadm join kube-cp:6443 --token <token> --discovery-token-ca-cert-hash sha256:<hash>
```

### 確認（kube-cp）

```bash
kubectl get nodes
```

<img src="../images/nodes-notready.png" width="620" alt="CNI の前は3台のノードが NotReady">

ここでは3台すべてのノードが **`NotReady` で正しい** のです — まだ Pod のネットワークがないからです。

> [!TIP]
> `kubectl` は `kube-cp` でだけ実行してください。ワーカーでは `localhost:8080` に接続しようとして失敗します。`~/.kube/config` があるのは `kube-cp` だけだからです。

## Part 4 · Calico

**場所：** kube-cp · **スクリプト：** [`cluster/04-calico/prepare-calico.sh`](../../../../cluster/04-calico/prepare-calico.sh)

```bash
cd ../04-calico && bash prepare-calico.sh
kubectl apply -f /root/calico-escape.yaml
kubectl get pods -n kube-system -w        # calico-node が3つ Running になるまで待ってから Ctrl+C
kubectl get nodes
```

<img src="../images/nodes-ready.png" width="620" alt="Calico の後は3台のノードが Ready">

なぜ書き換えたコピーを使うのか？ Calico の既定の Pod 範囲 `192.168.0.0/16` は、VM のサブネット `192.168.126.0/24` を **含んで** しまうからです。スクリプトはこれを、kubeadm と同じ `podSubnet` である `10.244.0.0/16` に切り替えます（[04 · 概念 › ネットワーク](../../../04-Concepts/README/README.ja.md#12-ネットワークpod-ipcniserviceloadbalancer)）。

| こう表示されたら | こうする |
|---|---|
| `ImagePullBackOff` + `toomanyrequests` | Docker Hub の匿名利用の制限です。数分待ってから `kubectl -n kube-system delete pod -l k8s-app=calico-node` |
| Pod が `ContainerCreating` のまま、`failed to find plugin "calico"` | そのノードで Part 2 の `bin_dir` が抜けている — [08 · トラブルシューティング](../../../08-Troubleshooting/README/README.ja.md) |

## Part 5 · MetalLB

**場所：** kube-cp · **ファイル：** [`cluster/05-metallb/metallb-pool.yaml`](../../../../cluster/05-metallb/metallb-pool.yaml)

```bash
cd ../05-metallb
kubectl apply -f https://raw.githubusercontent.com/metallb/metallb/v0.14.8/config/manifests/metallb-native.yaml
kubectl wait -n metallb-system --for=condition=Ready pod --all --timeout=180s
kubectl apply -f metallb-pool.yaml
kubectl get pods -n metallb-system -o wide
kubectl get ipaddresspool -n metallb-system
```

<img src="../images/metallb-ready.png" width="760" alt="MetalLB の controller と speaker が Running、アドレスプール">

**controller 1つ** と **speaker 3つ**（ノードごとに1つ）が `Running` で、プール `192.168.126.100-192.168.126.120` があれば正常です。
`apply -f metallb-pool.yaml` が **webhook** のエラーで失敗したら、MetalLB の準備がまだできていません — 30秒待ってからもう一度実行してください。

## Part 6 · クラスタをテストする

**場所：** kube-cp · **ファイル：** [`cluster/06-test/escape-beacon.yaml`](../../../../cluster/06-test/escape-beacon.yaml)

```bash
cd ../06-test
kubectl apply -f escape-beacon.yaml
kubectl get pods -o wide                 # 2つが Running、できれば kube-w1 と kube-w2 で
kubectl get svc escape-beacon            # EXTERNAL-IP 192.168.126.100
curl http://192.168.126.100
```

<img src="../images/beacon-test.png" width="760" alt="LoadBalancer IP で応答する nginx">

`curl` で `Welcome to nginx!` が返り、**Windows のブラウザー** で `http://192.168.126.100` を開いても同じページが出れば、3つのことが一度に証明されます：Pod がワーカーで動き、Pod のネットワークが機能し、MetalLB が到達可能な IP を配っている、ということです。🎉

ゲームが同じ IP を使うので、後片付けをしておきます。

```bash
kubectl delete -f escape-beacon.yaml
```

## 最初からやり直す

すべてのノードで：

```bash
kubeadm reset -f
rm -rf /etc/cni/net.d ~/.kube
systemctl restart containerd kubelet
```

それから [Part 3-2](#3-2--kube-cp-のみ) からやり直してください。

---

次へ：[06-2 · ゲームのデプロイ →](../../02-Deploy-Game/README/README.ja.md)
