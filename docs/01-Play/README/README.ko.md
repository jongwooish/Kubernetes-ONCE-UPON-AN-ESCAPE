# 01 · 플레이

[English](../README.md) | **한국어** | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← 문서 목차](../../README/README.ko.md)

이 페이지에서는 쿠버네티스가 필요 없어요. 아래 방법 중 하나를 고르면 됩니다. 게임 내용은 모두 같아요.

| 에디션 | 설치 | 협동 | 진행 저장 위치 |
|---|---|---|---|
| [웹](#웹-에디션) | 없음 | — | 이 브라우저 |
| [Windows 앱](#windows-앱) | `.exe` 하나 다운로드 | ✅ 같은 네트워크 | `%LOCALAPPDATA%\OnceUponAnEscape\save` |
| [스탠드얼론](#스탠드얼론-에디션-python-또는-docker) | Python 3.10+ 또는 Docker | ✅ 같은 네트워크 | `.save/` (Python) · `./save/` (Docker) |

모든 에디션에서 **브라우저**는 인터넷에 연결돼 있어야 해요. three.js와 글꼴을 CDN에서 불러오기 때문이에요.

## 웹 에디션

1. **https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/** 를 엽니다.
2. 언어를 고르고 닉네임(2~16자)을 입력한 뒤 **입장**을 누릅니다.

규칙은 브라우저 안에서 돌아가고, 진행 상황도 브라우저에 저장돼요. 사이트 데이터를 지우면 초기화됩니다. 협동 플레이는 Windows 앱이나 스탠드얼론 에디션에서만 돼요.

## Windows 앱

1. **🎮 Play v0.1.0** 릴리즈에서 `OnceUponAnEscape-v0.1.0.exe`를 받습니다.
2. 더블클릭합니다. 처음 실행할 때 CC0 3D 에셋을 내려받고(몇 분 걸려요) 브라우저에서 `http://localhost:8080/`을 열어 줘요.
3. 플레이하는 동안 검은 콘솔 창은 열어 두세요. 창을 닫으면 종료됩니다.

> [!NOTE]
> 아직 코드 서명이 안 된 `.exe`예요. *"Windows의 PC 보호"* 창이 뜨면 **추가 정보 → 실행**을 누르세요.
> 8080 포트를 쓰고 있으면 다음 빈 포트를 골라 콘솔에 보여 줘요.

## 스탠드얼론 에디션 (Python 또는 Docker)

`ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip`을 풀고 아래처럼 실행합니다.

| OS | 실행 |
|---|---|
| Windows | `start.bat` 더블클릭 ([Python 3.10+](https://www.python.org/downloads/) 설치 시 **Add python.exe to PATH** 체크) |
| Linux / macOS | `./start.sh` (다른 포트는 `PORT=8090 ./start.sh`) |
| Docker / Podman | `docker compose up -d --build` |

추가로 설치할 Python 패키지는 없어요. 서버는 표준 라이브러리만 사용합니다.

## 같은 네트워크에서 협동 플레이

1. 호스트가 Windows 앱이나 스탠드얼론 에디션을 실행합니다.
2. 친구들은 `http://<호스트-IP>:8080/`에 접속해요(IP는 `ipconfig` / `ip a`로 확인). 호스트 방화벽에서 8080 포트를 허용하세요.
3. 호스트가 테마를 예약하면, 방 화면 오른쪽 위에 **참가 코드**(4글자)가 보여요.
4. 친구들은 **로비 → 테마 → 협동 참가**에 코드를 입력합니다. 최대 4명이 방, 인벤토리, 타이머를 함께 써요.

한 명이 나가도 나머지 사람의 방은 계속 진행돼요.

## 첫 게임

<img src="../images/lobby-themes.jpg" width="760" alt="로비">

- **테마** — *높은 탑의 소녀*와 *장미와 야수의 성*은 처음부터 열려 있어요. 나머지는 클리어하거나 상점의 이용권으로 열립니다.
- 테마를 누르면 구역, 엔딩, 브리핑을 볼 수 있어요. 가져갈 아이템을 고르고 **입장**하세요.

<img src="../images/theme-detail.jpg" width="760" alt="테마 상세">

첫 게임은 7단계 튜토리얼로 시작해요. 언제든 **F1**을 누르면 다시 볼 수 있어요.

## 조작법

| 키 | 동작 |
|---|---|
| `W A S D` / 방향키 | 이동 · `Shift` 달리기 |
| 마우스 | 둘러보기 |
| `E` / 왼쪽 클릭 | 조사, 대화, 든 아이템 사용, 열린 문 통과 |
| `1`–`8` | 아이템 들기 · `Q` 내려놓기 |
| `Tab` | 조합 모드: 아이템 A를 누르고 아이템 B를 누름 |
| `H` | 힌트폰 (단서에 적힌 힌트 코드 입력) |
| `J` | 일지 (찾은 일기와 편지) |
| `F1` | 도움말 · `Esc` 일시정지 |

## 로비

| | |
|---|---|
| <img src="../images/shop.jpg" width="420"><br>**상점** — 힌트 이용권, 모래시계, 돋보기, UV 손전등, 지도, 랜턴, 장갑, 의상 | <img src="../images/character.jpg" width="420"><br>**캐릭터** — 피부, 머리, 눈, 의상, 장갑, 랜턴, 칭호. 회전하는 3D 미리보기 |
| <img src="../images/achievements.jpg" width="420"><br>**업적** — 23개 업적, 황금 열쇠·칭호·꾸미기 보상 | <img src="../images/ranking.jpg" width="420"><br>**랭킹** — 전체 및 테마별 |

<img src="../images/settings.jpg" width="760" alt="설정">

**설정** — 글자 속도, 본 장면 자동 넘기기, 소리, **자물쇠 도움**(틀린 코드 뒤에 맞은 자리 수를 알려 줌), **그래픽 품질**(낮음 / 보통 / 높음), 마우스 감도, 언어, 초기화.

> [!TIP]
> 게임이 느리면 **그래픽 품질 → 낮음**이나 **보통**으로 바꾸세요. 높음은 앰비언트 오클루전, 부드러운 그림자, SMAA를 켭니다.

## 스토리 장면

<img src="../images/intro-portraits.jpg" width="760" alt="초상화가 있는 대화">

말하는 사람의 초상화가 대사 위에 나타나요. 왼쪽은 나, 오른쪽은 상대 캐릭터예요. `Enter` 다음 · `S` 건너뛰기(요약 표시) · `A` 자동 · `L` 기록.

다음: 스포일러 없는 힌트는 [05-Game-Guide](../../05-Game-Guide/README/README.ko.md)에서 보세요.
