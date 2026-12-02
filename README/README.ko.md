<div align="center">

# Kubernetes: ONCE UPON AN ESCAPE

**다섯 개의 동화, 다섯 개의 잠긴 방. 플레이어마다 전용 쿠버네티스 Pod 하나.**

브라우저로 즐기는 1인칭 3D 방탈출 게임이자, 그 뒤에서 돌아가는 실전 쿠버네티스 프로젝트입니다.

[English](../README.md) | **한국어** | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

![Release](https://img.shields.io/github/v/release/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE?style=for-the-badge&color=e8c77a) ![Kubernetes](https://img.shields.io/badge/Kubernetes-1.34-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white) ![Docker](https://img.shields.io/badge/Docker%20%2F%20Podman-2496ED?style=for-the-badge&logo=docker&logoColor=white) ![three.js](https://img.shields.io/badge/three.js-r170-000000?style=for-the-badge&logo=threedotjs&logoColor=white) ![Python](https://img.shields.io/badge/Python-stdlib%20only-3776AB?style=for-the-badge&logo=python&logoColor=white) ![Languages](https://img.shields.io/badge/UI-6%20languages-8A2BE2?style=for-the-badge) [![License: MIT](https://img.shields.io/badge/License-MIT-2ea44f?style=for-the-badge)](../LICENSE)

[▶ 브라우저에서 바로 플레이](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/) · [다운로드](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases) · [문서](../docs/README/README.ko.md) · [변경 기록](../CHANGELOG/CHANGELOG.ko.md) · [문제 신고](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)

[![브라우저에서 플레이](https://img.shields.io/badge/▶_브라우저에서_플레이-설치_없음-e8c77a?style=for-the-badge)](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/) [![Windows용 다운로드](https://img.shields.io/badge/⬇_Windows_.exe-Play_v0.1.0-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe) [![쿠버네티스판](https://img.shields.io/badge/☸_Kubernetes_zip-k8s_v0.1.0-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white)](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip)

<img src="../docs/images/title.jpg" width="880" alt="타이틀 화면">

</div>

> 💬 **버그를 찾았거나, 막혔거나, 아이디어가 있나요?** [이슈](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)를 남겨 주세요. 6개 언어 모두 괜찮아요. [문제 신고 방법](#문제-신고-방법)을 참고하세요.

## 목차

- [플레이 방법 고르기](#플레이-방법-고르기)
- [🎮 게임만 즐기기](#-게임만-즐기기)
- [☸️ 쿠버네티스 / 도커로 실행하기](#️-쿠버네티스--도커로-실행하기)
- [들어 있는 것](#들어-있는-것)
- [구조](#구조)
- [스크린샷](#스크린샷)
- [문서](#문서)
- [프로젝트 구성](#프로젝트-구성)
- [문제 신고 방법](#문제-신고-방법)
- [로드맵](#로드맵)
- [출처](#출처)
- [만든 사람](#만든-사람)

---

## 플레이 방법 고르기

| 이런 분은… | 이걸 쓰세요 | 필요한 것 |
|---|---|---|
| **지금 바로 플레이하고 싶다** | [▶ 웹판](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/) | 브라우저만. 설치 없음 |
| Windows에서 더블클릭 한 번으로 | [⬇ `OnceUponAnEscape-v0.1.0.exe`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe) | Windows 10/11 (64비트) |
| 같은 와이파이의 친구와 협동 | Windows 앱, 또는 [⬇ `…-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) | Windows 앱, Python 3.10 이상 **또는** Docker |
| 실제 워크로드로 쿠버네티스 공부 | [⬇ `…-k8s.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip) | kubeadm 클러스터 (구축 가이드 포함) |

스토리, 퍼즐, 엔딩, 업적은 어느 판이든 같습니다. *방이 어디서 돌아가는지*만 다릅니다. 어느 판이든 브라우저는 인터넷에 연결돼 있어야 해요(three.js와 글꼴을 CDN에서 불러와요).

모든 파일과 체크섬: [🎮 Play v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0) · [☸️ Kubernetes v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/k8s-v0.1.0)

## 🎮 게임만 즐기기

**1. 웹판 (추천)** — **https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/** 에 접속해 *입장하기*를 누르세요.
진행 기록은 그 브라우저에 저장됩니다. 웹판에서는 협동 모드를 쓸 수 없어요.

**2. Windows 앱** — [`OnceUponAnEscape-v0.1.0.exe`를 받아](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe) 더블클릭하세요. Python도 Docker도 설치도 필요 없는 파일 하나예요.
첫 실행 때 3D 에셋을 내려받고(몇 분), 브라우저가 자동으로 열립니다. 코드 서명이 없어서 *"Windows의 PC 보호"* 창이 뜨면 **추가 정보 → 실행**을 누르세요.

**3. 단독 실행판 (Linux / macOS / Docker)** — [`ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip)을 풀고

```bash
start.bat                         # Windows (더블클릭)
./start.sh                        # Linux / macOS
docker compose up -d --build      # 또는 Docker / Podman
```

친구는 `http://<내 PC IP>:8080/`에 접속해서, 내 방 화면 오른쪽 위의 **참가 코드 4자리**를 입력합니다.

조작: `WASD` 이동 · `Shift` 달리기 · `E`/클릭 조사 · `1~8` 아이템 들기 · `Tab` 조합 · `H` 힌트폰 · `J` 수첩 · `F1` 도움말 · `Esc` 일시정지.
자세한 안내: [docs/02-How-to-Play](../docs/02-How-to-Play/README/README.ko.md) · 스포일러 없는 힌트: [docs/03-Game-Guide](../docs/03-Game-Guide/README/README.ko.md)

## ☸️ 쿠버네티스 / 도커로 실행하기

플레이어가 테마를 예약할 때마다 로비가 쿠버네티스에 그 플레이어(또는 파티) 전용 **방 Pod**를 요청하고, 게임이 끝나면 지웁니다.

```bash
# 컨트롤 플레인 노드(kube-cp)에서 root 로
unzip ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip && cd once-upon-an-escape
sed -i 's/\r$//' scripts/*.sh                 # 파일이 Windows 를 거쳐 왔을 때만
./scripts/build-and-deploy.sh                  # DISTRIBUTE=0 이면 방을 kube-cp 에만 띄움
# → http://192.168.126.100/ 접속
```

| 단계 | 안내 |
|---|---|
| 0. 컨테이너나 쿠버네티스가 처음이라면 쉬운 이론부터 | [04 · 개념](../docs/04-Concepts/README/README.ko.md) · [05 · 구조](../docs/05-Architecture/README/README.ko.md) |
| 1. VMware에 3노드 kubeadm 클러스터 만들기 (Debian 13, Calico, MetalLB) | [01-Cluster-Setup](../docs/06-Configuration/01-Cluster-Setup/README/README.ko.md) |
| 2. 이미지 빌드와 게임 배포 | [02-Deploy-Game](../docs/06-Configuration/02-Deploy-Game/README/README.ko.md) |
| 3. 워커의 방 Pod, 협동, 한도, 사용자 테마 | [03-Rooms-and-Scaling](../docs/06-Configuration/03-Rooms-and-Scaling/README/README.ko.md) |
| 세션과 방 Pod의 동작 원리 | [07-Sessions](../docs/07-Sessions/README/README.ko.md) |

> [!IMPORTANT]
> `192.168.126.0/24`(게임 주소 `192.168.126.100`)는 **제작자 PC의 VMware NAT 대역**입니다. 여러분의 대역은 다를 가능성이 높아요. [01-Cluster-Setup](../docs/06-Configuration/01-Cluster-Setup/README/README.ko.md#먼저-대역-확인하기)을 먼저 보세요.

## 들어 있는 것

- **테마 5개 × 구역 4개** — 높은 탑의 소녀 · 장미와 야수의 성 · 과자집의 마녀(호러) · 거울 속의 왕비 · 자정의 무도회(보스전)
- **스토리** — 대사마다 화자 초상화, 모으는 일기와 편지, 결과가 남는 선택, **테마마다 엔딩 3종**(진·노멀·배드). 나쁜 선택도 언제든 만회할 수 있어요
- **진짜 방탈출 장치** — 숫자·알파벳·방향 자물쇠, 여러 단계 퍼즐 상자, 자외선 글씨, 회전 거울, 아이템 조합, 힌트 코드 힌트폰, 단서와 자물쇠의 짝 기호
- **그래픽과 소리** — Poly Haven의 CC0 실사 가구·PBR 재질·HDRI 조명, 실시간 그림자, 앰비언트 오클루전, 먼지, 구역별 환경음
- **진행** — 닉네임 프로필, 업적 23종과 칭호, 3D 미리보기 캐릭터 꾸미기, 상점, 랭킹
- **협동** — 참가 코드로 최대 4명이 같은 방 Pod에서
- **6개 언어** — English, 한국어, 日本語, 简体中文, Español, Français (v0.1.0의 테마 본문은 한국어·영어)

## 구조

```mermaid
flowchart LR
  B([브라우저]) -->|192.168.126.100| LB[MetalLB<br>LoadBalancer]
  LB --> L[escape-lobby Pod<br>escape-system]
  L -->|kubectl apply / delete| K[(쿠버네티스 API)]
  K --> R1[room-tower-xxxx Pod<br>escape-rooms]
  K --> R2[room-rose-yyyy Pod<br>escape-rooms]
  L -->|/room/* 중계| R1
  L -->|/room/* 중계| R2
  L --- S[(hostPath<br>/var/lib/escape)]
```

- **이미지 하나, 역할 둘** — `ESCAPE_MODE=lobby`(웹·상점·예약) 또는 `ESCAPE_MODE=room`(테마 하나, 게임 한 판).
- **정답은 브라우저로 가지 않음** — 자물쇠·힌트·엔딩은 서버에서 판정합니다.
- **쿠버네티스가 없어도 됨** — `ESCAPE_SESSION_PODS=0`이면 같은 프로세스 안에서 방이 돌아가고(단독판·Windows 앱), 웹판은 같은 규칙을 브라우저 안에서 돌립니다.

## 스크린샷

| 로비 | 스토리 |
|---|---|
| <img src="../docs/images/lobby-themes.jpg" width="430"> | <img src="../docs/images/intro-portraits.jpg" width="430"> |

더 많은 화면은 [docs/02-How-to-Play](../docs/02-How-to-Play/README/README.ko.md)에 있어요.

## 문서

| | |
|---|---|
| [01 · 시작하기](../docs/01-Get-Started/README/README.ko.md) | 판 고르기, 설치, 같은 네트워크 협동, 저장 |
| [02 · 플레이 방법](../docs/02-How-to-Play/README/README.ko.md) | 조작, 아이템, 자물쇠, 힌트, 대화, 엔딩, 협동, 로비 |
| [03 · 게임 가이드](../docs/03-Game-Guide/README/README.ko.md) | 테마, 등장인물, 엔딩, 업적, 힌트, 공략 |
| [04 · 개념](../docs/04-Concepts/README/README.ko.md) | 쉬운 이론: 컨테이너, 이미지, 쿠버네티스 오브젝트, CNI, LoadBalancer |
| [05 · 구조](../docs/05-Architecture/README/README.ko.md) | 로비와 방 Pod, 요청 흐름, 협동 동기화, 오프라인 엔진 |
| [06 · 구성](../docs/06-Configuration/README/README.ko.md) | 클러스터 구축 → 게임 배포 → 확장 → Docker → 사용자 테마 → 설정값 |
| [07 · 세션](../docs/07-Sessions/README/README.ko.md) | 예약부터 정리까지 게임 세션, 그리고 개발 기록 |
| [08 · 문제 해결](../docs/08-Troubleshooting/README/README.ko.md) | 만들면서 실제로 겪은 문제, 스크린샷 포함 |
| [09 · 참고 자료](../docs/09-Reference/README/README.ko.md) | 스크립트와 파일, HTTP API, 테마 JSON, 릴리즈 파일 |

## 프로젝트 구성

```text
Kubernetes-ONCE-UPON-AN-ESCAPE/
├── server/        ← 게임 서버 (파이썬 표준 라이브러리만): 로비, 방, 세션, 저장, 업적
├── web/           ← 브라우저 클라이언트: three.js 엔진, UI, 6개 언어, 웹판용 오프라인 엔진
├── data/themes/   ← 테마 5개 (tools/themes 로 생성)
├── k8s/           ← escape.yaml: 네임스페이스, RBAC, 로비 Deployment, LoadBalancer Service
├── cluster/       ← kubeadm 클러스터 구축 스크립트 01~06
├── scripts/       ← build-and-deploy.sh, fetch_assets.py (Poly Haven CC0 에셋)
├── standalone/    ← 단독판용 start.bat / start.sh / docker-compose.yml
├── desktop/       ← Windows .exe 시작 프로그램 (PyInstaller)
├── tools/         ← 웹판·릴리즈 빌더, 테마 생성기와 테스트
├── release/       ← v0.1.0 zip 파일과 체크섬
├── docs/          ← 6개 언어 문서
├── CHANGELOG/     ← 6개 언어 변경 기록
└── .github/       ← 이슈 양식과 가이드, Pages·릴리즈·개인정보 검사 워크플로
```

## 문제 신고 방법

1. [이슈 작성 가이드](../.github/issue-guide/ISSUE_GUIDE.ko.md)를 읽어 주세요 (2분, 6개 언어).
2. [08-Troubleshooting](../docs/08-Troubleshooting/README/README.ko.md)과 [기존 이슈](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues)를 먼저 확인하세요.
3. **[New issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)** 를 눌러 양식을 고르세요.

| 이런 경우 | 양식 |
|---|---|
| 플레이 중 무언가 고장남 (화면, 조작, 저장) | 🐞 게임 버그 |
| 퍼즐이 안 풀리거나 스토리·엔딩이 이상함 | 🧩 퍼즐·스토리 문제 |
| 빌드, 배포, 방 Pod, 클러스터, Docker, Windows 앱 | ☸️ 설치·쿠버네티스·도커 문제 |
| 아이디어, 새 테마, 번역 | 💡 아이디어·번역 |

판(웹 / Windows / 단독 / 쿠버네티스), 버전, 한 일, 기대한 결과, 실제 결과를 적어 주세요. 올리기 전에 **비밀번호, 토큰, 내부 IP는 지워 주세요**.

## 로드맵

- 테마 본문 日本語 / 简体中文 / Español / Français 번역
- 테마 추가 (빨간 모자, 눈의 여왕…)
- 브라우저 테마 편집기 (테마는 이미 ConfigMap으로 추가할 수 있어요)
- 로비용 Helm 차트와 HorizontalPodAutoscaler

## 출처

- **코드와 문서: [MIT 라이선스](../LICENSE)** © 2026 Jongwoo Yun. 외부 에셋은 아래 각자의 라이선스를 따라요.
- 이야기: 그림 형제, 페로, 보몽 부인의 동화 (퍼블릭 도메인). 퍼즐, 대사, 디자인은 모두 이 프로젝트의 창작물입니다.
- 3D 에셋: [Poly Haven](https://polyhaven.com) — CC0 1.0, 빌드할 때 내려받음.
- 엔진: [three.js](https://threejs.org) — MIT. 글꼴: Cinzel, Cormorant Garamond (SIL OFL), Google Fonts.

## 만든 사람

**Jongwoo Yun** — [@jongwooish](https://github.com/jongwooish)
네트워크·시스템 엔지니어링 · [SteamOS-Unattended](https://github.com/jongwooish/SteamOS-Unattended), [Claude-Squeeze](https://github.com/jongwooish/Claude-Squeeze)도 봐 주세요.
