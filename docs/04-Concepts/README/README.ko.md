# 04 · 개념

[English](../README.md) | **한국어** | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← 문서 목차](../../README/README.ko.md) · 다음: [05 · 구조 →](../../05-Architecture/README/README.ko.md)

쿠버네티스 / Docker 갈래에 필요한 이론을 어려운 말 없이 최대한 쉽게 풀었어요.
모든 개념 끝에는 **"이 게임에서는"**이 붙어 있어요. 이 레포 어디에서 그 개념이 실제로 쓰이는지 보여 줘요.

> [!TIP]
> 시작하기 전에 이 페이지를 처음부터 끝까지 다 읽을 필요는 없어요. [06 · 구성](../../06-Configuration/README/README.ko.md) 옆에 열어 두고, 모르는 말이 나올 때 돌아오세요.

## 목차

1. [큰 그림: 방탈출 카페](#1-큰-그림-방탈출-카페)
2. [프로그램, 프로세스, 서버, 포트](#2-프로그램-프로세스-서버-포트)
3. [가상 머신과 컨테이너](#3-가상-머신과-컨테이너)
4. [이미지, 컨테이너, 레지스트리](#4-이미지-컨테이너-레지스트리)
5. [Docker, Podman, containerd — 누가 무엇을 하나](#5-docker-podman-containerd--누가-무엇을-하나)
6. [왜 쿠버네티스인가?](#6-왜-쿠버네티스인가)
7. [쿠버네티스 클러스터의 구성 요소](#7-쿠버네티스-클러스터의-구성-요소)
8. [원하는 상태를 적기: YAML과 `kubectl apply`](#8-원하는-상태를-적기-yaml과-kubectl-apply)
9. [이 게임이 쓰는 쿠버네티스 오브젝트](#9-이-게임이-쓰는-쿠버네티스-오브젝트)
10. [노드 고르기: 라벨, 셀렉터, 어피니티, 테인트](#10-노드-고르기-라벨-셀렉터-어피니티-테인트)
11. [상태와 자원: 프로브, 요청량, 제한량](#11-상태와-자원-프로브-요청량-제한량)
12. [네트워크: Pod IP, CNI, Service, LoadBalancer](#12-네트워크-pod-ip-cni-service-loadbalancer)
13. [저장소: 진행 기록은 어디에](#13-저장소-진행-기록은-어디에)
14. [권한: ServiceAccount와 RBAC](#14-권한-serviceaccount와-rbac)
15. [한 장의 지도로 보기](#15-한-장의-지도로-보기)
16. [용어 사전](#16-용어-사전)
17. [더 알아보기](#17-더-알아보기)

---

## 1. 큰 그림: 방탈출 카페

실제 방탈출 카페를 떠올려 보세요.

| 카페에서는 | 이 프로젝트에서는 |
|---|---|
| **카운터**에서 손님을 맞고, 추가 상품을 팔고, 예약을 받아요 | **로비** — 게임 전체에 하나뿐인 웹 서버 |
| 예약마다 **그 손님만의 방**이 생겨요 | 예약마다 **전용 방 Pod**가 생겨요 |
| 손님이 나가면 방을 치우고 닫아요 | 게임이 끝나면 방 Pod를 **지워요** |
| **매니저**가 어느 층에 빈 방이 있는지 정해요 | **쿠버네티스**가 어느 컴퓨터(노드)에서 방을 돌릴지 정해요 |
| 카페 건물 | **클러스터**: 함께 일하는 가상 머신 3대 |
| 간판에 적힌 주소 | **LoadBalancer IP** `192.168.126.100` |

이게 전부예요. 아래 내용은 이 그림을 실제로 움직이게 하는 부품들의 설명이에요.

## 2. 프로그램, 프로세스, 서버, 포트

- **프로그램**은 디스크에 있는 파일이에요. 예: `server/main.py`.
- **프로세스**는 실행 중인 프로그램이에요. 메모리를 갖고, 운영체제가 번호(PID)를 붙여요.
- **서버**는 요청을 기다렸다가 답하는 프로세스예요. 우리 게임 서버는 브라우저를 기다려요.
- **포트**는 컴퓨터의 번호 붙은 문이에요. 컴퓨터 하나에 포트가 많고, 프로세스 하나가 그중 하나를 지켜요.
  우리 서버는 **8080**을 지켜요. 브라우저는 기본으로 **80**을 쓰기 때문에 쿠버네티스 Service가 `80 → 8080`으로 이어 줘요.

> **이 게임에서는:** `python3 -m server.main`이 서버를 시작하고, `ESCAPE_LISTEN_PORT=8080`이 포트를 정해요.

## 3. 가상 머신과 컨테이너

둘 다 소프트웨어를 격리된 상자 안에서 돌리지만, 층이 달라요.

```mermaid
flowchart TB
  subgraph VM["가상 머신"]
    direction TB
    H1[하드웨어] --> HV[하이퍼바이저<br>VMware Workstation]
    HV --> G1[게스트 OS<br>Debian 커널] --> A1[앱]
    HV --> G2[게스트 OS<br>Debian 커널] --> A2[앱]
  end
  subgraph CT["컨테이너"]
    direction TB
    H2[하드웨어] --> OS[OS 커널 하나<br>Linux]
    OS --> R[컨테이너 런타임]
    R --> C1[컨테이너<br>앱 + 라이브러리]
    R --> C2[컨테이너<br>앱 + 라이브러리]
  end
```

| | 가상 머신 | 컨테이너 |
|---|---|---|
| 안에 든 것 | 자기 커널을 가진 운영체제 전체 | 앱과 앱에 필요한 파일만 |
| 시작 시간 | 수십 초 ~ 몇 분 | 1초 안팎 |
| 크기 | 기가바이트 | 메가바이트 ~ 수백 MB |
| 격리 | 아주 강함 (커널이 따로) | 대부분의 앱엔 충분 (커널은 같이 쓰고 *namespace*와 *cgroup*으로 나눔) |
| 잘 맞는 곳 | 다른 운영체제 돌리기, 실습 환경 | 앱을 포장해서 여러 개 돌리기 |

컨테이너를 가능하게 하는 리눅스 기능 두 가지:

- **namespace**는 프로세스에게 자기만의 시야를 줘요. 자기만의 프로세스 목록, 네트워크, 파일. 상자 안의 앱은 혼자 있다고 생각해요.
- **cgroup**(control group)은 상자가 쓸 수 있는 CPU와 메모리를 제한해요.

> **이 게임에서는:** **둘 다** 써요. **VM** 3대(`kube-cp`, `kube-w1`, `kube-w2`)가 클러스터의 "컴퓨터"이고, 그 위에서 로비와 모든 방이 **컨테이너**로 돌아요. 방 하나가 1초 안팎에 뜨기 때문에 예약할 때마다 새 방을 줄 수 있어요.

## 4. 이미지, 컨테이너, 레지스트리

- **이미지**는 읽기 전용 꾸러미예요. 운영체제 바탕, Python, 우리 코드, 3D 에셋, 시작 명령이 들어 있어요. **얼려 둔 레시피 + 재료**라고 생각하세요.
- **컨테이너**는 이미지를 실행한 것이에요. 레시피 하나로 케이크를 여러 개 굽듯, 이미지 하나로 컨테이너를 여러 개 띄울 수 있어요.
- **레지스트리**는 이미지 가게예요(Docker Hub, GitHub Container Registry …). `docker.io/library/python:3.13-slim`은 Docker Hub에서 와요.
- **Dockerfile**(*Containerfile*이라고도 해요)은 이미지를 만드는 레시피예요. 한 단계마다 층(layer)이 하나씩 쌓여요.

우리 [`Dockerfile`](../../../Dockerfile)을 단계별로 보면:

```dockerfile
FROM docker.io/library/python:3.13-slim        # 1. 작은 Debian + Python 이미지에서 시작
RUN python3 -c "...urlretrieve(.../kubectl)"   # 2. kubectl 추가 — 로비가 방 Pod를 만들 수 있게
WORKDIR /app
COPY server/ data/ ...                         # 3. 게임 서버와 테마 데이터 복사
RUN python3 scripts/fetch_assets.py            # 4. CC0 3D 에셋을 이미지 "안으로" 다운로드
COPY web/ /app/web/                            # 5. 브라우저 화면 코드 복사
ENV ESCAPE_LISTEN_PORT=8080 ESCAPE_SAVE_DIR=/save
EXPOSE 8080
CMD ["python3", "-m", "server.main"]           # 6. 컨테이너가 시작될 때 실행할 것
```

**층과 캐시.** 단계마다 층이 생겨요. 어떤 단계와 그 앞 단계들이 바뀌지 않았다면 빌더가 예전 층을 다시 써요. 그래서 느린 에셋 다운로드(4단계)를 `COPY web/` *앞에* 두었어요. 자바스크립트를 고쳐도 에셋을 다시 받지 않아요.

> **이 게임에서는:** 이미지 `localhost/escape:0.1.0` 하나가 **두 역할**을 해요. 환경변수 `ESCAPE_MODE`가 `lobby`(웹 + 상점 + 예약)인지 `room`(테마 하나, 게임 하나)인지 정해요.

## 5. Docker, Podman, containerd — 누가 무엇을 하나

이름에 "컨테이너"가 붙은 도구가 많은데, 일하는 층이 달라요.

```mermaid
flowchart LR
  U[나] --> P[Podman / Docker<br>이미지 빌드·실행·저장]
  K[kubelet<br>쿠버네티스 노드 에이전트] -->|CRI| CD[containerd<br>컨테이너 보관·실행]
  CD --> RC[runc<br>리눅스 프로세스 시작]
  P -. podman save → ctr import .-> CD
```

| 도구 | 층 | 여기서 쓰는 곳 |
|---|---|---|
| **Docker** | 개발자 도구: 빌드, 실행, compose | 스탠드얼론판 (`docker compose up`) |
| **Podman** | Docker와 호환, 백그라운드 데몬 없음, 리눅스에 흔히 기본 설치 | `kube-cp`에서 이미지 빌드 (`podman build`) |
| **containerd** | 모든 노드에서 쿠버네티스가 말을 거는 런타임 | 로비와 방 Pod 실행 |
| **ctr** | containerd 전용 명령줄 도구 | 이미지를 containerd에 넣기 |
| **CRI** | Container Runtime Interface — kubelet과 런타임 사이의 "플러그" | (자동) |
| **runc** | 가장 작은 부품: 격리된 리눅스 프로세스를 실제로 시작 | (자동) |

**왜 `podman save`와 `ctr import`를 쓰나요?** 보통은 이미지를 레지스트리에 올리고 모든 노드가 받아 가요. 이 실습에는 레지스트리가 없어서 `scripts/build-and-deploy.sh`가 손으로 옮겨요.

```bash
podman build -t localhost/escape:0.1.0 .                     # 빌드
podman save -o /tmp/escape-0.1.0.tar localhost/escape:0.1.0  # 이미지 → .tar 파일 하나
ctr -n k8s.io images import /tmp/escape-0.1.0.tar            # .tar → containerd (k8s.io = 쿠버네티스가 쓰는 공간)
scp /tmp/escape-0.1.0.tar root@kube-w1:/tmp/ && ssh root@kube-w1 ctr -n k8s.io images import ...   # 워커마다 같은 작업
```

이미지가 이미 노드에 있으니 Pod는 `imagePullPolicy: Never`("내려받으려고 하지 마")를 써요.

> **이 게임에서는:** 이미지가 있는 노드에는 라벨 `escape.io/image=ready`가 붙어요. 방 Pod는 이 라벨이 있는 노드에만 배치돼요([10번](#10-노드-고르기-라벨-셀렉터-어피니티-테인트)).

## 6. 왜 쿠버네티스인가?

Docker만으로는 컴퓨터 **한 대**에서 컨테이너를 돌려요. 컴퓨터가 여러 대, 컨테이너가 많아지면 누군가 이런 질문에 답해야 해요.

- 다음 컨테이너를 돌릴 여유가 있는 컴퓨터는?
- 컨테이너가 죽었는데 누가 다시 띄우지?
- 컨테이너는 계속 새 IP로 바뀌는데, 사용자는 어떻게 찾아가지?
- 컨테이너를 만들고 지울 권한은 누구에게?

**쿠버네티스**(줄여서 **K8s** — K와 s 사이 8글자)가 이 질문들에 답해요. **무엇을 원하는지**("로비 하나, 이 IP로 접속")만 알려 주면, 현실이 그와 같아질 때까지 계속 일해요. 이것을 **원하는 상태(desired state)** 또는 **선언형** 관리라고 해요.

```mermaid
flowchart LR
  D[원하는 상태<br>내가 쓴 YAML] --> C{컨트롤러<br>비교}
  A[실제 상태<br>지금 돌아가는 것] --> C
  C -->|다르면?| F[맞추기:<br>시작, 중지, 이동]
  F --> A
```

이 고리는 멈추지 않아요. 로비 Pod를 손으로 지워도, 몇 초 뒤 Deployment 컨트롤러가 새로 만들어요.

## 7. 쿠버네티스 클러스터의 구성 요소

**클러스터**는 여러 기계(**노드**)의 묶음이에요. 하나 이상이 **컨트롤 플레인**(두뇌)이고, 나머지는 **워커**(손발)예요.

```mermaid
flowchart TB
  subgraph CP["kube-cp — 컨트롤 플레인 (192.168.126.10)"]
    API[kube-apiserver<br>모든 요청의 정문]
    ETCD[(etcd<br>원하는 상태 데이터베이스)]
    SCH[kube-scheduler<br>새 Pod의 노드 결정]
    CM[controller-manager<br>맞추기 고리들]
    API <--> ETCD
    SCH --> API
    CM --> API
  end
  subgraph W1["kube-w1 — 워커 (.11)"]
    K1[kubelet] --> C1[containerd]
    P1[kube-proxy]
  end
  subgraph W2["kube-w2 — 워커 (.12)"]
    K2[kubelet] --> C2[containerd]
    P2[kube-proxy]
  end
  K1 --> API
  K2 --> API
  U[kubectl] --> API
```

| 부품 | 실행 위치 | 하는 일 |
|---|---|---|
| **kube-apiserver** | 컨트롤 플레인 | 클러스터로 들어가는 유일한 문. `kubectl`, kubelet, 컨트롤러가 모두 여기에 말을 걸어요 |
| **etcd** | 컨트롤 플레인 | 모든 오브젝트를 저장하는 작고 튼튼한 키-값 데이터베이스 |
| **kube-scheduler** | 컨트롤 플레인 | 노드가 정해지지 않은 새 Pod를 보고 가장 알맞은 노드를 골라요 |
| **kube-controller-manager** | 컨트롤 플레인 | 원하는 상태 = 실제 상태로 맞추는 컨트롤러들(Deployment, ReplicaSet, Node …)을 돌려요 |
| **kubelet** | 모든 노드 | 노드의 에이전트. 자기 노드의 Pod를 받아 containerd에게 실행을 맡겨요 |
| **kube-proxy** | 모든 노드 | Service IP가 알맞은 Pod로 가도록 네트워크 규칙을 만들어요 |
| **컨테이너 런타임** | 모든 노드 | 여기서는 containerd |
| **CNI 플러그인** | 모든 노드 | Pod에 IP를 주고 서로 연결해요 (Calico) |

직접 입력하게 될 도구:

- **kubeadm**은 클러스터를 만들어요. 컨트롤 플레인에서 `kubeadm init`, 워커에서 `kubeadm join`.
- **kubectl**은 리모컨이에요. `kubectl get pods`, `kubectl apply -f`, `kubectl logs`.
- **kubeconfig**(`~/.kube/config`)는 kubectl에게 API 서버 위치와 내가 누구인지 알려 주는 파일이에요. 여기서는 `kube-cp`에만 있어서, 워커에서 `kubectl`을 치면 실패해요([08 · 문제 해결](../../08-Troubleshooting/README/README.ko.md)).

> **이 게임에서는:** 클러스터는 [`cluster/`](../../../cluster/)의 스크립트로 만들어요 — Debian 13, 쿠버네티스 1.34, containerd, Calico, MetalLB.

## 8. 원하는 상태를 적기: YAML과 `kubectl apply`

쿠버네티스 오브젝트는 **YAML**로 써요. 들여쓰기한 `키: 값` 글이에요. 모든 오브젝트는 같은 네 부분으로 되어 있어요.

```yaml
apiVersion: apps/v1          # 이 종류를 정의한 API 버전
kind: Deployment             # 오브젝트 종류
metadata:                    # 이름, 네임스페이스, 라벨
  name: escape-lobby
  namespace: escape-system
spec:                        # 원하는 것 (원하는 상태)
  replicas: 1
  ...
```

`kubectl apply -f k8s/escape.yaml`은 파일 전체를 API 서버로 보내요. 여러 번 실행해도 안전해요. 달라진 것만 바뀌어요. 한 파일에 오브젝트 여러 개를 `---`로 나눠 넣을 수 있어요.

> **이 게임에서는:** 계속 남는 것들은 모두 파일 하나, [`k8s/escape.yaml`](../../../k8s/escape.yaml)에 있어요. 방 Pod는 이 파일에 **없어요**. 로비가 Python에서 그때그때 만들어요(`server/sessions.py`의 `_pod_manifest`).

## 9. 이 게임이 쓰는 쿠버네티스 오브젝트

### Namespace — 오브젝트를 담는 폴더

**Namespace**는 오브젝트를 묶고, 묶음별로 권한을 줄 수 있게 해요. 이름은 한 네임스페이스 안에서만 겹치지 않으면 돼요.

> **이 게임에서는:** `escape-system`에 로비가, `escape-rooms`에 방 Pod가 있어요. 모든 방을 정리하는 것도 명령 하나예요: `kubectl -n escape-rooms delete pod -l app=escape-room`.

### Pod — 쿠버네티스가 돌리는 가장 작은 단위

**Pod**는 IP 하나를 함께 쓰고 같은 노드에서 도는 컨테이너 하나 이상이에요. 보통 Pod 하나 = 컨테이너 하나.

- Pod는 **일회용**이에요. 죽으면 고치지 않고 새로 만들어요.
- Pod마다 CNI가 IP를 줘요(예: `10.244.1.23`).

> **이 게임에서는:** 예약할 때마다 `room-tower-3fa9c1` 같은 이름의 Pod가 생겨요. `restartPolicy: Never`(끝난 게임은 다시 시작하지 않음)이고, `activeDeadlineSeconds` = 제한 시간 + 30분이라서 잊힌 방은 스스로 사라져요.

### Deployment — "이 Pod를 N개 유지해 줘"

**Deployment**는 **ReplicaSet**을 관리하고, ReplicaSet은 요청한 수(**replicas**)만큼 Pod를 살려 두고 업데이트 때 교체해요.

> **이 게임에서는:** `escape-lobby`는 `replicas: 1`, `strategy: Recreate`예요. 진행 중인 게임을 로비 메모리에 두기 때문에 하나만 두고, *Recreate*는 새 로비를 띄우기 전에 옛 로비를 멈춰서 두 로비가 같은 저장 파일을 두고 다투지 않게 해요.

### Service — 변하지 않는 이름과 주소

Pod IP는 Pod가 새로 만들어질 때마다 바뀌어요. **Service**는 **라벨**로 고른 Pod 묶음에 변하지 않는 주소 하나를 주고, 트래픽을 나눠 줘요.

| 종류 | 접속 가능한 곳 | 흔한 쓰임 |
|---|---|---|
| `ClusterIP` (기본) | 클러스터 안에서만 | Pod끼리 |
| `NodePort` | `<아무 노드 IP>:30000–32767` | 빠른 테스트 |
| `LoadBalancer` | 실제 외부 IP | 클러스터 밖 사용자 |

> **이 게임에서는:** Service `escape`는 `type: LoadBalancer`이고, `app: escape-lobby` 라벨의 Pod를 골라 **80 → 8080**으로 이어요. MetalLB가 `192.168.126.100`을 줘요. 방 Pod에는 Service가 **없어요**. 로비만 Pod IP로 직접 방과 이야기해요.

### ConfigMap — 설정과 파일을 오브젝트로

**ConfigMap**은 글(설정, 작은 파일)을 저장하고 Pod 안에 파일로 붙일 수 있어요.

> **이 게임에서는:** 있어도 되고 없어도 되는 ConfigMap `escape-custom-themes`가 `/extra-themes`에 붙어요. 내가 만든 테마 JSON을 넣으면 로비에 나타나요([06 · 구성 → 사용자 테마](../../06-Configuration/05-Custom-Themes/README/README.ko.md)).

### ServiceAccount, Role, RoleBinding — [14번](#14-권한-serviceaccount와-rbac)에서 설명해요.

## 10. 노드 고르기: 라벨, 셀렉터, 어피니티, 테인트

**라벨**은 어떤 오브젝트에든 붙이는 `키=값` 꼬리표예요. **셀렉터**는 라벨로 오브젝트를 찾아요.

```bash
kubectl label node kube-w1 escape.io/image=ready
kubectl get nodes -L escape.io/image          # 그 라벨을 열로 보기
kubectl get pods -l app=escape-room           # 라벨로 고르기
```

Pod가 돌 곳을 정하는 방법, 단순한 것부터 유연한 것까지:

| 도구 | 뜻 | 이 게임에서는 |
|---|---|---|
| `nodeSelector` | "이 라벨이 정확히 있는 노드에만" | 로비: `kubernetes.io/hostname: kube-cp` (저장 파일이 그 노드에 있음) |
| **노드 어피니티** (required) | 같은 뜻인데 `In`, `NotIn`, `Exists` 같은 연산자 사용 | 방 Pod: `escape.io/image`가 `ready`인 노드에만 |
| **Pod 안티 어피니티** (preferred) | "이런 Pod 옆은 되도록 피해 줘" | 방 Pod는 방이 적은 노드를 선호(`weight: 50`) → 방이 흩어져요 |
| **테인트** (노드에) | "견딜 수 있는 Pod 말고는 오지 마" | 컨트롤 플레인에 `node-role.kubernetes.io/control-plane:NoSchedule` |
| **톨러레이션** (Pod에) | "그 테인트를 견딜게" | 로비와 방 Pod가 견뎌서 `kube-cp`에서도 돌 *수* 있어요 |

*required* 규칙은 반드시 맞아야 하고, 안 맞으면 Pod는 `Pending`에 머물러요. *preferred* 규칙은 가중치가 있는 바람이에요.

## 11. 상태와 자원: 프로브, 요청량, 제한량

**프로브**는 kubelet이 컨테이너를 점검하는 방법이에요.

| 프로브 | 질문 | 실패하면 |
|---|---|---|
| `readinessProbe` | "손님 받을 준비 됐어?" | 준비될 때까지 Service에서 빠져요 |
| `livenessProbe` | "아직 살아 있어?" | 컨테이너를 다시 시작해요 |
| `startupProbe` | "시작은 끝났어?" | (여기선 안 씀) |

> **이 게임에서는:** 로비는 `GET /api/health`에, 방 Pod는 1초마다 `GET /room/health`에 답해요. 로비는 `kubectl wait --for=condition=Ready`로 기다렸다가 플레이어를 들여보내요. 그래서 화면이 밝아지는 순간 방은 이미 준비돼 있어요.

**요청량(request)과 제한량(limit)**은 CPU와 메모리를 나타내요.

- **request** = Pod에게 보장되는 양. 스케줄러는 request가 들어갈 자리가 있는 노드에만 Pod를 놓아요.
- **limit** = 최대치. 메모리 limit을 넘으면 컨테이너가 죽어요(**OOMKilled**).
- CPU는 **밀리코어**로 세요. `1000m` = CPU 코어 1개, `20m` = 코어의 2%.

| Pod | CPU request | 메모리 request | 메모리 limit |
|---|---|---|---|
| 로비 | 100m | 96 Mi | 384 Mi |
| 방 하나 | 20m | 32 Mi | 128 Mi |

방이 이렇게 작은 건 규칙만 확인하기 때문이에요. 3D 그리기는 전부 플레이어의 브라우저에서 해요.

## 12. 네트워크: Pod IP, CNI, Service, LoadBalancer

이 실습에는 주소 대역이 세 개 있어요. 이 셋을 구분하는 게 여기서 가장 중요한 네트워크 개념이에요.

| 대역 | 쓰는 쪽 | 예 |
|---|---|---|
| `192.168.126.0/24` | VMware NAT 네트워크(**VMnet8**)의 VM들 | `kube-cp` = `.10`, 게임 = `.100` |
| `10.244.0.0/16` | **Pod IP** (Calico가 줌) | `10.244.1.23` |
| `10.96.0.0/12` | **Service ClusterIP** (가상) | `10.96.0.10` (DNS) |

**CNI와 Calico.** 쿠버네티스는 Pod를 직접 연결하지 않아요. **CNI 플러그인**(Container Network Interface)이 Pod마다 IP를 주고 노드 사이 트래픽을 이어 줘요. 우리는 **Calico**를 써요. CNI를 설치하기 전에는 모든 노드가 `NotReady`예요.

> [!IMPORTANT]
> Calico의 기본 Pod 대역 `192.168.0.0/16`은 우리 VM 네트워크 `192.168.126.0/24`를 **포함**해요. 두 네트워크가 같은 주소를 주장하면 라우팅이 망가져요. 그래서 `cluster/04-calico/prepare-calico.sh`가 이걸 `10.244.0.0/16`으로 바꿔요. `kubeadm init`에 준 `podSubnet`과 같은 값이에요.

**kube-proxy**는 모든 노드에 iptables 규칙을 만들어서 Service의 가상 IP를 실제 Pod IP로 바꿔 줘요.

**LoadBalancer와 MetalLB.** 클라우드(AWS, GCP …)에서는 `type: LoadBalancer`가 클라우드에 공인 IP를 달라고 해요. 우리 VM에는 클라우드가 없어서, 그냥 두면 Service가 영원히 `<pending>`이에요. **MetalLB**가 그 빈자리를 채워요.

1. MetalLB에게 VM 네트워크의 빈 주소 **풀**을 줘요: `192.168.126.100–120`.
2. LoadBalancer Service가 생기면 MetalLB가 풀에서 주소를 하나 골라요.
3. **L2 모드**에서는 노드 하나가 그 주소에 대한 **ARP** 질문에 답해요("`192.168.126.100`은 나야!"). 그래서 Windows 브라우저의 트래픽이 클러스터에 닿아요.

```mermaid
sequenceDiagram
  participant B as Windows 브라우저
  participant N as 노드 하나 (MetalLB speaker)
  participant S as Service escape
  participant L as 로비 Pod 10.244.x.x:8080
  participant R as 방 Pod 10.244.y.y:8080
  B->>N: ARP: 192.168.126.100 누구야?
  N-->>B: 나야 (이 노드의 MAC)
  B->>N: GET http://192.168.126.100/
  N->>S: kube-proxy 규칙
  S->>L: 포트 80 → 8080
  B->>L: POST /api/run/unlock (자물쇠 열기)
  L->>R: POST http://10.244.y.y:8080/room/unlock
  R-->>L: 결과
  L-->>B: 결과
```

**서비스 링크.** 쿠버네티스는 기본으로 같은 네임스페이스의 모든 Service를 `ESCAPE_PORT=tcp://10.96.x.x:80` 같은 환경변수로 컨테이너마다 넣어 줘요. 우리 앱도 `ESCAPE_*` 변수를 읽기 때문에 이름이 `escape`인 Service가 앱을 망가뜨렸어요. 그래서 우리 Pod는 모두 `enableServiceLinks: false`를 써요([08 · 문제 해결](../../08-Troubleshooting/README/README.ko.md)).

## 13. 저장소: 진행 기록은 어디에

컨테이너 안에 쓴 파일은 컨테이너와 함께 사라져요. 데이터를 남기려면 **볼륨**을 붙여요.

| 볼륨 종류 | 뜻 | 이 게임에서는 |
|---|---|---|
| `hostPath` | 노드 자체의 폴더 | `kube-cp`의 `/var/lib/escape` → 로비의 `/save` (플레이어 프로필) |
| `configMap` | ConfigMap의 파일 | 사용자 테마를 `/extra-themes`에 |
| `persistentVolumeClaim` | 저장 시스템에서 받은 공간 | (안 씀 — 실습에는 노드 폴더 하나로 충분) |

`hostPath`는 노드 하나에 묶여 있어서 로비를 `nodeSelector`로 `kube-cp`에 고정했어요. 방 Pod는 **파일을 남기지 않아요**. 게임이 끝나면 로비가 결과를 플레이어 프로필에 써요.

## 14. 권한: ServiceAccount와 RBAC

API 서버와 이야기하는 Pod에게는 신분과 권한이 필요해요.

- **ServiceAccount**는 Pod용 신분이에요. 토큰이 Pod 안에 자동으로 붙고, Pod 안의 `kubectl`이 그걸 써요.
- **RBAC**(Role-Based Access Control, 역할 기반 접근 제어)는 그 신분이 무엇을 할 수 있는지 정해요.
  - **Role**은 **한 네임스페이스 안에서** `resources`에 허용된 `verbs`를 적어요.
  - **RoleBinding**은 그 Role을 ServiceAccount(또는 사용자)에게 줘요.

> **이 게임에서는:** ServiceAccount `escape-game`(`escape-system`에 있음)이 `escape-rooms`의 Role `escape-room-manager`에 묶여 있어요. 허용된 건 `pods`에 대한 `create, get, list, watch, delete, patch`뿐이에요. 로비는 다른 건 아무것도 건드릴 수 없어요. Service도, Secret도, 다른 네임스페이스도요. 이걸 **최소 권한 원칙**이라고 해요.

```bash
kubectl auth can-i create pods -n escape-rooms --as=system:serviceaccount:escape-system:escape-game   # yes
kubectl auth can-i delete pods -n kube-system  --as=system:serviceaccount:escape-system:escape-game   # no
```

## 15. 한 장의 지도로 보기

```mermaid
flowchart TB
  subgraph NET["VMware NAT · 192.168.126.0/24"]
    WIN[Windows 브라우저]
    subgraph CL["쿠버네티스 클러스터"]
      MLB[[MetalLB<br>192.168.126.100]]
      subgraph SYS["namespace escape-system"]
        SVC[Service escape<br>LoadBalancer 80→8080]
        DEP[Deployment escape-lobby<br>replicas 1]
        LOB[로비 Pod<br>ServiceAccount escape-game]
        HP[(hostPath<br>/var/lib/escape)]
        CMAP[(ConfigMap<br>escape-custom-themes)]
      end
      subgraph RMS["namespace escape-rooms"]
        R1[Pod room-tower-…]
        R2[Pod room-rose-…]
      end
      RB{{Role + RoleBinding<br>pods만}}
      API[kube-apiserver]
    end
  end
  WIN --> MLB --> SVC --> LOB
  DEP --> LOB
  LOB --- HP
  LOB --- CMAP
  LOB -- kubectl apply/delete --> API
  RB -. 허용 .-> LOB
  API --> R1
  API --> R2
  LOB -- /api/run/* → /room/* --> R1
  LOB -- /api/run/* → /room/* --> R2
```

| 개념 | 파일 | 찾아볼 곳 |
|---|---|---|
| 이미지, 층 | [`Dockerfile`](../../../Dockerfile) | `FROM`, `RUN fetch_assets.py`, `CMD` |
| Namespace, RBAC, Deployment, Service | [`k8s/escape.yaml`](../../../k8s/escape.yaml) | `kind:` 줄 |
| 방 Pod 명세 (어피니티, 프로브, 제한, 기한) | [`server/sessions.py`](../../../server/sessions.py) | `_pod_manifest` |
| 방 Pod 만들기 / 기다리기 / 지우기 | [`server/sessions.py`](../../../server/sessions.py) | `_start_pod`, `end_session` |
| 빌드 → 가져오기 → 라벨 → 배포 | [`scripts/build-and-deploy.sh`](../../../scripts/build-and-deploy.sh) | `[1/6]` … `[6/6]` |
| 클러스터 구축 | [`cluster/`](../../../cluster/) | `01-node-prep` … `06-test` |

## 16. 용어 사전

| 용어 | 짧은 뜻 |
|---|---|
| **클러스터** | 쿠버네티스가 하나처럼 관리하는 기계들 |
| **노드** | 클러스터의 기계 한 대 (여기선 VM) |
| **컨트롤 플레인** | API 서버, etcd, 스케줄러, 컨트롤러가 도는 노드 |
| **워커** | 앱 Pod가 도는 노드 |
| **Pod** | 쿠버네티스가 돌리는 가장 작은 단위: IP 하나를 쓰는 컨테이너 한 개 이상 |
| **Deployment / ReplicaSet** | Pod를 N개 유지하고 업데이트해요 |
| **Service** | Pod 묶음 앞의 변하지 않는 주소 |
| **Namespace** | 오브젝트를 담는 폴더 |
| **라벨 / 셀렉터** | 오브젝트의 꼬리표 / 꼬리표로 찾기 |
| **테인트 / 톨러레이션** | 노드의 "오지 마" 표시 / 그걸 무시해도 된다는 허락 |
| **어피니티** | Pod가 돌기를 원하거나 돌아야 하는 곳의 규칙 |
| **프로브** | kubelet이 하는 상태 점검 |
| **CNI** | Pod에 네트워크 주소를 주는 플러그인 (Calico) |
| **MetalLB** | 베어메탈·VM 클러스터에서 LoadBalancer Service에 실제 IP를 줌 |
| **ARP** | 로컬 네트워크의 "이 IP 누구야?" 질문 |
| **RBAC** | 누가 무엇을 할 수 있는지에 대한 규칙 |
| **kubeadm / kubectl / kubelet** | 클러스터 만들기 / 리모컨 / 노드 에이전트 |
| **containerd / ctr** | 노드마다 있는 컨테이너 런타임 / 그 명령줄 도구 |
| **OOMKilled** | 메모리 limit을 넘겨서 멈춘 컨테이너 |
| **원하는 상태** | YAML에 선언한 것. 쿠버네티스가 현실을 거기에 맞춰요 |

## 17. 더 알아보기

- 쿠버네티스 문서 — 개념: https://kubernetes.io/ko/docs/concepts/
- kubeadm: https://kubernetes.io/ko/docs/setup/production-environment/tools/kubeadm/
- Calico: https://docs.tigera.io/calico/latest/about/
- MetalLB — 개념과 L2 모드: https://metallb.universe.tf/concepts/
- containerd: https://containerd.io/docs/
- Podman: https://docs.podman.io/

---

다음: [05 · 구조 →](../../05-Architecture/README/README.ko.md)
