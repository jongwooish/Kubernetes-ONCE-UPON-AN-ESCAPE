# 06 · 구성

[English](../README.md) | **한국어** | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← 문서 목차](../../README/README.ko.md) · 이전: [05 · 구조](../../05-Architecture/README/README.ko.md) · 다음: [07 · 세션 →](../../07-Sessions/README/README.ko.md)

게임을 직접 돌리는 단계별 안내예요. 길을 고르세요.

```mermaid
flowchart LR
  A{어떻게 돌릴까요?} -- "쿠버네티스 클러스터<br>(K8s 공부)" --> C1[01 클러스터 구축] --> C2[02 게임 배포] --> C3[03 방과 확장]
  A -- "Docker / Podman<br>컴퓨터 한 대" --> D[04 Docker와 스탠드얼론]
  C3 --> T[05 사용자 테마]
  D --> T
  T --> S[06 설정값 참고]
```

| | 안내 | 시간 | 하게 될 일 |
|---|---|---|---|
| 1 | [01 · 클러스터 구축](../01-Cluster-Setup/README/README.ko.md) | 60–90분 | VMware Workstation에 노드 3대 kubeadm 클러스터 만들기: Debian 13, containerd, 쿠버네티스 1.34, Calico, MetalLB |
| 2 | [02 · 게임 배포](../02-Deploy-Game/README/README.ko.md) | 10–20분 | 이미지를 빌드해서 모든 노드에 복사하고, 로비를 배포하고, `http://192.168.126.100/` 접속 |
| 3 | [03 · 방과 확장](../03-Rooms-and-Scaling/README/README.ko.md) | 15분 | 워커에 방 Pod가 뜨는 모습 보기, 한도 바꾸기, 협동 테스트, 정리 |
| 4 | [04 · Docker와 스탠드얼론](../04-Docker-Standalone/README/README.ko.md) | 5분 | 쿠버네티스 없이 같은 이미지를 Docker / Podman이나 Python으로 실행 |
| 5 | [05 · 사용자 테마](../05-Custom-Themes/README/README.ko.md) | 30분+ | 내 테마 JSON을 만들어 ConfigMap으로 불러오기 |
| 6 | [06 · 설정값 참고](../06-Settings-Reference/README/README.ko.md) | — | 모든 환경변수, 포트, 경로, 호스트마다 다른 값 |

## 필요한 것

| | 쿠버네티스 길 | Docker 길 |
|---|---|---|
| 호스트 PC | **VMware Workstation**이 있는 Windows 10/11 (Pro는 개인 용도 무료), RAM 16 GB 권장 | Docker나 Podman이 있는 아무 OS |
| VM | Debian 13 3대 ([01](../01-Cluster-Setup/README/README.ko.md#가상-머신-3대) 참고) | — |
| 인터넷 | 필요 (패키지, 컨테이너 이미지, 3D 에셋) | 필요 |
| 릴리즈 파일 | [`ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip) | 같은 zip, 또는 [`…-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) |

## 쿠버네티스 zip 안에 든 것

```text
once-upon-an-escape/
├── cluster/        01-node-prep … 06-test — 클러스터 구축 스크립트
├── k8s/            escape.yaml — 네임스페이스, RBAC, 로비 Deployment, LoadBalancer Service
├── scripts/        build-and-deploy.sh, fetch_assets.py
├── examples/       custom-theme/lantern.json — 작은 사용자 테마 예제
├── server/ web/ data/
├── Dockerfile  .dockerignore
└── README.md
```

## 호스트마다 다른 값 — 먼저 바꾸세요

| 값 | 제작자 실습 환경 | 위치 |
|---|---|---|
| VM 대역 (VMnet8) | `192.168.126.0/24`, 게이트웨이 `.2` | `cluster/01-node-prep/hosts.add`, `interfaces.*` |
| 노드 IP | `.10` kube-cp, `.11` kube-w1, `.12` kube-w2 | 같은 파일 + `cluster/03-kubernetes/kubeadm-config.yaml` |
| MetalLB 풀 | `192.168.126.100-120` | `cluster/05-metallb/metallb-pool.yaml` |
| 게임 IP | `192.168.126.100` | `k8s/escape.yaml` (`metallb.universe.tf/loadBalancerIPs`) |
| 네트워크 인터페이스 | `ens33` | `cluster/01-node-prep/interfaces.*` |
| 로비 노드 | `kube-cp` | `k8s/escape.yaml` (`nodeSelector`) |

[내 대역 확인하는 방법 →](../01-Cluster-Setup/README/README.ko.md#먼저-대역-확인하기)

---

다음: [01 · 클러스터 구축 →](../01-Cluster-Setup/README/README.ko.md)
