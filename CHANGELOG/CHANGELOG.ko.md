# 변경 기록

[English](CHANGELOG.md) | **한국어** | [日本語](CHANGELOG.ja.md) | [简体中文](CHANGELOG.zh-CN.md) | [Español](CHANGELOG.es.md) | [Français](CHANGELOG.fr.md)

눈에 띄는 변경은 모두 여기에 적어요. 형식은 [Keep a Changelog](https://keepachangelog.com/ko/1.1.0/)를, 버전은 [유의적 버전](https://semver.org/lang/ko/)을 따라요. 한 버전은 두 릴리즈로 나와요: **🎮 Play**(태그 `play-vX.Y.Z`)와 **☸️ Kubernetes**(태그 `k8s-vX.Y.Z`).

## [Unreleased]

### 계획

- 테마 이야기 글을 日本語, 简体中文, Español, Français로 (메뉴는 이미 번역됨).
- 코드 서명된 Windows 앱.
- 세션을 외부 저장소에 두고 로비를 여러 개 띄우기.
- 테마 추가.

## [0.1.0] - 2026-12-03 — Play v0.1.0 · Kubernetes v0.1.0

첫 공개 릴리즈. 링크: [🎮 Play v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0) · [☸️ Kubernetes v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/k8s-v0.1.0) · [웹판](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/)

### 추가 — 게임

- **동화 테마 5개, 테마마다 구역 4개**: *높은 탑의 소녀*, *장미와 야수의 성*, *과자집의 마녀*(호러), *거울 속의 왕비*, *자정의 무도회*(보스전이 있는 피날레).
- **이야기**: 첫 컷신, 구역 사이 장면 전환, 일기와 편지 21개, 말을 걸 수 있는 등장인물, 결과가 있는 선택, **테마마다 엔딩 3개**(진 / 노멀 / 배드).
- 대사 위 **화자 초상화**(왼쪽은 나, 오른쪽은 상대), 대사 기록, 요약과 함께 건너뛰기, 자동 넘김.
- **방탈출 장치**: 숫자·글자·방향 자물쇠, 여러 단계 퍼즐 상자, 거울 글씨, 빛줄기를 반사하는 돌아가는 거울 3개, 자외선 글씨, 아이템 조합(`Tab`), 열쇠와 도구, 기호 보스전.
- 단서에 적힌 힌트 코드로 쓰는 **힌트폰**(코드마다 2단계, 게임마다 힌트 3번), **자물쇠 도움** 옵션, 단서 ↔ 자물쇠 기호.
- **3D 물건 뷰어**: 작은 물건을 돌려서 뒷면의 단서 찾기.
- **실사 같은 화면**: Poly Haven의 CC0 실사 스캔 모델, PBR 텍스처, HDRI 조명, 실시간 그림자, 앰비언트 오클루전, 윤곽선 강조, 빛 번짐, SMAA, 먼지 입자, WebAudio로 만든 방 분위기 소리와 효과음.
- **애니메이션**: 자물쇠, 문, 서랍, 상자, 인벤토리로 날아오는 아이템, 초점 확대, 사건마다 조명 깜빡임과 화면 흔들림.
- **진행**: 닉네임 프로필, 코인, S–F 등급, 최고 기록, 랭킹, 칭호와 꾸미기를 주는 **업적 23개**.
- **캐릭터 꾸미기**: 피부, 머리 모양과 색, 눈 색, 의상, 장갑, 랜턴 색, 칭호 — 회전하는 3D 미리보기.
- **상점**: 힌트권, 모래시계, 돋보기, UV 손전등, 테마 지도, 테마 이용권, 꾸미기.
- 첫 게임의 **튜토리얼**(7단계)과 `F1` **도움말**.
- 4글자 참가 코드로 최대 4명 **협동**. 인벤토리·타이머·자물쇠 공유, 방 안에서 동료가 보여요.
- **UI 6개 언어**: English, 한국어, 日本語, 简体中文, Español, Français.

### 추가 — 쿠버네티스와 Docker

- **예약마다 방 Pod 하나**: 로비가 쿠버네티스 API로 `escape-rooms`에 전용 Pod를 만들고, readiness 프로브를 기다리고, 게임 동작을 넘겨주고, 마지막 플레이어가 나가면 지워요.
- `escape.io/image=ready` 라벨 노드에 배치, Pod 안티 어피니티로 분산, 톨러레이션으로 컨트롤 플레인도 허용.
- 최소 권한 RBAC: 로비의 ServiceAccount는 `escape-rooms`의 Pod만 관리할 수 있어요.
- Pod를 끄거나(`ESCAPE_SESSION_PODS=0`), 한도 `ESCAPE_MAX_ROOMS`에 닿거나, Pod가 실패하면 자동으로 메모리 안 방으로 대신.
- 정리 안전장치 3개: 게임 타이머, 리퍼 스레드, `activeDeadlineSeconds`.
- ConfigMap `escape-custom-themes`의 사용자 테마를 방 Pod에 통째로 전달, 예제 테마 `examples/custom-theme/lantern.json`.
- 로비 현황판: 돌고 있는 방, 노드, Pod IP.
- `cluster/01–06`: VMware Workstation에 노드 3대 kubeadm 클러스터를 만드는 스크립트(Debian 13, containerd, 쿠버네티스 1.34, Calico v3.31.5, MetalLB v0.14.8)와 테스트 앱.
- `scripts/build-and-deploy.sh`: Podman 빌드, containerd 가져오기, 워커 복사(`DISTRIBUTE=0`이면 건너뜀), 노드 라벨, 배포, 대기.

### 추가 — 판 나누기와 공개

- GitHub Pages의 **웹판**: 규칙은 브라우저에서(`offline.js`), 진행은 `localStorage`에.
- **Windows 앱**: 첫 실행 때 에셋을 받고 브라우저를 여는 `.exe` 하나(PyInstaller).
- **스탠드얼론판**: `start.bat` / `start.sh` / `docker compose`.
- 6개 언어 문서: 시작하기, 플레이 방법, 게임 가이드, 개념, 구조, 구성, 세션, 스크린샷이 있는 문제 해결, 참고 자료.
- 6개 언어 이슈 양식과 이슈 가이드, 보안 정책, 기여 안내.
- GitHub Actions: Pages 배포, 체크섬이 붙은 두 가지 판 릴리즈, 개인정보 검사.

### 변경

- 프로토타입 *ORBIT: Escape the Loop*(테마마다 방 하나)로 시작해서, 동화 테마와 테마마다 구역 4개를 가진 *ONCE UPON AN ESCAPE*로 다시 설계. 이름을 `orbit-*`에서 `escape-*`로.
- 완전한 1인칭: 손을 없애고 손전등 빛을 머리 위로.
- 영어 단어에 기대던 퍼즐을 숫자나 기호로 바꿔서, 어느 언어로든 풀 수 있게.
- 클러스터 스크립트 출력을 영어로(VM 콘솔이 한글을 못 그림).

### 수정

- 나쁜 선택 때문에 진 엔딩이 막히던 문제 — 효과 없는 선택은 기록하지 않고, 되돌릴 수 없는 선택에 🔒 표시, 모든 테마에 나쁜 선택을 되돌리는 대화 추가.
- 2구역에서 1구역으로 돌아오면 책상 안에 갇히던 문제 — 도착 지점과 바닥 문을 옮기고, 이동 중 겹침에서 빠져나오도록(`nearestFree`).
- 가구 위에 떠 있는 물건, 겹친 중복 모델.
- 너무 밝은 손과 손전등 빛.
- 닫힌 자물쇠 창의 키보드 핸들러가 계속 반응하던 문제, `Esc` 핸들러가 쌓이던 문제.
- 협동에서 한 명이 나가면 모두의 게임이 끝나던 문제 — 이제 나간 사람만 포기로 기록.
- 오류 뒤 리퍼 스레드가 멈출 수 있던 문제.
- 일부 상태 코드에서 요청 로그가 충돌하던 문제.
- ASCII가 아닌 닉네임의 Pod 라벨이 거부되던 문제 — 플레이어 라벨을 해시로.
- 이미지 빌드의 `COPY web/`이 에셋 목록을 덮어쓰던 문제.
- 쿠버네티스 서비스 링크 변수 때문의 `ValueError` — `enableServiceLinks: false`.
- Debian에서 Pod가 `ContainerCreating`에 멈추던 문제 — containerd CNI `bin_dir`을 `/opt/cni/bin`으로.
- ISO로 설치한 VM에서 `apt update`가 실패하던 문제 — `cdrom` 소스를 끄고 미러 추가.
- 퍼즐 상자의 `glow` 함수가 지역 변수에 가려지던 문제, 공유 금색 재질의 색이 바뀌던 문제.

### 알려진 문제

- 日本語, 简体中文, Español, Français에서는 테마 이야기 글이 영어로 나와요.
- `.exe`가 코드 서명되지 않아서 SmartScreen이 한 번 물어봐요.
- 로비가 재시작되면 진행 중인 게임이 사라져요(세션이 메모리에 있음).
- 웹판에는 협동이 없어요.

[Unreleased]: https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/compare/play-v0.1.0...HEAD
[0.1.0]: https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0
