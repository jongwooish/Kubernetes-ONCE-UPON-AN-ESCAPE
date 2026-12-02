# 09 · 참고 자료

[English](../README.md) | **한국어** | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← 문서 목차](../../README/README.ko.md) · 이전: [08 · 문제 해결](../../08-Troubleshooting/README/README.ko.md)

찾아보기용 표예요. 레포의 모든 파일, 모든 스크립트, HTTP API, 테스트, 릴리즈 파일.

## 목차

- [레포 지도](#레포-지도)
- [스크립트](#스크립트)
- [도구와 테스트](#도구와-테스트)
- [HTTP API](#http-api)
- [테마 데이터](#테마-데이터)
- [번역](#번역)
- [릴리즈 파일](#릴리즈-파일)
- [사용한 버전](#사용한-버전)

## 레포 지도

```text
Kubernetes-ONCE-UPON-AN-ESCAPE/
├── README.md, README/            6개 언어 프로젝트 README
├── CHANGELOG/                    6개 언어 변경 기록
├── Dockerfile, .dockerignore     게임 이미지 (로비 + 방)
├── server/                       Python 게임 서버 (표준 라이브러리만)
│   ├── main.py                   HTTP 서버, 경로, 정적 파일
│   ├── sessions.py               예약, 방 Pod, 협동, 리퍼
│   ├── run.py                    규칙 엔진 (게임 하나)
│   ├── store.py                  플레이어 프로필, 상점, 기록, 랭킹
│   ├── achievements.py           업적 23개
│   └── themes.py                 테마 읽기, 번역, 비밀 제거
├── web/                          브라우저 화면
│   ├── index.html                페이지, three.js import map
│   ├── css/style.css
│   ├── js/*.js                   ES 모듈 15개 (05 · 구조 참고)
│   ├── i18n/*.json               UI 문자열: en ko ja zh-CN es fr
│   └── assets/manifest.json      내려받을 Poly Haven 에셋 목록
├── data/themes/<id>/theme.json   테마 5개 (생성된 파일)
├── k8s/escape.yaml               네임스페이스, RBAC, 로비 Deployment, Service
├── cluster/01…06/                클러스터 구축 스크립트와 파일
├── scripts/                      build-and-deploy.sh, fetch_assets.py
├── standalone/                   start.bat, start.sh, docker-compose.yml, Dockerfile, README.md
├── desktop/launcher.py           Windows .exe 시작점
├── examples/custom-theme/        lantern.json — 작은 사용자 테마
├── tools/                        build_static.py, build_release.py, themes/ (생성기 + 테스트)
├── release/v0.1.0/               릴리즈 노트, zip, 체크섬
├── docs/                         이 문서
└── .github/                      워크플로, 이슈 양식, 이슈 가이드, 보안, 기여 안내
```

## 스크립트

| 스크립트 | 실행 위치 | 하는 일 |
|---|---|---|
| [`cluster/01-node-prep/prep-node.sh`](../../../cluster/01-node-prep/prep-node.sh) | 모든 노드 | apt 소스, 패키지, swap 끄기, 커널 모듈, sysctl, `/etc/hosts` |
| [`cluster/02-containerd/setup-containerd.sh`](../../../cluster/02-containerd/setup-containerd.sh) | 모든 노드 | `SystemdCgroup`과 CNI `bin_dir`을 맞춘 containerd |
| [`cluster/03-kubernetes/install-kubernetes.sh`](../../../cluster/03-kubernetes/install-kubernetes.sh) | 모든 노드 | kubeadm / kubelet / kubectl (고정), pause 이미지, 미리 받기, `/root/kubeadm-config.yaml` |
| [`cluster/04-calico/prepare-calico.sh`](../../../cluster/04-calico/prepare-calico.sh) | kube-cp | Pod 대역 `10.244.0.0/16`으로 바꾼 Calico 매니페스트 |
| [`scripts/build-and-deploy.sh`](../../../scripts/build-and-deploy.sh) | kube-cp | 빌드 → 가져오기 → 나눠 주기 → 라벨 → 배포 → 대기 |
| [`scripts/fetch_assets.py`](../../../scripts/fetch_assets.py) | 어디서든 | Poly Haven에서 CC0 모델, 텍스처, HDRI를 받고 `index.json` 작성 |
| [`standalone/start.sh`](../../../standalone/start.sh) / [`start.bat`](../../../standalone/start.bat) | 내 PC | 에셋을 한 번 받고, 서버 시작, 브라우저 열기 |
| [`desktop/launcher.py`](../../../desktop/launcher.py) | Windows (`.exe`로) | 사용자 폴더, 에셋, 빈 포트, 서버, 브라우저 |

## 도구와 테스트

| 명령 | 용도 |
|---|---|
| `python3 tools/themes/gen.py data/themes` | `theme_*.py`로 테마 JSON 5개 다시 만들기 |
| `python3 tools/themes/test_v2.py` | 테마마다 풀이를 엔진으로 끝까지 플레이. 엔딩, 데이터 무결성, 정답이 브라우저로 새지 않는지 확인 — `PROBLEMS: 0`이 나와야 해요 |
| `python3 tools/themes/check_space.py` | 시작·도착 지점이 가구 안에 있지 않은지, 문 앞이 막히지 않았는지 확인 — `SPACE PROBLEMS: 0`이 나와야 해요 |
| `python3 tools/build_static.py _site` | 웹판 빌드 (다운로드를 건너뛰려면 `--no-assets`) |
| `python3 tools/build_release.py dist` | 릴리즈 zip 2개 빌드 |

## HTTP API

응답은 모두 JSON이에요. 로비 모드 요청(`login`, `health` 제외)에는 `X-Player: <URL 인코딩한 플레이어 id>` 헤더가 필요해요. 모든 요청에 `?lang=<ko|en|ja|zh-CN|es|fr>`를 붙일 수 있어요.

### 로비 — GET

| 경로 | 돌려주는 것 |
|---|---|
| `/api/health` | `{"ok": true, "version": "0.1.0"}` |
| `/api/lobby` | 프로필, 테마 카드, 상점, 업적, 칭호, 현재 세션 |
| `/api/theme/<id>` | 정답·힌트·풀이·효과를 **뺀** 테마 |
| `/api/session` | `{"session": {theme, mode, pod, node, code, party, …}}` 또는 `null` |
| `/api/leaderboard` | 테마별 최고 기록과 종합 순위 |
| `/api/rooms` | 현황판: 돌고 있는 방 Pod(`name, theme, player, phase, node, ip`)와 메모리 안 방 |

### 로비 — POST

| 경로 | 본문 | 하는 일 |
|---|---|---|
| `/api/login` | `{"name": "Alice"}` | 프로필 만들기 또는 불러오기 → `{"ok", "pid", "new", "profile"}` |
| `/api/buy` | `{"item": "uv"}` 또는 `{"item": "ticket_candy"}` | 상점 아이템이나 테마 이용권 구매 |
| `/api/look` | `{"skin": 2, "hair": 1, "outfit": "…", "title": "novice", …}` | 캐릭터 바꾸기 |
| `/api/tutorial_done` | `{}` | 튜토리얼 본 것으로 표시 |
| `/api/reset` | `{}` | 이 프로필 초기화 |
| `/api/book` | `{"theme": "tower", "use": {"hourglass": 1}}` | 게임 시작 → `{"ok", "session", "state"}` |
| `/api/party/join` | `{"code": "KQ7M"}` | 협동 방 참가 |
| `/api/consume` | `{"kind": "hint_ticket"}` | 게임 중 소모품 사용 |
| `/api/finish` | `{}` | 게임 끝 → 코인, 등급, 엔딩, 업적 |
| `/api/run/<action>` | 아래 참고 | 방으로 전달 |

### 방 동작 (`/api/run/<action>` → `/room/<action>`)

| 동작 | 본문 | 돌려주는 것 |
|---|---|---|
| `state` | `{}` | 판 전체 상태 (`status, remaining, inventory, opened, revealed, flags, diaries, rev, …`) |
| `inspect` | `{"obj": "telescope"}` | 글, 힌트 코드, 기록, 주울 / 말 걸 / 돌릴 수 있는지 |
| `take` | `{"obj": "sheet"}` | `{"ok", "item"}` |
| `use` | `{"item": "brass_key", "obj": "wardrobe"}` | 효과 |
| `unlock` | `{"obj": "chest", "code": "0820", "assist": false}` | 효과, 또는 자물쇠 도움이 켜져 있으면 `{"ok": false, "reason": "wrong", "correct": 2}` |
| `combine` | `{"a": "bedsheet", "b": "silk_ribbon"}` | 새 아이템 |
| `toggle` | `{"obj": "mirror_a"}` | 새 방향, 묶음이 풀리면 효과 |
| `hint` | `{"code": "T1"}` | `{"level", "total", "text"}` |
| `consumable` | `{"kind": "hourglass"}` | 적용 |
| `talk` | `{"obj": "raven"}` | 대사와 선택지 |
| `choose` | `{"obj": "raven", "node": "r1", "choice": "free"}` | 대답과 효과 |
| `boss` | `{"code": "132"}` | 다음 라운드 또는 승리 |
| `boss_timeout` | `{}` | 벌칙 후 새 라운드 |
| `pos` | `{"x", "z", "yaw", "name", "look"}` | 다른 플레이어, `rev`, 상태, 남은 시간 |
| `abandon` | `{}` | 포기 |

방 Pod는 readiness 프로브용으로 `GET /room/health` → `{"ok": true, "theme": "<id>"}`에도 답해요.

예:

```bash
PID=alice
curl -s -X POST localhost:8080/api/login -d '{"name":"Alice"}'
curl -s -X POST -H "X-Player: $PID" localhost:8080/api/book -d '{"theme":"tower"}' | head -c 300
curl -s -X POST -H "X-Player: $PID" localhost:8080/api/run/inspect -d '{"obj":"telescope"}'
```

## 테마 데이터

형식은 [06-5 · 사용자 테마](../../06-Configuration/05-Custom-Themes/README/README.ko.md)에 항목별로 설명돼 있어요. 기본 테마 id: `tower`, `rose`, `candy`, `mirror`, `midnight`.

## 번역

| 무엇 | 어디 | 언어 |
|---|---|---|
| UI (메뉴, HUD, 메시지) | `web/i18n/*.json` — 키 306개, `tools/themes/ui_keys.py`에서 생성 | 6개 모두 |
| 테마 이야기 글 | `data/themes/*/theme.json` (생성된 파일) | v0.1.0은 한국어와 영어. 나머지는 영어로 대신 |
| 문서 | `README/`, `docs/**/README/`, `CHANGELOG/`, `.github/issue-guide/` | 6개 모두 |

테마 번역 추가하기: `gen.py`를 실행하면 생성기가 `tools/themes/i18n/<lang>.json` 파일(키 = 영어 문장 SHA-1의 앞 16진수 10자리, 아직 없음)로 ja / zh-CN / es / fr을 채워요. Pull Request 환영해요 — [CONTRIBUTING](../../../.github/CONTRIBUTING.md) 참고.

## 릴리즈 파일

| 릴리즈 | 파일 | 내용 |
|---|---|---|
| 🎮 Play v0.1.0 (`play-v0.1.0`) | `OnceUponAnEscape-v0.1.0.exe` | Windows 앱 (PyInstaller, 파일 하나) |
| | `ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip` | `once-upon-an-escape-standalone/` — Python 또는 Docker |
| | `SHA256SUMS.txt` | 체크섬 |
| ☸️ Kubernetes v0.1.0 (`k8s-v0.1.0`) | `ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip` | `once-upon-an-escape/` — 클러스터 스크립트, 매니페스트, 이미지 소스 |
| | `SHA256SUMS.txt` | 체크섬 |

같은 노트, zip, 체크섬을 [`release/v0.1.0/`](../../../release/v0.1.0/)에도 두었고, 파일 하나하나 볼 수 있게 zip마다 압축을 푼 사본도 함께 있어요.

다운로드 확인:

```bash
sha256sum -c SHA256SUMS.txt --ignore-missing          # Linux / macOS
```

```powershell
Get-FileHash .\ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip -Algorithm SHA256   # Windows
```

## 사용한 버전

| 구성 요소 | 버전 |
|---|---|
| Debian | 13 (trixie) |
| 쿠버네티스 (kubeadm, kubelet, kubectl) | 1.34 (1.34.13에서 테스트) |
| containerd | Debian 패키지 |
| Calico | v3.31.5 |
| MetalLB | v0.14.8 |
| Python (이미지) | 3.13-slim, 스탠드얼론은 3.10+ |
| three.js | 0.170.0 |
| 에셋 | Poly Haven, CC0 1.0 |

---

[↑ 문서 목차](../../README/README.ko.md)
