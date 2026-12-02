# 문서

[English](../README.md) | **한국어** | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← 프로젝트 README로 돌아가기](../../README/README.ko.md)

문서는 두 갈래로 나뉘어 있어요. 나에게 맞는 쪽만 보면 되고, 둘 다 볼 필요는 없어요.

```mermaid
flowchart LR
  S([여기서 시작]) --> P{무엇을 하고 싶나요?}
  P -- "게임만 즐기기" --> G1[01 시작하기] --> G2[02 플레이 방법] --> G3[03 게임 가이드]
  P -- "쿠버네티스 / Docker로 돌리기" --> K1[04 개념] --> K2[05 구조] --> K3[06 구성] --> K4[07 세션]
  G3 -.-> T[08 문제 해결]
  K4 -.-> T
  T -.-> R[09 참고 자료]
```

## 🎮 A 갈래 — 게임만 즐기기

| | 섹션 | 내용 |
|---|---|---|
| 1 | [01 · 시작하기](../01-Get-Started/README/README.ko.md) | 어떤 판을 고를지(웹, Windows `.exe`, 스탠드얼론), 필요한 것, 설치, 같은 네트워크 협동, 저장 위치, 업데이트와 삭제 |
| 2 | [02 · 플레이 방법](../02-How-to-Play/README/README.ko.md) | 조작, 화면 읽기, 조사, 아이템과 조합, 모든 자물쇠 종류, 힌트폰, 일지, 대화와 선택지, 엔딩과 등급, 협동, 로비(상점·캐릭터·업적·랭킹·설정) |
| 3 | [03 · 게임 가이드](../03-Game-Guide/README/README.ko.md) | 세계관과 테마 5개, 구역과 등장인물, 엔딩이 정해지는 방식, 업적 23개, 스포일러 없는 힌트, 전체 공략(접혀 있음) |

## ☸️ B 갈래 — 쿠버네티스 / Docker

| | 섹션 | 내용 |
|---|---|---|
| 4 | [04 · 개념](../04-Concepts/README/README.ko.md) | 쉬운 이론: 컨테이너와 VM, 이미지, Docker / Podman / containerd, 쿠버네티스 구성 요소, Pod, Deployment, Service, Namespace, RBAC, CNI, LoadBalancer, 라벨과 어피니티, 프로브 — 그리고 이 게임에서 각각을 어디에 썼는지 |
| 5 | [05 · 구조](../05-Architecture/README/README.ko.md) | 게임이 만들어진 방식: 역할이 둘인 이미지 하나, 로비와 방 Pod, 요청 흐름, 협동 동기화, 웹판 오프라인 엔진, Windows 앱 |
| 6 | [06 · 구성](../06-Configuration/README/README.ko.md) | 단계별: 클러스터 구축 → 게임 배포 → 워커의 방 Pod → Docker / 스탠드얼론 → 사용자 테마 → 모든 설정값 |
| 7 | [07 · 세션](../07-Sessions/README/README.ko.md) | 예약부터 정리까지 게임 세션 하나의 흐름, 방 Pod 수명, 협동, 저장 — 그리고 이 프로젝트를 만든 개발 기록 |

## 🧰 공통

| | 섹션 | 내용 |
|---|---|---|
| 8 | [08 · 문제 해결](../08-Troubleshooting/README/README.ko.md) | 만들고 플레이하면서 실제로 겪은 문제, 스크린샷과 해결 방법 |
| 9 | [09 · 참고 자료](../09-Reference/README/README.ko.md) | 레포의 모든 스크립트와 파일, HTTP API, 테마 JSON 형식, 릴리즈 파일과 체크섬 |

## 다운로드

| 릴리즈 | 파일 |
|---|---|
| [🎮 Play v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0) | [`OnceUponAnEscape-v0.1.0.exe`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe) · [`ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) · `SHA256SUMS.txt` |
| [☸️ Kubernetes v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/k8s-v0.1.0) | [`ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip) · `SHA256SUMS.txt` |
| 🌐 웹판 | https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/ |

같은 파일을 레포의 [`release/v0.1.0/`](../../release/v0.1.0/)에도 올려 두었어요.

## 표기 규칙

- 쿠버네티스 명령은 따로 적혀 있지 않으면 **`kube-cp`에서 root로** 실행해요.
- 스크린샷의 **빨간 네모**가 봐야 할 곳이에요.
- `192.168.126.x` 주소는 제작자 PC의 VMware NAT 대역이에요. 여러분 대역으로 바꾸세요 — [확인 방법](../06-Configuration/01-Cluster-Setup/README/README.ko.md#먼저-대역-확인하기).
- **NOTE / TIP / IMPORTANT / WARNING** 상자는 그 아래 명령을 실행하기 전에 읽어 두세요.
