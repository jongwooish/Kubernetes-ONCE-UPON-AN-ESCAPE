# 06-1 · 클러스터 구축

[English](../README.md) | **한국어** | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← 06 · 구성](../../README/README.ko.md) · 다음: [06-2 · 게임 배포 →](../../02-Deploy-Game/README/README.ko.md)

VMware Workstation 위에 노드 3대짜리 쿠버네티스 클러스터를 한 단계씩 만들어요. 스크립트는 [`cluster/`](../../../../cluster/)에 있어요.
이 페이지의 용어가 낯설다면 [04 · 개념](../../../04-Concepts/README/README.ko.md)을 옆에 열어 두세요.

```mermaid
flowchart LR
  P0[대역 확인] --> P1[1 · 노드 준비<br>모든 노드] --> P2[2 · containerd<br>모든 노드] --> P3[3 · kubeadm<br>init + join] --> P4[4 · Calico<br>kube-cp] --> P5[5 · MetalLB<br>kube-cp] --> P6[6 · 테스트 앱<br>kube-cp]
```

## 목차

- [먼저 대역 확인하기](#먼저-대역-확인하기)
- [가상 머신 3대](#가상-머신-3대)
- [VM으로 파일 옮기기](#vm으로-파일-옮기기)
- [Part 1 · 모든 노드 준비](#part-1--모든-노드-준비)
- [Part 2 · containerd](#part-2--containerd)
- [Part 3 · 쿠버네티스와 kubeadm](#part-3--쿠버네티스와-kubeadm)
- [Part 4 · Calico](#part-4--calico)
- [Part 5 · MetalLB](#part-5--metallb)
- [Part 6 · 클러스터 테스트](#part-6--클러스터-테스트)
- [처음부터 다시](#처음부터-다시)

> [!NOTE]
> 스크린샷은 제작자가 처음 진행했을 때 찍은 거예요. 예전 이름(`orbit-…`, 폴더 `KUBE-ESCAPE-v0.1.0`)이 보이기도 하고, VM 콘솔이 한글을 못 그려서 `♦`로 나온 곳도 있어요. 지금 스크립트는 영어로 출력하고, 이름도 `escape-…`예요.

## 먼저 대역 확인하기

VMware의 NAT 네트워크(**VMnet8**)는 PC마다 대역이 달라요. 제작자는 `192.168.126.0/24`인데, **여러분은 다를 가능성이 높아요**.

1. VMware Workstation → **Edit → Virtual Network Editor**.
2. **VMnet8 (NAT)**의 **Subnet Address**를 확인해요.

<img src="../images/vmnet8-subnet.png" width="560" alt="Virtual Network Editor의 VMnet8 대역">

3. **NAT Settings…**를 눌러 **Gateway IP**를 확인해요(보통 `x.x.x.2`).

예를 들어 내 대역이 `192.168.80.0`이라면, 아래 파일들의 `192.168.126.`을 `192.168.80.`으로 바꿔요.

```bash
cd once-upon-an-escape
grep -rl '192\.168\.126\.' cluster k8s          # 바꿀 파일 목록
sed -i 's/192\.168\.126\./192.168.80./g' $(grep -rl '192\.168\.126\.' cluster k8s)
```

VMware DHCP 범위(기본 `.128–.254`) **밖의** 주소를 고르면 절대 겹치지 않아요. 노드는 `.10–.12`, MetalLB는 `.100–.120`이면 기본 VMnet8에서 어디서나 괜찮아요.

## 가상 머신 3대

| VM | 역할 | IP (제작자) | vCPU | RAM | 디스크 |
|---|---|---|---|---|---|
| `kube-cp` | 컨트롤 플레인 + 로비 + 이미지 빌드 | `192.168.126.10` | 2+ | 4 GB+ | 30 GB |
| `kube-w1` | 워커 (방 Pod) | `192.168.126.11` | 2 | 2–4 GB | 20 GB |
| `kube-w2` | 워커 (방 Pod) | `192.168.126.12` | 2 | 2–4 GB | 20 GB |

- **OS:** Debian 13 (trixie), amd64. *Standard system utilities* + *SSH server*만 있으면 되고, 데스크톱은 필요 없어요.
- **네트워크 어댑터:** NAT (VMnet8).
- **호스트 이름:** 정확히 `kube-cp`, `kube-w1`, `kube-w2`.
- kubeadm은 노드마다 **CPU 2개, RAM 2 GB 이상**이 필요해요. 컨트롤 플레인은 이미지 빌드도 하니 더 넉넉히 주세요.

VMware 콘솔 말고 **Windows에서 SSH로 접속하세요**. 복사·붙여넣기가 되고 글자도 제대로 보여요.

```powershell
ssh root@192.168.126.10
```

<img src="../images/ssh-kube-cp.png" width="720" alt="PowerShell에서 kube-cp로 SSH 접속">

> [!WARNING]
> `root`로 비밀번호 로그인하는 건 실습엔 편하지만, 인터넷에서 접근할 수 있는 기계에서는 하지 마세요.
> Debian은 `/etc/ssh/sshd_config`에 `PermitRootLogin yes`를 설정해야 허용해요. 대신 일반 사용자로 들어가서 `sudo -i`를 써도 돼요.

## VM으로 파일 옮기기

Windows(PowerShell)에서, 릴리즈를 받은 폴더에서:

```powershell
scp .\ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip root@192.168.126.10:/root/
```

`kube-cp`에서:

```bash
apt-get install -y unzip
cd /root && unzip ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip && cd once-upon-an-escape
sed -i 's/\r$//' cluster/*/*.sh scripts/*.sh      # Windows 편집기를 거친 파일일 때만 필요
scp -r cluster root@192.168.126.11:/root/       # 워커 두 대에 클러스터 스크립트 복사
scp -r cluster root@192.168.126.12:/root/
```

> [!IMPORTANT]
> **먼저 압축을 풀고**, 그다음에 복사하세요. 방금 보낸 폴더를 `rm -rf`로 지우거나, 같은 이름의 폴더 안에 있는 zip을 또 풀지 마세요. [08 · 문제 해결](../../../08-Troubleshooting/README/README.ko.md)을 참고하세요.

## Part 1 · 모든 노드 준비

**위치:** 노드 3대 모두 · **스크립트:** [`cluster/01-node-prep/prep-node.sh`](../../../../cluster/01-node-prep/prep-node.sh)

```bash
cd ~/once-upon-an-escape/cluster/01-node-prep     # 워커에서는: cd ~/cluster/01-node-prep
bash prep-node.sh
```

하는 일과 이유:

| 단계 | 이유 |
|---|---|
| apt 소스의 `deb cdrom:` 주석 처리, 미러가 없으면 `deb.debian.org` 추가 | ISO로 설치한 VM은 apt가 아직 DVD를 바라봐서 `apt update`가 실패해요 |
| `curl ca-certificates conntrack socat ipset ethtool iptables` 설치 | kubeadm과 kube-proxy에 필요한 도구 |
| `swapoff -a`, `/etc/fstab`의 swap 주석 처리 | kubelet은 기본적으로 swap이 켜져 있으면 실행을 거부해요 |
| `overlay`, `br_netfilter` 모듈 로드 (`/etc/modules-load.d/k8s.conf`) | 컨테이너 파일 시스템과 브리지를 지나는 Pod 트래픽 |
| `net.bridge.bridge-nf-call-iptables=1`, `net.ipv4.ip_forward=1` (`/etc/sysctl.d/99-k8s.conf`) | Pod 트래픽이 iptables를 거치고 노드 사이로 라우팅돼야 해요 |
| `/etc/hosts`에 노드 3대 등록 | 노드끼리 이름(`kube-cp:6443`)으로 찾아요 |

**고정 IP** — 스크립트가 명령을 보여 줘요. 노드마다 자기 파일을 쓰세요.

```bash
cp interfaces.kube-cp /etc/network/interfaces      # kube-w1: interfaces.kube-w1, kube-w2: interfaces.kube-w2
echo 'nameserver 192.168.126.2' > /etc/resolv.conf
systemctl restart networking
```

먼저 `ip -br a`로 인터페이스 이름을 확인하세요(파일은 `ens33`으로 가정해요).

**확인:**

```bash
free -h | grep -i swap            # Swap: 0B
sysctl net.ipv4.ip_forward        # = 1
ping -c 2 kube-w1 && ping -c 2 kube-w2
```

## Part 2 · containerd

**위치:** 노드 3대 모두 · **스크립트:** [`cluster/02-containerd/setup-containerd.sh`](../../../../cluster/02-containerd/setup-containerd.sh)

```bash
cd ../02-containerd && bash setup-containerd.sh
```

| 설정 | 이유 |
|---|---|
| `SystemdCgroup = true` | kubelet은 **systemd** cgroup 드라이버를 써요. containerd도 같아야 해요. 다르면 Pod가 계속 재시작해요 |
| CNI `bin_dir = "/opt/cni/bin"` | Debian의 containerd는 `/usr/lib/cni`를 보는데, Calico는 플러그인을 `/opt/cni/bin`에 설치해요. 이게 없으면 모든 Pod가 `ContainerCreating`에 멈춰요 |

**확인:**

```bash
systemctl is-active containerd                    # active
grep -E 'SystemdCgroup|bin_dir' /etc/containerd/config.toml
```

## Part 3 · 쿠버네티스와 kubeadm

**스크립트:** [`cluster/03-kubernetes/install-kubernetes.sh`](../../../../cluster/03-kubernetes/install-kubernetes.sh) · **설정:** [`kubeadm-config.yaml`](../../../../cluster/03-kubernetes/kubeadm-config.yaml)

### 3-1 · 노드 3대 모두

```bash
cd ../03-kubernetes && bash install-kubernetes.sh          # 쿠버네티스 1.34 (다른 버전은 K8S_MINOR=1.33)
```

<img src="../images/install-kubernetes.png" width="760" alt="install-kubernetes.sh 출력">

공식 `pkgs.k8s.io` 저장소를 추가하고, kubeadm/kubelet/kubectl을 설치해서 **고정(hold)**해요(`apt upgrade`로 클러스터 버전이 실수로 바뀌지 않게). containerd의 pause 이미지를 kubeadm이 기대하는 것으로 맞추고, 컨트롤 플레인 이미지를 미리 받고, `/root/kubeadm-config.yaml`을 만들어요.

### 3-2 · kube-cp에서만

```bash
kubeadm init --config /root/kubeadm-config.yaml
mkdir -p ~/.kube && cp /etc/kubernetes/admin.conf ~/.kube/config
```

설정 내용: API 주소 `192.168.126.10:6443`, `controlPlaneEndpoint: kube-cp:6443`, **Pod 대역 `10.244.0.0/16`**, Service 대역 `10.96.0.0/12`, `cgroupDriver: systemd`.

`kubeadm init`이 끝나면 `kubeadm join …` 명령이 나와요. **복사해 두세요.** 잃어버렸다면 `kubeadm token create --print-join-command`.

### 3-3 · kube-w1, kube-w2

```bash
kubeadm join kube-cp:6443 --token <토큰> --discovery-token-ca-cert-hash sha256:<해시>
```

### 확인 (kube-cp)

```bash
kubectl get nodes
```

<img src="../images/nodes-notready.png" width="620" alt="CNI 설치 전 NotReady인 노드 3대">

노드 3대 모두 **`NotReady`인 게 정상이에요**. 아직 Pod 네트워크가 없어서 그래요.

> [!TIP]
> `kubectl`은 `kube-cp`에서만 실행하세요. 워커에서 치면 `localhost:8080`에 접속하려다 실패해요. `~/.kube/config`가 `kube-cp`에만 있기 때문이에요.

## Part 4 · Calico

**위치:** kube-cp · **스크립트:** [`cluster/04-calico/prepare-calico.sh`](../../../../cluster/04-calico/prepare-calico.sh)

```bash
cd ../04-calico && bash prepare-calico.sh
kubectl apply -f /root/calico-escape.yaml
kubectl get pods -n kube-system -w        # calico-node 3개가 Running이 되면 Ctrl+C
kubectl get nodes
```

<img src="../images/nodes-ready.png" width="620" alt="Calico 설치 후 Ready인 노드 3대">

왜 고친 사본을 쓰나요? Calico의 기본 Pod 대역 `192.168.0.0/16`은 VM 대역 `192.168.126.0/24`를 **포함**해요. 스크립트가 이걸 kubeadm의 `podSubnet`과 같은 `10.244.0.0/16`으로 바꿔요([04 · 개념 › 네트워크](../../../04-Concepts/README/README.ko.md#12-네트워크-pod-ip-cni-service-loadbalancer)).

| 이런 게 보이면 | 이렇게 |
|---|---|
| `ImagePullBackOff` + `toomanyrequests` | Docker Hub 익명 다운로드 제한이에요. 몇 분 기다렸다가 `kubectl -n kube-system delete pod -l k8s-app=calico-node` |
| Pod가 `ContainerCreating`에 멈추고 `failed to find plugin "calico"` | 그 노드에 Part 2의 `bin_dir` 설정이 빠졌어요 — [08 · 문제 해결](../../../08-Troubleshooting/README/README.ko.md) |

## Part 5 · MetalLB

**위치:** kube-cp · **파일:** [`cluster/05-metallb/metallb-pool.yaml`](../../../../cluster/05-metallb/metallb-pool.yaml)

```bash
cd ../05-metallb
kubectl apply -f https://raw.githubusercontent.com/metallb/metallb/v0.14.8/config/manifests/metallb-native.yaml
kubectl wait -n metallb-system --for=condition=Ready pod --all --timeout=180s
kubectl apply -f metallb-pool.yaml
kubectl get pods -n metallb-system -o wide
kubectl get ipaddresspool -n metallb-system
```

<img src="../images/metallb-ready.png" width="760" alt="MetalLB controller와 speaker Running, 주소 풀">

**controller 1개**와 **speaker 3개**(노드마다 하나)가 `Running`이고, 풀이 `192.168.126.100-192.168.126.120`이면 돼요.
`apply -f metallb-pool.yaml`이 **webhook** 오류로 실패하면 MetalLB가 아직 준비 중이에요. 30초 기다렸다가 다시 실행하세요.

## Part 6 · 클러스터 테스트

**위치:** kube-cp · **파일:** [`cluster/06-test/escape-beacon.yaml`](../../../../cluster/06-test/escape-beacon.yaml)

```bash
cd ../06-test
kubectl apply -f escape-beacon.yaml
kubectl get pods -o wide                 # Running 2개, 되도록 kube-w1과 kube-w2에
kubectl get svc escape-beacon            # EXTERNAL-IP 192.168.126.100
curl http://192.168.126.100
```

<img src="../images/beacon-test.png" width="760" alt="LoadBalancer IP에서 응답하는 nginx">

`curl`에서 `Welcome to nginx!`가 나오고, **Windows 브라우저**에서 `http://192.168.126.100`으로 같은 페이지가 열리면 세 가지가 한 번에 증명돼요. 워커에서 Pod가 돌고, Pod 네트워크가 동작하고, MetalLB가 접속 가능한 IP를 준다는 것. 🎉

게임이 같은 IP를 쓰니까 정리해 두세요.

```bash
kubectl delete -f escape-beacon.yaml
```

## 처음부터 다시

모든 노드에서:

```bash
kubeadm reset -f
rm -rf /etc/cni/net.d ~/.kube
systemctl restart containerd kubelet
```

그다음 [Part 3-2](#3-2--kube-cp에서만)부터 다시 하세요.

---

다음: [06-2 · 게임 배포 →](../../02-Deploy-Game/README/README.ko.md)
