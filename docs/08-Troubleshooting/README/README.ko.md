# 08 · 문제 해결

[English](../README.md) | **한국어** | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← 문서 목차](../../README/README.ko.md) · 이전: [07 · 세션](../../07-Sessions/README/README.ko.md) · 다음: [09 · 참고 자료 →](../../09-Reference/README/README.ko.md)

이 페이지의 문제는 모두 프로젝트를 만들고 플레이하면서 실제로 겪은 것들이에요. 문제마다 **증상 → 원인 → 해결**이 있고, 스크린샷의 빨간 네모가 봐야 할 곳이에요.

> [!NOTE]
> 예전 스크린샷에는 프로젝트의 옛 이름(`orbit-…`, `KUBE-ESCAPE-v0.1.0`)과, VM 콘솔이 한글을 못 그려서 생긴 `♦`가 보여요. 해결 방법은 같아요.

## 내 문제 찾기

| 분야 | 문제 |
|---|---|
| 🎮 [플레이](#-플레이) | [검은 화면](#검은-화면이거나-페이지가-안-열려요) · [가구가 상자로 보임](#가구가-밋밋한-상자로-보여요) · [느림](#게임이-느리거나-끊겨요) · [마우스로 시점이 안 돌아감](#마우스로-시점이-안-돌아가요) · [벽에 낌](#끼어서-움직일-수-없어요) · [선택 때문에 막힘](#선택-때문에-진-엔딩이-막혔어요) · [친구가 못 들어옴](#친구가-들어오지-못해요) · [Windows가 .exe를 막음](#windows의-pc-보호) |
| 🖥️ [VM과 파일](#️-vm과-파일) | [한글이 ♦로 보임](#vm-콘솔에서-글자가--로-보여요) · [`unzip: command not found`](#unzip-command-not-found) · [복사 후 폴더가 사라짐](#복사한-뒤-폴더가-사라졌어요) · [폴더 안에 폴더](#windows에서-압축을-풀었더니-폴더-안에-폴더가-있어요) · [`bad interpreter: ^M`](#bad-interpreter-m) |
| ☸️ [클러스터 구축](#️-클러스터-구축) | [apt `cdrom://` 오류](#apt-update가-cdrom으로-실패해요) · [`Unable to locate package`](#unable-to-locate-package) · [`localhost:8080 refused`](#kubectl-the-connection-to-the-server-localhost8080-was-refused) · [`ContainerCreating`에 멈춘 Pod](#pod가-containercreating에-멈춰요-usrlibcni에-calico가-없음) · [LoadBalancer IP 응답 없음](#loadbalancer-ip로-curl이-실패해요) · [`toomanyrequests`](#imagepullbackoff와-toomanyrequests) · [MetalLB webhook 오류](#풀을-적용할-때-metallb-webhook-오류) |
| 🚀 [게임 배포](#-게임-배포) | [`ValueError … tcp://`](#로비가-crashloopbackoff-tcp에-대한-valueerror) · [`ErrImageNeverPull`](#errimageneverpull) · [`EXTERNAL-IP <pending>`](#external-ip가-계속-pending이에요) · [방 Pod `Pending`](#방-pod가-계속-pending이에요) · [방이 모두 `(local)`](#현황판의-방이-모두-local이에요) |
| 📮 [그래도 안 되면](#-그래도-안-되면) | 신고하는 방법 |

---

## 🎮 플레이

### 검은 화면이거나 페이지가 안 열려요

**원인.** 브라우저가 three.js와 글꼴을 CDN(`cdn.jsdelivr.net`, Google Fonts)에서 불러와요. **브라우저가 있는** 컴퓨터에 인터넷이 없으면 3D 엔진이 시작되지 않아요.
**해결.** 브라우저 PC의 인터넷 연결을 확인하고 `Ctrl+F5`로 새로고침하세요. 회사 네트워크가 CDN을 막기도 해요. 다른 네트워크에서 해 보세요.

### 가구가 밋밋한 상자로 보여요

**원인.** CC0 3D 에셋을 못 받았어요(첫 실행이나 이미지 빌드 때 네트워크 오류). 게임은 기본 모양으로 대신해서 계속 할 수는 있어요.
**해결.**
- Windows 앱: `%LOCALAPPDATA%\OnceUponAnEscape\assets`를 지우고 다시 실행.
- 스탠드얼론: `python scripts/fetch_assets.py`.
- 쿠버네티스: 이미지를 다시 빌드(`bash scripts/build-and-deploy.sh`)하고 `assets in image:` 줄을 확인.

### 게임이 느리거나 끊겨요

**해결.** *설정 → 그래픽 품질 → 낮음*(또는 *보통*). *높음*은 앰비언트 오클루전과 실시간 부드러운 그림자를 켜서 괜찮은 그래픽카드가 필요해요. 무거운 탭을 닫고, Chrome이라면 *가능한 경우 그래픽 가속 사용*이 켜져 있는지 확인하세요.

### 마우스로 시점이 안 돌아가요

**원인.** 브라우저는 페이지 안을 클릭한 뒤에만 마우스를 잠가요.
**해결.** 게임 화면을 한 번 클릭하세요(*클릭해서 시작*). `Esc`나 창을 닫은 뒤에도 다시 클릭하세요.

### 끼어서 움직일 수 없어요

**v0.1.0 이전**에는 2구역에서 1구역으로 돌아오면 책상 안에 들어가 버렸어요. **고쳤어요:** 도착 지점과 바닥 문을 옮겼고, 이제 게임이 가장 가까운 빈자리로 자동으로 밀어 줘요. 혹시 또 생기면 `Esc` → *계속하기*, 뒤로 걸어 보고, 테마와 구역을 적어 [신고해 주세요](#-그래도-안-되면).

### 선택 때문에 진 엔딩이 막혔어요

**v0.1.0 이전**에는 까마귀에게 *나중에*를 고르면 다른 대답을 할 수 없었어요. **고쳤어요:**
- 결과가 없는 선택은 다시 고를 수 있어요.
- 나쁜 선택은 같은 판 안에서 나중에 언제든 되돌릴 수 있어요. 제단, 서쪽 별관의 문, 헨젤, 유리관, 의붓언니에게 다시 말을 걸어 보세요([03 · 게임 가이드](../../03-Game-Guide/README/README.ko.md#엔딩이-정해지는-방식)).

### 친구가 들어오지 못해요

| 확인 | 방법 |
|---|---|
| 웹판이 아닌지 | 협동은 Windows 앱, 스탠드얼론판, 쿠버네티스판에서만 돼요 |
| 같은 네트워크 | 모두 같은 와이파이 / LAN |
| 맞는 주소 | `localhost`가 아니라 호스트의 IPv4 (`ipconfig` / `ip a`) |
| 방화벽 | 8080 포트 허용 (Windows: *개인 네트워크*) |
| 맞는 코드 | 호스트 방 화면의 4글자. 호스트가 먼저 방에 들어가 있어야 해요 |
| 인원 | 최대 4명 |

### "Windows의 PC 보호"

**원인.** `.exe`가 아직 코드 서명이 안 돼서 SmartScreen이 모르는 파일로 봐요.
**해결.** *추가 정보 → 실행*. 원하면 먼저 확인하세요: `Get-FileHash .\OnceUponAnEscape-v0.1.0.exe -Algorithm SHA256` 결과를 릴리즈 페이지의 `SHA256SUMS.txt`와 비교.

<details>
<summary>전 / 후: 1인칭 화면 (v0.1.0 개발 중)</summary>

<img src="../images/ts-bright-hands-before.jpg" width="760" alt="고치기 전: 밝은 손, 떠 있는 책, 화면 가운데 손전등 빛">

초기 빌드에서는 손이 너무 밝고, 책이 책상 위에 떠 있고, 화면 가운데에 손전등 빛이 번졌어요. v0.1.0은 손 없는 완전한 1인칭이고, 손전등 빛은 머리 위에 있고, 모든 물건이 아래 표면에 붙어 있어요.

</details>

---

## 🖥️ VM과 파일

### VM 콘솔에서 글자가 ♦ 로 보여요

<img src="../images/ts-console-hangul.png" width="760" alt="VMware 콘솔에서 한글이 다이아몬드로 보임">

**원인.** 리눅스 텍스트 콘솔은 한글(그리고 다른 한중일 문자)을 그리지 못해요.
**해결.** **Windows에서 SSH**로 접속하세요(PowerShell이나 Windows 터미널에서 `ssh root@192.168.126.10`). 복사·붙여넣기도 되고 글자도 다 보여요. v0.1.0부터 스크립트는 영어로 출력해요.

### `unzip: command not found`

<img src="../images/ts-unzip-missing.png" width="620" alt="unzip command not found">

**해결.** `apt-get install -y unzip` 후 다시 압축을 푸세요.

### 복사한 뒤 폴더가 사라졌어요

**원인.** `scp`로 폴더를 복사한 다음, 같은 곳에서 `rm -rf once-upon-an-escape` 같은 정리 명령을 실행해서 방금 도착한 것을 지웠어요(위 스크린샷에 보여요).
**해결.** **zip**을 복사하고, VM에서 압축을 풀고, 그다음에 워커로 폴더를 복사하세요. `ls`로 확인하지 않은 경로에 `rm -rf`를 쓰지 마세요.

### Windows에서 압축을 풀었더니 폴더 안에 폴더가 있어요

**원인.** Windows의 *압축 풀기…*는 zip 이름으로 폴더를 만들고, zip 안에 이미 `once-upon-an-escape/`가 있어서 `…/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s/once-upon-an-escape/`가 돼요.
**해결.** **안쪽의** `once-upon-an-escape` 폴더를 복사하세요. 더 좋은 방법은 zip 자체를 VM으로 보내서 거기서 푸는 거예요.

### `bad interpreter: ^M`

**원인.** Windows 편집기로 스크립트를 열고 저장해서 `CRLF` 줄 끝이 붙었어요.
**해결.** `sed -i 's/\r$//' cluster/*/*.sh scripts/*.sh`. `bash script.sh`로 실행하면 실행 권한이 빠져도 괜찮아요. 레포의 `.gitattributes`가 `*.sh`를 `LF`로 지켜요.

---

## ☸️ 클러스터 구축

### apt update가 cdrom으로 실패해요

<img src="../images/ts-apt-cdrom.png" width="760" alt="The repository cdrom does not have a Release file">

**원인.** Debian ISO로 설치한 VM은 `/etc/apt/sources.list`에 `deb cdrom:…`이 남아 있어요.
**해결.** 지금은 `prep-node.sh`가 해 줘요. 손으로는: `sed -i 's/^deb cdrom:/# deb cdrom:/' /etc/apt/sources.list`.

### `Unable to locate package`

<img src="../images/ts-apt-unable-locate.png" width="620" alt="Unable to locate package conntrack, socat, ipset, iptables">

**원인.** DVD를 주석 처리했더니 소스에 **인터넷 미러가 하나도** 없었어요(오프라인 설치).
**해결.** 지금은 미러가 없으면 `prep-node.sh`가 `deb.debian.org`, `security.debian.org`가 들어간 `/etc/apt/sources.list.d/debian.sources`를 만들어요. 손으로 하려면 그 파일을 만들고 `apt-get update`.

### `kubectl`: *The connection to the server localhost:8080 was refused*

<img src="../images/ts-kubectl-on-worker.png" width="760" alt="워커에서 kubectl이 localhost:8080에 접속하려 함">

**원인.** **워커**(`kube-w2`)에서 `kubectl`을 실행했어요. `~/.kube/config`는 `kube-cp`에만 있어서, 없으면 kubectl이 `localhost:8080`에 접속하려고 해요.
**해결.** `kubectl`은 `kube-cp`에서 실행하세요. (`kube-cp`에서 같은 오류가 나면 `cp /etc/kubernetes/admin.conf ~/.kube/config`를 빼먹은 거예요.)

### Pod가 `ContainerCreating`에 멈춰요 (/usr/lib/cni에 calico가 없음)

<img src="../images/ts-containercreating.png" width="620" alt="coredns와 calico-kube-controllers가 ContainerCreating에 멈춤">

`kubectl -n kube-system describe pod -l k8s-app=kube-dns`에 이유가 나와요.

<img src="../images/ts-calico-cni-path.png" width="760" alt="failed to find plugin calico in path /usr/lib/cni">

**원인.** Debian의 containerd는 CNI 플러그인을 `/usr/lib/cni`에서 찾는데, Calico는 `/opt/cni/bin`에 설치해요.
**해결.** **모든** 노드의 `/etc/containerd/config.toml`에 `bin_dir = "/opt/cni/bin"`을 설정하고, containerd를 재시작하고, 멈춘 Pod를 다시 만드세요.

```bash
sed -i -E 's#^([[:space:]]*bin_dir = )"/usr/lib/cni"#\1"/opt/cni/bin"#' /etc/containerd/config.toml
systemctl restart containerd
kubectl -n kube-system delete pod -l k8s-app=kube-dns
kubectl -n kube-system delete pod -l k8s-app=calico-kube-controllers
```

<img src="../images/ts-cni-bin-dir-fixed.png" width="760" alt="bin_dir 수정, /opt/cni/bin에 플러그인, 노드 Ready">

v0.1.0부터 `setup-containerd.sh`(Part 2)가 자동으로 고쳐 줘요.

### LoadBalancer IP로 curl이 실패해요

<img src="../images/ts-lb-curl-failed.png" width="760" alt="테스트 Pod ContainerCreating, curl 실패">

**원인.** Service는 `192.168.126.100`을 받았지만 Pod가 아직 `ContainerCreating`(위의 CNI 문제)이라 아무도 대답하지 않았어요.
**해결.** Pod부터 고치세요(`kubectl get pods -o wide`가 `Running`이어야 해요). Pod가 도는데도 안 되면: IP가 VMnet8 대역 안인가요? MetalLB speaker가 `Running`인가요? 다른 기기가 그 IP를 쓰고 있지 않나요?

### `ImagePullBackOff`와 `toomanyrequests`

**원인.** Docker Hub는 IP당 익명 다운로드 횟수를 제한해요. VMware NAT 뒤의 VM들은 모두 내 PC의 공인 IP를 함께 써요.
**해결.** 몇 분 기다렸다가 실패한 Pod를 지워서 다시 받게 하세요: `kubectl -n kube-system delete pod -l k8s-app=calico-node`.

### 풀을 적용할 때 MetalLB webhook 오류

**원인.** MetalLB의 webhook이 준비되기 전에 `metallb-pool.yaml`을 적용했어요.
**해결.** `kubectl wait -n metallb-system --for=condition=Ready pod --all --timeout=180s` 후 다시 적용하세요.

---

## 🚀 게임 배포

### 로비가 `CrashLoopBackOff` (`tcp://`에 대한 `ValueError`)

<img src="../images/ts-service-links-error.png" width="760" alt="ValueError: invalid literal for int() with base 10: tcp://10.106.133.141:80">

**원인.** 쿠버네티스는 네임스페이스의 모든 Service마다 환경변수를 넣어 줘요. `orbit`(지금은 `escape`)이라는 Service 때문에 `ORBIT_PORT=tcp://10.106.133.141:80`이 생겼고, 서버가 그걸 포트 번호로 읽었어요.
**해결.** Pod 명세에 `enableServiceLinks: false`. `k8s/escape.yaml`과 모든 방 Pod에 이미 들어 있어요. 옛 배포라면:

```bash
kubectl -n escape-system patch deployment escape-lobby --type=json \
  -p='[{"op":"add","path":"/spec/template/spec/enableServiceLinks","value":false}]'
```

<img src="../images/ts-service-links-fixed.png" width="760" alt="패치 후 rollout 성공">

### `ErrImageNeverPull`

**원인.** `imagePullPolicy: Never`인데 그 노드의 containerd에 이미지가 없어요.
**해결.** 그 노드에서 `ctr -n k8s.io images ls | grep escape`로 확인하세요. `bash scripts/build-and-deploy.sh`를 다시 실행하세요(2단계가 kube-cp에, 3단계가 워커에 넣어요).

### `EXTERNAL-IP`가 계속 `<pending>`이에요

**원인.** `metallb.universe.tf/loadBalancerIPs`에 맞는 빈 주소가 MetalLB에 없어요. 테스트 앱이 아직 `.100`을 잡고 있거나, 풀이 내 대역이 아닌 경우가 많아요.
**해결.** `kubectl delete -f cluster/06-test/escape-beacon.yaml`, `kubectl get ipaddresspool -n metallb-system` 확인, `k8s/escape.yaml`의 IP를 풀에 맞추기.

### 방 Pod가 계속 `Pending`이에요

```bash
kubectl -n escape-rooms describe pod <방-pod> | tail -5
```

| 메시지 | 해결 |
|---|---|
| `didn't match Pod's node affinity/selector` | `escape.io/image=ready` 노드가 없어요 — 배포 스크립트를 다시 돌리거나 `kubectl label node kube-cp escape.io/image=ready` |
| `Insufficient cpu` / `memory` | 노드가 가득 찼어요 — `ESCAPE_MAX_ROOMS`를 낮추거나 워커 추가 |

90초가 지나면 로비가 그 Pod를 포기하고 메모리 안에서 방을 돌려요. 플레이어는 그래도 게임을 할 수 있어요.

### 현황판의 방이 모두 `(local)`이에요

**원인.** 로비가 Pod를 만들지 못해서 메모리 안 방으로 대신했어요. 흔한 이유: `ESCAPE_SESSION_PODS=0`, `ESCAPE_MAX_ROOMS` 한도 도달, RBAC 누락, 이미지 안의 kubectl이 API에 닿지 못함.
**해결.** 로비 로그에서 `pod_error`를 찾아보고, 이렇게 확인하세요.

```bash
kubectl auth can-i create pods -n escape-rooms --as=system:serviceaccount:escape-system:escape-game
kubectl -n escape-system get deploy escape-lobby -o jsonpath='{.spec.template.spec.containers[0].env}'
```

---

## 📮 그래도 안 되면

1. [기존 이슈](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues?q=is%3Aissue)를 검색해 보세요.
2. [이슈 가이드](../../../.github/issue-guide/ISSUE_GUIDE.ko.md)를 읽어 주세요(6개 언어 어느 것이든 괜찮아요).
3. 판, 한 일, 기대한 결과, 스크린샷이나 로그를 담아 [이슈를 열어 주세요](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose).

첨부하면 좋은 출력(공유하고 싶지 않은 비밀번호와 사설 IP는 지우세요):

```bash
kubectl get nodes -o wide
kubectl -n escape-system get pods,svc -o wide
kubectl -n escape-system logs deploy/escape-lobby --tail=100
kubectl -n escape-rooms get pods -o wide
```

---

다음: [09 · 참고 자료 →](../../09-Reference/README/README.ko.md)
