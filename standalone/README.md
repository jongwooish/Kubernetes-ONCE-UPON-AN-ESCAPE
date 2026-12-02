# ONCE UPON AN ESCAPE v0.1.0 — 단독 실행판 (Standalone)

쿠버네티스 없이 **내 PC 에서 바로** 즐기는 판입니다. 게임 내용은 쿠버네티스판과 같습니다
(테마 5개, 구역·스토리·엔딩, 업적, 꾸미기, 협동 모드).

## 방법 1 — Python 으로 실행 (가장 간단)

필요한 것: **Python 3.10 이상** (추가 패키지 없음), 인터넷(첫 실행 때 3D 에셋 다운로드, 브라우저가 three.js 불러오기)

| OS | 실행 |
|---|---|
| Windows | `start.bat` 더블클릭 |
| Linux / macOS | `./start.sh` |

브라우저가 `http://localhost:8080/` 으로 열립니다. 닫으려면 터미널 창을 닫으세요.

## 방법 2 — Docker / Podman

```bash
docker compose up -d --build
# 또는: podman build -t once-upon-an-escape:0.1.0 . && podman run -d -p 8080:8080 -e ESCAPE_SESSION_PODS=0 -v ./save:/save once-upon-an-escape:0.1.0
```

## 친구와 협동 (같은 네트워크)

1. 내 PC 의 IP 를 확인합니다 (Windows `ipconfig`, Linux `ip a`). 예: `192.168.0.10`
2. 친구는 브라우저에서 `http://192.168.0.10:8080/` 에 접속합니다. (방화벽에서 8080 허용 필요)
3. 방에 들어간 사람 화면 오른쪽 위의 **참가 코드 4자리**를 친구가 로비의 "협동 참가"에 입력합니다.

## 저장 위치

- Python 실행: 이 폴더의 `.save/players/*.json`
- Docker: `./save/players/*.json`

## 문제 해결

| 증상 | 해결 |
|---|---|
| `Python 3.10+ is required` | python.org 에서 설치 (설치 화면의 "Add python.exe to PATH" 체크) |
| 3D 가구가 단순한 모양으로 보임 | 에셋 다운로드 실패. `python scripts/fetch_assets.py` 를 다시 실행 |
| 화면이 검게 나옴 | 브라우저 PC 의 인터넷 연결 확인 (three.js 를 CDN 에서 불러옴) |
| 8080 포트 사용 중 | Linux/macOS: `PORT=8090 ./start.sh` · Windows: start.bat 의 8080 을 바꾸기 |

## 저작권
이야기 원전은 퍼블릭 도메인, 3D 에셋은 [Poly Haven](https://polyhaven.com) CC0, 엔진은 three.js(MIT). 게임의 이야기·퍼즐·디자인은 이 프로젝트의 창작물입니다.
