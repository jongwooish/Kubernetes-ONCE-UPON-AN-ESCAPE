# 01 · 시작하기

[English](../README.md) | **한국어** | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← 문서 목차](../../README/README.ko.md) · 다음: [02 · 플레이 방법 →](../../02-How-to-Play/README/README.ko.md)

이 페이지는 **게임만 즐기고 싶은 분**을 위한 안내예요. 쿠버네티스, Docker, 서버 지식은 전혀 필요 없어요.
쿠버네티스 클러스터에서 돌려 보고 싶다면 [06 · 구성](../../06-Configuration/README/README.ko.md)으로 가세요.

## 목차

- [어떤 판을 골라야 하나요?](#어떤-판을-골라야-하나요)
- [필요한 것](#필요한-것)
- [웹판](#웹판)
- [Windows 앱](#windows-앱)
- [스탠드얼론판 (Python 또는 Docker)](#스탠드얼론판-python-또는-docker)
- [같은 네트워크에서 함께 하기](#같은-네트워크에서-함께-하기)
- [진행 기록이 저장되는 곳](#진행-기록이-저장되는-곳)
- [업데이트와 삭제](#업데이트와-삭제)
- [문제가 생기면](#문제가-생기면)

## 어떤 판을 골라야 하나요?

모든 판에 같은 게임이 들어 있어요. 테마 5개, 테마마다 구역 4개, 같은 이야기와 엔딩, 업적, 상점.
다른 점은 **규칙을 어디서 확인하는지**와 **친구가 함께할 수 있는지**뿐이에요.

```mermaid
flowchart TD
  A[게임을 하고 싶다] --> B{뭔가 설치해도 될까?}
  B -- 아니요 --> W[🌐 웹판<br>링크만 열기]
  B -- 네 --> C{어떤 컴퓨터?}
  C -- Windows --> E[🪟 Windows 앱<br>.exe 하나]
  C -- Linux / macOS --> S[🐍 스탠드얼론<br>Python 또는 Docker]
  E --> F{친구와 함께?}
  S --> F
  F -- 네 --> L[친구는 http://내-IP:8080 접속]
```

| | 🌐 웹판 | 🪟 Windows 앱 | 🐍 스탠드얼론 |
|---|---|---|---|
| 설치 | 없음 | `.exe` 하나 다운로드 | 압축 풀기 + Python 3.10+ 또는 Docker |
| 실행 환경 | 최신 브라우저 | Windows 10 / 11 (64비트) | Windows, Linux, macOS |
| 규칙을 확인하는 곳 | 내 브라우저 | 내 PC의 작은 서버 | 내 PC의 작은 서버 |
| 친구와 협동 | — | ✅ 같은 네트워크 | ✅ 같은 네트워크 |
| 실사 스캔 3D 가구 | ✅ | ✅ (첫 실행 때 다운로드) | ✅ (첫 실행 때 다운로드) |
| 진행 기록 | 이 브라우저에만 | Windows 사용자 폴더 | 게임 폴더 |

> [!TIP]
> 잘 모르겠다면 **웹판**부터 해 보세요. 마음에 들고 친구와 함께하고 싶어지면 Windows 앱이나 스탠드얼론판으로 옮기면 돼요. v0.1.0에서는 판끼리 진행 기록이 옮겨지지 않아요.

## 필요한 것

- 키보드와 마우스가 있는 **데스크톱이나 노트북**. v0.1.0은 터치스크린과 게임패드를 지원하지 않아요.
- WebGL 2를 지원하는 최신 **Chrome, Edge, Firefox, Safari**. 최근 8년 안의 컴퓨터라면 대부분 괜찮아요.
- **브라우저의 인터넷 연결**. 3D 엔진(three.js)과 글꼴을 CDN에서 불러오기 때문에 Windows 앱과 스탠드얼론판도 마찬가지예요.
- Windows 앱이나 스탠드얼론판은 **디스크 여유 공간 약 1 GB** (게임 + 내려받은 3D 에셋).

## 웹판

1. **https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/** 를 엽니다.
2. 타이틀 화면에서 언어를 고릅니다.
3. 닉네임(영문·숫자·한글 2~16자)을 입력하고 **입장**을 누릅니다.

이게 끝이에요. 게임 규칙이 브라우저 안(`web/js/offline.js`)에서 돌아가기 때문에 서버도 없고, 어디로도 데이터를 보내지 않아요.

알아 두면 좋은 점:

- 진행 기록은 이 브라우저의 저장소에 남아요. 다른 브라우저, 시크릿 창, 사이트 데이터 삭제는 처음부터 시작이에요.
- 나중에 **같은 닉네임**을 입력하면 같은 브라우저에서 이어서 할 수 있어요.
- 방을 함께 쓸 서버가 없어서 웹판에서는 **협동을 쓸 수 없어요**. *협동 참가* 칸에도 이 안내가 나와요.

## Windows 앱

1. [Releases](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases) 페이지에서 **🎮 Play v0.1.0**을 엽니다.
   (바로 받기: [`OnceUponAnEscape-v0.1.0.exe`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe))
2. `OnceUponAnEscape-v0.1.0.exe`를 받습니다.
3. 더블클릭합니다. 검은 콘솔 창이 열리고 이렇게 나와요.
   ```text
   [1/2] Downloading CC0 3D assets from Poly Haven (first run only, a few minutes)...
   [2/2] Game server: http://localhost:8080/
         Friends on the same network can join with http://<this PC's IP>:8080/
         Close this window to quit.
   ```
4. 브라우저가 알아서 게임을 열어요. 안 열리면 `Game server:` 뒤의 주소를 직접 여세요.
5. 플레이하는 동안 **콘솔 창을 열어 두세요**. 창을 닫으면 게임이 꺼져요.

> [!NOTE]
> 아직 코드 서명이 안 된 `.exe`라서 Windows SmartScreen이 *"Windows의 PC 보호"* 창을 띄울 수 있어요.
> **추가 정보 → 실행**을 누르세요. 릴리즈 페이지의 `SHA256SUMS.txt`로 파일이 맞는지 확인할 수 있어요.
> ```powershell
> Get-FileHash .\OnceUponAnEscape-v0.1.0.exe -Algorithm SHA256
> ```

알아 두면 좋은 점:

- 처음 실행할 때 Poly Haven에서 모델 61개, 텍스처 16개, 하늘 조명(HDRI) 8개를 받아요. 다음부터는 건너뛰어요.
- 다운로드에 실패해도 단순한 기본 모양으로 게임은 할 수 있어요. 다시 받으려면 `%LOCALAPPDATA%\OnceUponAnEscape\assets`를 지우고 다시 실행하세요.
- 다른 프로그램이 8080 포트를 쓰고 있으면 8081, 8082 … 순서로 빈 포트를 찾아 화면에 알려 줘요.
- 친구가 들어오게 하려면, Windows 방화벽이 물어볼 때 **개인 네트워크**를 허용하세요.

## 스탠드얼론판 (Python 또는 Docker)

**🎮 Play v0.1.0**에서 [`ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip)을 받아 압축을 풀어요. 폴더 `once-upon-an-escape-standalone/` 하나가 나와요.

### Python으로

서버는 Python 표준 라이브러리만 쓰기 때문에 `pip install`이 필요 없어요.

| OS | 방법 |
|---|---|
| Windows | [Python 3.10+](https://www.python.org/downloads/)를 설치하면서 **Add python.exe to PATH**를 체크하세요. 그다음 `start.bat`를 더블클릭합니다. |
| Linux / macOS | `cd once-upon-an-escape-standalone && ./start.sh` |

브라우저에서 `http://localhost:8080/`이 열려요. 끝내려면 터미널 창을 닫으세요.

다른 포트를 쓰려면: Linux/macOS는 `PORT=8090 ./start.sh`, Windows는 `start.bat` 안의 `8080`을 바꾸세요.

### Docker나 Podman으로

```bash
cd once-upon-an-escape-standalone
docker compose up -d --build       # 처음 빌드할 때 3D 에셋을 이미지 안에 받아요
# http://localhost:8080/ 접속
docker compose down                # 끄기
```

compose 없이 Podman으로:

```bash
podman build -t once-upon-an-escape:0.1.0 .
podman run -d -p 8080:8080 -e ESCAPE_SESSION_PODS=0 -v ./save:/save once-upon-an-escape:0.1.0
```

`ESCAPE_SESSION_PODS=0`은 쿠버네티스에 방 Pod를 요청하는 대신 **같은 프로세스 안에서** 방을 돌리라는 뜻이에요. 자세한 의미는 [04 · 개념](../../04-Concepts/README/README.ko.md)에서 설명해요.

## 같은 네트워크에서 함께 하기

**최대 4명**이 방 하나를 함께 써요. 물건, 인벤토리, 타이머를 같이 쓰고, 서로 움직이는 모습도 보여요.

```mermaid
sequenceDiagram
  participant H as 호스트 PC (Windows 앱 / 스탠드얼론)
  participant F as 친구 브라우저
  H->>H: 테마 예약 → 방 열림, 참가 코드 예: KQ7M
  F->>H: http://192.168.0.10:8080/ 접속 후 로그인
  F->>H: 로비 → 테마 → 협동 참가 → KQ7M
  H-->>F: 같은 방, 같은 타이머
```

1. **호스트:** Windows 앱이나 스탠드얼론판을 실행합니다.
2. **호스트:** 내 PC의 IP 주소를 확인합니다.
   - Windows: `ipconfig` → *IPv4 주소* (예: `192.168.0.10`)
   - Linux / macOS: `ip a` 또는 `ifconfig`
3. **호스트:** 방화벽에서 8080 포트를 허용합니다 (Windows는 물어볼 때 *개인 네트워크* 허용).
4. **친구:** 브라우저에서 `http://<호스트-IP>:8080/`을 열고 자기 닉네임으로 들어옵니다.
5. **호스트:** 테마를 예약하고 방에 들어갑니다. 오른쪽 위에 **참가 코드**(4글자)가 보여요.
6. **친구:** *로비 → 테마 → 협동 참가*에 코드를 입력하고 **참가**를 누릅니다.

누가 나가면 그 사람만 게임이 끝나요. 마지막 사람이 나갈 때까지 방은 계속 열려 있어요.

> [!IMPORTANT]
> 모두 **같은 네트워크**(같은 와이파이나 LAN)에 있어야 해요. 인터넷 너머로 하려면 포트 포워딩이나 VPN이 필요한데, 이 안내에서는 다루지 않아요.

## 진행 기록이 저장되는 곳

| 판 | 위치 | 내용 |
|---|---|---|
| 웹 | 브라우저 `localStorage` (키 `escape.offline.players`) | 프로필, 코인, 기록 |
| Windows 앱 | `%LOCALAPPDATA%\OnceUponAnEscape\save\players\*.json` | 닉네임마다 파일 하나 |
| 스탠드얼론 (Python) | `once-upon-an-escape-standalone/.save/players/*.json` | 닉네임마다 파일 하나 |
| 스탠드얼론 (Docker) | `once-upon-an-escape-standalone/save/players/*.json` | 닉네임마다 파일 하나 |

처음부터 다시 하려면 로비의 **설정 → 진행 초기화**를 쓰거나, 그 닉네임의 `.json` 파일을 지우세요.

## 업데이트와 삭제

- **업데이트:** 새 릴리즈를 받아 실행하세요. Windows 앱은 기록이 게임 파일 밖에 있어서 그대로 남아요. 스탠드얼론판은 `save` 폴더를 새 폴더로 복사하면 돼요.
- **Windows 앱 삭제:** `.exe`와 `%LOCALAPPDATA%\OnceUponAnEscape` 폴더를 지우세요.
- **스탠드얼론판 삭제:** 폴더를 지우세요. Docker로 썼다면 `docker compose down --rmi local`도 실행하세요.

## 문제가 생기면

| 증상 | 해 볼 것 |
|---|---|
| 화면이 까맣고 아무것도 안 나옴 | 브라우저가 three.js를 받으려면 인터넷이 필요해요. 연결을 확인하고 `Ctrl+F5`로 새로고침하세요. |
| 가구가 밋밋한 상자처럼 보임 | 3D 에셋 다운로드 실패예요. Windows: `%LOCALAPPDATA%\OnceUponAnEscape\assets`를 지우고 다시 실행. 스탠드얼론: `python scripts/fetch_assets.py`. |
| 매우 느림 / 끊김 | **설정 → 그래픽 품질 → 낮음**. 무거운 다른 탭을 닫으세요. |
| `Python 3.10+ is required` | python.org에서 **Add python.exe to PATH**를 체크하고 설치하세요. |
| 친구가 접속을 못 함 | 같은 네트워크인지, 방화벽에서 8080을 허용했는지, `localhost`가 아니라 호스트의 IPv4 주소를 썼는지 확인하세요. |
| 마우스로 시점이 안 돌아감 | 게임 화면을 한 번 클릭하세요. 브라우저는 클릭한 뒤에만 마우스를 잠가요. |

스크린샷이 있는 더 많은 사례: [08 · 문제 해결](../../08-Troubleshooting/README/README.ko.md). 그래도 안 되면 [이슈를 남겨 주세요](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose).

---

다음: [02 · 플레이 방법 →](../../02-How-to-Play/README/README.ko.md)
