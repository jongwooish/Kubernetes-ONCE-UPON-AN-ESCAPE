# 06-6 · 설정값 참고

[English](../README.md) | **한국어** | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← 06-5 · 사용자 테마](../../05-Custom-Themes/README/README.ko.md) · 다음: [07 · 세션 →](../../../07-Sessions/README/README.ko.md)

바꿀 수 있는 모든 값을 한곳에 모았어요.

## 서버 환경변수

`k8s/escape.yaml`(로비의 `env:`), `docker-compose.yml`, 또는 `python3 -m server.main` 전에 셸에서 설정해요.

| 변수 | 기본값 | 쓰는 곳 | 뜻 |
|---|---|---|---|
| `ESCAPE_MODE` | `lobby` | 전체 | `lobby` = 웹 + 상점 + 예약, `room` = 게임 하나만 (방 Pod에 로비가 설정) |
| `ESCAPE_LISTEN_PORT` | `8080` | 전체 | HTTP 포트 |
| `ESCAPE_SAVE_DIR` | `<레포>/.save` (이미지: `/save`) | 로비 | `players/*.json`을 쓰는 곳 |
| `ESCAPE_SESSION_PODS` | `1` | 로비 | `1` = 예약마다 방 Pod, `0` = 로비 안에서 방 실행 |
| `ESCAPE_MAX_ROOMS` | `12` | 로비 | 동시에 띄울 방 Pod 수. 넘으면 로비 안에서 실행 |
| `ESCAPE_MAX_PARTY` | `4` | 로비 | 협동 방 하나의 인원 |
| `ESCAPE_IMAGE` | `localhost/escape:0.1.0` | 로비 | 방 Pod에 쓸 이미지 |
| `ESCAPE_ROOM_NS` | `escape-rooms` | 로비 | 방 Pod 네임스페이스 |
| `ESCAPE_NODE_LABEL` | `escape.io/image` | 로비 | 방 Pod는 노드에 `<라벨>=ready`가 있어야 해요 |
| `ESCAPE_KUBECTL` | `kubectl` | 로비 | kubectl 실행 파일 경로 |
| `ESCAPE_EXTRA_THEMES` | `/extra-themes` | 로비 | 사용자 테마 `<id>.json` 폴더 |
| `ESCAPE_ASSET_DIR` | (없음) | 로비 | `/assets/`를 `web/assets` 대신 이 폴더에서 내줌 (Windows 앱) |
| `ESCAPE_THEME` | — | 방 | 테마 id (로비가 설정) |
| `ESCAPE_THEME_INLINE` | — | 방 | 사용자 테마 JSON 전체 (로비가 설정) |
| `ESCAPE_PERKS` | — | 방 | 쉼표로 구분한 상점 장비: `uv,magnifier,map` (로비가 설정) |
| `ESCAPE_LANG` | `ko` | 방 | 메시지 언어 (브라우저도 `?lang=`을 보내요) |

## 스크립트와 빌드 옵션

| 변수 / 인자 | 기본값 | 위치 | 뜻 |
|---|---|---|---|
| `DISTRIBUTE` | `1` | `scripts/build-and-deploy.sh` | `0` = 워커에 이미지를 복사하지 않음 (방은 kube-cp에서만) |
| `K8S_MINOR` | `1.34` | `cluster/03-kubernetes/install-kubernetes.sh` | 설치할 쿠버네티스 마이너 버전 |
| `CALICO_VERSION` | `v3.31.5` | `cluster/04-calico/prepare-calico.sh` | Calico 매니페스트 버전 |
| `KUBECTL_VERSION` (빌드 인자) | `v1.34.13` | `Dockerfile` | 이미지 안의 kubectl |
| `TARGETARCH` (빌드 인자) | `amd64` | `Dockerfile` | ARM 노드라면 `arm64` |
| `ASSET_RES` | 매니페스트 `res` (`2k`) | `scripts/fetch_assets.py` | 벽·바닥 텍스처와 HDRI 해상도 |
| `ASSET_MODEL_RES` | 매니페스트 `model_res` (`1k`) | `scripts/fetch_assets.py` | 가구 모델 텍스처 해상도 |
| `ESCAPE_ASSET_DIR` | `web/assets` | `scripts/fetch_assets.py` | 내려받은 에셋을 둘 폴더 |
| `PORT` | `8080` | `standalone/start.sh` | 스탠드얼론 서버 포트 |

