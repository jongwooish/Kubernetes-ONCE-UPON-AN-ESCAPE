# 05 · 구조

[English](../README.md) | **한국어** | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← 문서 목차](../../README/README.ko.md) · 이전: [04 · 개념](../../04-Concepts/README/README.ko.md) · 다음: [06 · 구성 →](../../06-Configuration/README/README.ko.md)

게임이 어떻게 짜여 있는지 설명해요. 서버, 브라우저 화면, 테마 엔진, 그리고 같은 코드가 네 가지 판에서 도는 방식이에요.

## 목차

1. [설계 목표](#1-설계-목표)
2. [코드 하나, 판 넷](#2-코드-하나-판-넷)
3. [쿠버네티스판](#3-쿠버네티스판)
4. [서버 모듈](#4-서버-모듈)
5. [브라우저 모듈](#5-브라우저-모듈)
6. [자물쇠를 열 때 일어나는 일](#6-자물쇠를-열-때-일어나는-일)
7. [테마 예약](#7-테마-예약)
8. [협동 동기화](#8-협동-동기화)
9. [테마 엔진](#9-테마-엔진)
10. [정답을 숨기는 방법](#10-정답을-숨기는-방법)
11. [그래픽 파이프라인](#11-그래픽-파이프라인)
12. [웹판의 오프라인 엔진](#12-웹판의-오프라인-엔진)
13. [Windows 앱](#13-windows-앱)
14. [빌드와 릴리즈 파이프라인](#14-빌드와-릴리즈-파이프라인)

---

## 1. 설계 목표

| 목표 | 결정 |
|---|---|
| 어디서든 쉽게 실행 | Python **표준 라이브러리만** — `pip install`도, 프레임워크도 없음 |
| 진짜 쿠버네티스 워크로드 | 예약마다 쿠버네티스 API로 **진짜 Pod**를 만들고 지움 |
| 공정한 퍼즐 | 정답은 **서버에서 확인**. 브라우저는 정답을 받지 않음 |
| 예쁘지만 가볍게 | 3D 그리기는 **브라우저에서**(three.js). 서버는 규칙만 확인 |
| 어디서나 같은 게임 | 규칙 엔진 하나(`server/run.py`)를 로비·방 Pod·스탠드얼론·Windows 앱이 같이 씀. 웹판은 이걸 자바스크립트로 그대로 옮김 |
| 코드 없이 콘텐츠 추가 | 테마는 **JSON 데이터**. ConfigMap으로 테마를 더할 수 있음 |

## 2. 코드 하나, 판 넷

```mermaid
flowchart TB
  subgraph CODE["같은 레포"]
    S[server/*.py<br>규칙 + HTTP]
    W[web/<br>three.js 화면]
    D[data/themes/*.json]
  end
  CODE --> K8S["☸️ 쿠버네티스<br>로비 Pod + 방 Pod"]
  CODE --> SA["🐍 스탠드얼론<br>Python 프로세스 하나"]
  CODE --> EXE["🪟 Windows 앱<br>PyInstaller .exe"]
  CODE --> WEB["🌐 웹판<br>GitHub Pages, 서버 없음"]
```

| | 규칙이 도는 곳 | 방이 있는 곳 | 저장 | 협동 |
|---|---|---|---|---|
| ☸️ 쿠버네티스 | 로비 Pod + **예약마다 방 Pod 하나** | 네임스페이스 `escape-rooms` | `kube-cp`의 hostPath `/var/lib/escape` | ✅ |
| 🐍 스탠드얼론 | Python 프로세스 하나 | 메모리 안 (`ESCAPE_SESSION_PODS=0`) | `.save/` 또는 `./save/` | ✅ |
| 🪟 Windows 앱 | `.exe` 안의 Python 프로세스 하나 | 메모리 안 | `%LOCALAPPDATA%\OnceUponAnEscape\save` | ✅ |
| 🌐 웹 | 브라우저 (`web/js/offline.js`) | 페이지 안 | `localStorage` | — |

"방 Pod"와 "메모리 안"은 환경변수 하나로 바뀌어요. Pod 만들기에 실패하거나 `ESCAPE_MAX_ROOMS` 한도에 닿으면 로비가 **자동으로 메모리 안 방으로 대신 돌려요**. 그래서 플레이어가 거절당하는 일은 없어요.

## 3. 쿠버네티스판

```mermaid
flowchart LR
  B([브라우저]) -->|http://192.168.126.100| LB[MetalLB IP]
  LB --> SVC[Service escape :80]
  SVC --> L["escape-lobby Pod :8080<br>ESCAPE_MODE=lobby<br>웹 · 상점 · 예약 · 프로필"]
  L -->|kubectl apply / wait / delete| API[(쿠버네티스 API)]
  API --> R1["room-tower-a1b2c3<br>ESCAPE_MODE=room"]
  API --> R2["room-mirror-d4e5f6<br>ESCAPE_MODE=room"]
  L -->|POST /room/&lt;action&gt;| R1
  L -->|POST /room/&lt;action&gt;| R2
  L --- P[(/save<br>players/*.json)]
```

- **로비**는 웹 화면을 내주고, 플레이어 프로필을 보관하고, 상점을 운영하고, 진행 중인 세션 목록을 갖고 있어요.
- **방 Pod**는 `Run` 딱 하나(테마 하나, 게임 하나)만 돌려요. 디스크도, Service도 없어요.
- 브라우저는 로비하고만 이야기해요. 로비가 게임 동작을 알맞은 방 Pod의 IP로 넘겨줘요.

## 4. 서버 모듈

모두 [`server/`](../../../server/) 아래에 있어요. Python 약 1,300줄이에요.

| 파일 | 역할 |
|---|---|
| `main.py` | HTTP 서버(`ThreadingHTTPServer`). `web/`을 내주고, 로비 모드에선 `/api/*`, 방 모드에선 `/room/*`을 처리해요. `ESCAPE_ASSET_DIR`이 있으면 `/assets/`를 거기서 내줘요 |
| `sessions.py` | 예약. 방 Pod 만들기(`_pod_manifest`, `_start_pod`), 동작 전달(`action` → `_room_call`), 협동 참가 코드, 세션 끝내기, 잊힌 세션을 치우는 백그라운드 **리퍼**, 현황판(`rooms`) |
| `run.py` | **규칙 엔진.** `Run` 하나 = 게임 하나: 인벤토리, 열린 자물쇠, 플래그, 돌리는 장치, 힌트, 일기, 대화, 선택, 보스, 엔딩, 협동 위치, `rev` 카운터. `dispatch(action, body)`가 HTTP 동작을 메서드로 연결해요 |
| `store.py` | 플레이어 프로필(닉네임마다 JSON 하나): 코인, 상점, 꾸미기, 해금, 기록, 엔딩, 일기, 등급, 랭킹 |
| `achievements.py` | 업적 23개: 각각 `check(프로필, 상황)` 함수와 보상 |
| `themes.py` | `data/themes/*/theme.json`과 `/extra-themes`의 사용자 테마를 읽어요. `public()`은 테마를 브라우저로 보내기 전에 비밀을 모두 지워요 |

## 5. 브라우저 모듈

모두 [`web/js/`](../../../web/js/) 아래에 있어요. ES 모듈이라 빌드 단계가 없어요. three.js 0.170은 `index.html`의 import map으로 CDN에서 받아요.

| 파일 | 역할 |
|---|---|
| `main.js` | 게임 루프와 연결부: 로그인 → 로비 → 방, 입력, 타이머, 협동 폴링, 서버 결과 반영 |
| `api.js` | `X-Player` 헤더를 붙인 `fetch` 래퍼. 웹판에선 `offline.js`로 바뀌어요 |
| `offline.js` | 웹판용으로 `run.py` + `store.py` + `achievements.py`를 자바스크립트로 옮긴 것 |
| `world.js` | three.js 장면: 방, 조명, HDRI, 후처리, 충돌, 문, 카메라, 다른 플레이어 |
| `props.js` | 물건(책상, 궤짝, 거울 …)을 glTF 모델이나 기본 모양으로 만들고 애니메이션을 붙여요 |
| `assets.js` / `materials.js` | 내려받은 Poly Haven 모델, PBR 텍스처, HDRI를 읽어요. 없으면 절차적 재질로 대신해요 |
| `avatar.js` | 미리보기와 협동 동료용 3D 캐릭터 |
| `hud.js` | 게임 중 창: 조사, 3D 물건 뷰어, 자물쇠, 힌트폰, 일지, 알림 |
| `screens.js` | 타이틀, 로그인, 로비 탭, 상점, 캐릭터, 업적, 랭킹, 설정, 튜토리얼, 결과 |
| `story.js` / `portraits.js` | 컷신과 초상화(SVG)가 있는 대화 |
| `posters.js` | 테마 포스터 그림 |
| `sfx.js` | WebAudio로 만든 효과음과 방 분위기 소리(오디오 파일 없음) |
| `i18n.js` / `settings.js` | `web/i18n/*.json`의 6개 언어 문자열, `localStorage`의 설정 |

## 6. 자물쇠를 열 때 일어나는 일

```mermaid
sequenceDiagram
  autonumber
  participant B as 브라우저 (main.js)
  participant L as 로비 (sessions.action)
  participant R as 방 Pod (run.Run)
  B->>L: POST /api/run/unlock {obj:"chest", code:"0820"}<br>X-Player: <내 id>
  L->>L: 내 세션 찾기 → Pod IP
  L->>R: POST http://10.244.1.23:8080/room/unlock
  R->>R: 코드를 정리해서 정답과 비교
  R-->>L: {ok:true, effects:[{open:"chest"}, {reveal:"letter"}], state:{…, rev:42}}
  L-->>B: 같은 JSON
  B->>B: 열리는 애니메이션, 새 물건 표시, HUD 갱신
```

- 정답은 방 Pod 안에만 있어요. 브라우저는 코드가 맞았는지 *아닌지*만 알아요.
- 성공한 동작마다 **새 상태 전체**가 돌아오고 `rev`가 1 올라가요.

## 7. 테마 예약

```mermaid
sequenceDiagram
  autonumber
  participant B as 브라우저
  participant L as 로비
  participant K as 쿠버네티스 API
  participant R as 새 방 Pod
  B->>L: POST /api/book {theme:"tower", use:{hourglass:1}}
  L->>L: 테마가 열렸나? 방 수 < ESCAPE_MAX_ROOMS?
  L->>K: kubectl apply (Pod room-tower-xxxxxx)
  K->>R: escape.io/image=ready 노드에 배치, 컨테이너 시작
  L->>K: kubectl wait --for=condition=Ready (최대 90초)
  R-->>K: readiness /room/health OK
  L->>K: Pod IP 조회
  L-->>B: {ok, session:{mode:"pod", pod, node, code:"KQ7M"}, state}
  Note over B,R: … 플레이 …
  B->>L: POST /api/finish
  L->>R: 마지막 상태
  L->>L: store.finish → 코인, 등급, 엔딩, 업적
  L->>K: kubectl delete pod (기다리지 않음)
```

시간 초과, 리퍼, 협동 중 나가기까지 포함한 전체 생애주기는 [07 · 세션](../../07-Sessions/README/README.ko.md)에 있어요.

## 8. 협동 동기화

표준 라이브러리만 쓰기 위해, 협동은 WebSocket 대신 **폴링**을 써요.

| 타이머 | 주기 | 요청 | 목적 |
|---|---|---|---|
| `tick` | 250ms | (로컬) | 타이머 표시, 안내 |
| `sendPos` | 300ms | `POST /api/run/pos` | 내 위치를 보내고, 동료 위치·`rev`·상태·남은 시간을 받음 |
| `sync` | 5초 | `POST /api/run/state` | 안전장치로 전체 상태 받기 |

`pos` 응답의 `rev`가 **달라지면** 클라이언트가 바로 전체 상태를 받아요. 그래서 동료가 자물쇠를 열면 약 0.3초 안에 모두에게 보여요. 6초 동안 위치를 보내지 않은 동료는 화면에서 사라져요.

파티원은 모두 **`Run` 하나**(방 Pod 하나)를 같이 써요. 나가면 그 사람만 *중도 포기*로 기록되고, 마지막 사람이 나가면 Pod가 지워져요.

## 9. 테마 엔진

테마는 [`tools/themes/`](../../../tools/themes/)가 만든 JSON 파일([`data/themes/<id>/theme.json`](../../../data/themes/))이에요. 주요 부분:

| 키 | 내용 |
|---|---|
| `title`, `tagline`, `story`, `genre`, `difficulty`, `fear`, `activity`, `minutes`, `unlock`, `ticket_price` | 카드 정보 |
| `zones`, `rooms`, `spawn`, `palette`, `decor` | 구역 4개, 크기와 모습 |
| `objects` | 조사할 수 있는 모든 것: `inspect`, `take`, `lock`(또는 `lock.stages`), `use`, `talk`, `toggle`, `hidden` |
| `items`, `combos` | 인벤토리 아이템과 A + B → C 조합법 |
| `toggle_groups` | 돌리는 물건들의 조합으로 푸는 장치 |
| `speakers`, `intro`, `scenes`, `diaries`, `endings` | 이야기: 초상화, 컷신, 기록, `needs`가 붙은 엔딩 |
| `hints` | 힌트 코드 → 힌트 단계 목록 |
| `solution`, `expect_ending` | 자동 테스트가 쓰는 전체 풀이 경로 |

일어나는 일은 **효과(effect)** 목록으로 적어요.

| 효과 | 뜻 |
|---|---|
| `open` / `anim` | 물건 열기 / 애니메이션 재생 |
| `reveal` / `remove` | 숨은 물건 보이기 / 없애기 |
| `give` | 인벤토리에 아이템 넣기 |
| `flag` / `unflag` | 이야기 플래그 켜기 / 끄기 (선택, 엔딩) |
| `msg` | 메시지 표시 |
| `scene` / `event` | 컷신 재생 / 업적용 사건 기록 |
| `goto` | 플레이어 이동 (새 구역) |
| `fx` | 소리, 조명 깜빡임, 화면 흔들림 |
| `boss` | 보스전 시작 |
| `escape` | 출구 — 판을 끝내고 엔딩을 정해요 |

대화(`talk`)는 노드 목록이에요. 엔진은 `needs`를 만족하는 노드 중 가장 진행된 것을 골라요. 선택은 효과가 있을 때만 기록되기 때문에 *"아직은…"*은 다시 고를 수 있고, **만회 대화**(`unflag`)가 나쁜 선택을 되돌릴 수 있어요.

`tools/themes/test_v2.py`는 테마마다 `solution`을 진짜 엔진으로 끝까지 플레이해서 기대한 엔딩이 나오는지 확인하고, `check_space.py`는 물건이나 시작 위치가 가구와 겹치지 않는지 확인해요.

## 10. 정답을 숨기는 방법

테마를 브라우저로 보내기 전에 `themes.public()`이 지우는 것:

- 모든 자물쇠 `answer`(`stages` 안까지)와 `on_stage` 효과
- `hints`, `solution`, `toggle_groups`의 정답
- 장면과 대화의 **효과** (브라우저는 글은 보지만 무엇이 열리는지는 몰라요)

브라우저는 모든 걸 서버에 물어봐요. 웹판은 일부러 브라우저 안에서 규칙을 돌리기 때문에 마음먹으면 데이터를 읽을 수 있어요. 웹판은 편의를 위한 판이지 대회용이 아니에요.

## 11. 그래픽 파이프라인

```mermaid
flowchart LR
  A[Poly Haven CC0<br>모델 · 텍스처 · HDRI] -->|scripts/fetch_assets.py| I[web/assets/ph/*<br>+ index.json]
  I --> G[GLTFLoader / RGBELoader]
  G --> S[three.js 장면<br>PBR 재질, 그림자]
  S --> P[EffectComposer]
  P --> P1[GTAO<br>앰비언트 오클루전]
  P1 --> P2[Outline<br>윤곽선]
  P2 --> P3[UnrealBloom<br>빛 번짐]
  P3 --> P4[SMAA<br>안티에일리어싱]
  P4 --> O[화면]
```

- `fetch_assets.py`는 [`web/assets/manifest.json`](../../../web/assets/manifest.json)을 읽어요. 모델 61개(1k), 텍스처 16개(2k), HDRI 8개(1k). `index.json`에 **상대 경로**를 써서, 같은 파일이 `/` 아래, GitHub Pages 하위 경로, `.exe`에서 모두 동작해요.
- 물건은 레이캐스트로 표면에 붙여요. 그래서 책이 공중에 떠 있지 않고 탁자 위에 놓여요.
- **그래픽 품질**이 무거운 부분을 켜고 꺼요. *낮음* = 빛 번짐만, *보통* = + 조준한 물건의 금빛 윤곽선과 SMAA, *높음* = + 앰비언트 오클루전(GTAO)과 부드러운 실시간 그림자.
- 에셋이 없어도 게임은 막히지 않아요. 모든 물건에 기본 모양이 있어요.

## 12. 웹판의 오프라인 엔진

`tools/build_static.py`는 `web/`을 복사하고, 테마 데이터를 `data/themes/<id>.json`과 `index.json`으로 쓰고, `window.ESCAPE_STATIC = true`를 설정해요. 이 모드에서 `api.js`는 모든 요청을 `offline.js`의 `offlineCall()`로 보내요. 여기서 Python 서버와 같은 규칙을 돌리고 프로필은 `localStorage`에 저장해요.

Node.js 테스트가 `offline.js`로 다섯 테마를 모두 플레이해서 코인, 등급, 엔딩을 Python 서버와 비교해요. 결과는 같아요.

## 13. Windows 앱

[`desktop/launcher.py`](../../../desktop/launcher.py)를 PyInstaller가 `.exe` 하나로 묶어요.

1. `ESCAPE_SAVE_DIR`, `ESCAPE_ASSET_DIR`을 `%LOCALAPPDATA%\OnceUponAnEscape\…`로, `ESCAPE_SESSION_PODS=0`으로 설정해요.
2. 처음 실행할 때 `fetch_assets.py`로 3D 에셋을 그 폴더에 받아요.
3. 8080부터 빈 포트를 찾아 `server.main`을 시작해요.
4. 기본 브라우저를 열어요.

## 14. 빌드와 릴리즈 파이프라인

| 워크플로 | 실행 조건 | 하는 일 |
|---|---|---|
| [`pages.yml`](../../../.github/workflows/pages.yml) | `main`에 푸시 | `tools/build_static.py` → 웹판을 GitHub Pages에 배포 |
| [`release.yml`](../../../.github/workflows/release.yml) | 태그 `play-v*` | Windows에서 `.exe` + 스탠드얼론 zip 빌드 → 릴리즈 **🎮 Play** (`RELEASE_NOTES_PLAY.md`, `SHA256SUMS.txt`) |
| [`release.yml`](../../../.github/workflows/release.yml) | 태그 `k8s-v*` | 쿠버네티스 zip 빌드 → 릴리즈 **☸️ Kubernetes** (`RELEASE_NOTES_K8S.md`, `SHA256SUMS.txt`) |
| [`privacy-check.yml`](../../../.github/workflows/privacy-check.yml) | `main` 푸시 / PR | 키, 토큰, 개인 경로가 올라오면 실패 |

`tools/build_release.py`는 zip 두 개를 만들어요. zip마다 최상위 폴더가 하나씩 있고(`once-upon-an-escape/`, `once-upon-an-escape-standalone/`), zip 안에 zip은 없어요.

---

다음: [06 · 구성 →](../../06-Configuration/README/README.ko.md)
