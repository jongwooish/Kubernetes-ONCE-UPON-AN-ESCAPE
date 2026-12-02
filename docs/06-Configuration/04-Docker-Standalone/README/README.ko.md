# 06-4 · Docker와 스탠드얼론

[English](../README.md) | **한국어** | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← 06-3 · 방과 확장](../../03-Rooms-and-Scaling/README/README.ko.md) · 다음: [06-5 · 사용자 테마 →](../../05-Custom-Themes/README/README.ko.md)

쿠버네티스 없이 **컴퓨터 한 대**에서 게임 서버를 돌려요. 빠른 시연, 개발, 같은 네트워크 친구들과의 게임에 좋아요.

| 방법 | 이미지 / 파일 | 방 |
|---|---|---|
| [Docker Compose (스탠드얼론 zip)](#docker-compose) | `standalone/Dockerfile` — kubectl 없음 | 컨테이너 메모리 안 |
| [쿠버네티스 이미지를 Docker로](#쿠버네티스-이미지를-docker로) | 루트 `Dockerfile` — kubectl 포함 | 메모리 안 (`ESCAPE_SESSION_PODS=0`) |
| [Python만으로](#python만으로) | 없음 | 메모리 안 |

세 방법 모두 `ESCAPE_SESSION_PODS=0`이 로비에게 쿠버네티스에 방 Pod를 요청하지 말라고 알려 줘요([04 · 개념](../../../04-Concepts/README/README.ko.md#1-큰-그림-방탈출-카페)).

## Docker Compose

[스탠드얼론 zip](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip)에서:

```bash
cd once-upon-an-escape-standalone
docker compose up -d --build
docker compose logs -f              # [lobby] ONCE UPON AN ESCAPE 0.1.0 on :8080
# http://localhost:8080/ 접속
```

[`docker-compose.yml`](../../../../standalone/docker-compose.yml):

```yaml
services:
  escape:
    build: .
    image: once-upon-an-escape:0.1.0
    ports:
      - "8080:8080"                 # 호스트:컨테이너 — 다른 포트를 쓰려면 왼쪽 숫자를 바꿔요
    environment:
      ESCAPE_SESSION_PODS: "0"      # 모든 방이 이 컨테이너 하나 안에서 돌아요
    volumes:
      - ./save:/save                # 컨테이너를 다시 만들어도 플레이어 프로필이 남아요
    restart: unless-stopped
```

| 할 일 | 명령 |
|---|---|
| 멈추기 | `docker compose down` |
| 고친 뒤 다시 빌드 | `docker compose up -d --build` |
| 이미지까지 삭제 | `docker compose down --rmi local` |
| 9000번 포트 쓰기 | `"8080:8080"`을 `"9000:8080"`으로 |
| 저장 백업 | `./save/` 복사 |

## Podman

```bash
podman build -t once-upon-an-escape:0.1.0 .
podman run -d --name escape -p 8080:8080 -e ESCAPE_SESSION_PODS=0 -v ./save:/save:Z once-upon-an-escape:0.1.0
podman logs -f escape
```

`:Z`는 SELinux(Fedora, RHEL, Rocky)용으로 폴더 라벨을 바꿔 줘요. Debian/Ubuntu에서는 있어도 문제없어요.

## 쿠버네티스 이미지를 Docker로

쿠버네티스 zip이 이미 있나요? 같은 이미지를 클러스터 없이 돌릴 수 있어요.

```bash
cd once-upon-an-escape
docker build -t localhost/escape:0.1.0 .
docker run -d -p 8080:8080 -e ESCAPE_SESSION_PODS=0 -v "$PWD/save:/save" localhost/escape:0.1.0
```

클러스터가 돌리는 것과 똑같은 이미지라서, `build-and-deploy.sh` 전에 수정 사항을 시험해 보기 좋아요.

## Python만으로

컨테이너 없이 Python 3.10+과 표준 라이브러리만으로:

```bash
python3 scripts/fetch_assets.py                 # 한 번만: 3D 에셋을 web/assets/에 받기
ESCAPE_SESSION_PODS=0 python3 -m server.main    # http://localhost:8080/
```

`standalone/start.sh` / `start.bat`을 쓰면 두 가지를 다 하고 브라우저도 열어 줘요.

## 함께 하기

같은 네트워크의 친구는 `http://<이 컴퓨터의 IP>:8080/`을 열고, 내 방에 보이는 코드로 참가해요. 방화벽에서 8080을 허용하세요.

```bash
sudo ufw allow 8080/tcp                                   # ufw를 쓰는 Ubuntu
sudo firewall-cmd --add-port=8080/tcp --permanent && sudo firewall-cmd --reload   # Fedora / RHEL / Rocky
```

Windows: *Windows Defender 방화벽 → 앱 허용* → Python(또는 Docker Desktop)을 **개인** 네트워크에서 허용.

## 리버스 프록시 뒤에 두기

서버는 포트 하나에서 평범한 HTTP를 쓰고 경로도 상대 경로라서, 어떤 리버스 프록시든 돼요. nginx 예:

```nginx
server {
    listen 80;
    server_name escape.example.lan;
    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
    }
}
```

로그인 비밀번호는 없어요. 닉네임은 계정이 아니에요. 따로 접근 제어 없이 인터넷에 공개하지 마세요.

---

다음: [06-5 · 사용자 테마 →](../../05-Custom-Themes/README/README.ko.md)