예 — ARM 노드용 빌드: `podman build --build-arg TARGETARCH=arm64 -t localhost/escape:0.1.0 .`

## 쿠버네티스 이름

| 종류 | 이름 | 비고 |
|---|---|---|
| Namespace | `escape-system` | 로비 |
| Namespace | `escape-rooms` | 방 Pod |
| ServiceAccount | `escape-game` | `escape-system`에 |
| Role / RoleBinding | `escape-room-manager` | `escape-rooms`에, pods만 |
| Deployment | `escape-lobby` | `replicas: 1`, `strategy: Recreate` |
| Service | `escape` | `LoadBalancer`, `80 → 8080` |
| ConfigMap (선택) | `escape-custom-themes` | `/extra-themes`에 마운트 |
| hostPath | kube-cp의 `/var/lib/escape` | `/save`에 마운트 |
| Pod 라벨 | `app=escape-lobby` · `app=escape-room`, `theme=<id>`, `player=<sha1 해시>` | 라벨은 ASCII만 되기 때문에 플레이어 라벨은 해시예요 |
| 노드 라벨 | `escape.io/image=ready` | `build-and-deploy.sh`가 붙여요 |
| 방 Pod 이름 | `room-<테마>-<16진수 6자리>` | 예: `room-tower-3fa9c1` |

## 방 Pod 명세 (자동 생성)

| 항목 | 값 |
|---|---|
| `restartPolicy` | `Never` |
| `activeDeadlineSeconds` | 테마 분 × 60 + 1800 |
| `imagePullPolicy` | `Never` |
| `enableServiceLinks` | `false` |
| `readinessProbe` | `GET /room/health :8080`, 1초마다 |
| 자원 | 요청 `cpu 20m`, `memory 32Mi`, 제한 `memory 128Mi` |
| 어피니티 | required `escape.io/image In [ready]`, 호스트 기준 preferred 안티 어피니티 (가중치 50) |
| 톨러레이션 | `node-role.kubernetes.io/control-plane:NoSchedule` |

## 로비 Pod 명세

| 항목 | 값 |
|---|---|
| `nodeSelector` | `kubernetes.io/hostname: kube-cp` |
| 프로브 | readiness `GET /api/health` 3초마다, liveness 10초 뒤부터 20초마다 |
| 자원 | 요청 `cpu 100m`, `memory 96Mi`, 제한 `memory 384Mi` |

## 네트워크와 주소 (제작자 실습 환경)

| 항목 | 값 |
|---|---|
| VM 대역 (VMnet8) | `192.168.126.0/24`, 게이트웨이 / DNS `192.168.126.2` |
| 노드 | `kube-cp .10`, `kube-w1 .11`, `kube-w2 .12` |
| API 서버 | `kube-cp:6443` |
| Pod 대역 | `10.244.0.0/16` |
| Service 대역 | `10.96.0.0/12` |
| MetalLB 풀 | `192.168.126.100–120` |
| 게임 주소 | `http://192.168.126.100/` |

## 파일과 폴더

| 경로 | 판 | 내용 |
|---|---|---|
| `/var/lib/escape/players/*.json` | 쿠버네티스 (kube-cp) | 플레이어 프로필 |
| `.save/players/*.json` | 스탠드얼론 (Python) | 플레이어 프로필 |
| `./save/players/*.json` | 스탠드얼론 (Docker) | 플레이어 프로필 |
| `%LOCALAPPDATA%\OnceUponAnEscape\save` | Windows 앱 | 플레이어 프로필 |
| `%LOCALAPPDATA%\OnceUponAnEscape\assets` | Windows 앱 | 내려받은 3D 에셋 |
| `web/assets/ph/`, `web/assets/index.json` | 서버가 있는 모든 판 | 내려받은 3D 에셋과 목록 |

## 브라우저 저장소

| 키 | 내용 |
|---|---|
| `escape.pid` | 이 브라우저의 플레이어 id (로그인 후) |
| `escape.settings` | 설정: 언어, 글자 속도, 자동 넘기기, 마우스 감도, 소리, 그래픽 품질(기본 `high`), 자물쇠 도움, 본 장면과 팁 |
| `escape.offline.players` | 웹판만: 모든 프로필 |

## HTTP 엔드포인트

요청과 응답 예까지 들어간 전체 목록은 [09 · 참고 자료 › HTTP API](../../../09-Reference/README/README.ko.md#http-api)에 있어요.

---

다음: [07 · 세션 →](../../../07-Sessions/README/README.ko.md)
