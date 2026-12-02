# 07 · 세션

[English](../README.md) | **한국어** | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← 문서 목차](../../README/README.ko.md) · 이전: [06 · 구성](../../06-Configuration/README/README.ko.md) · 다음: [08 · 문제 해결 →](../../08-Troubleshooting/README/README.ko.md)

이 페이지에는 두 가지 "세션"이 있어요.

- **A부 — 게임 세션:** 플레이어가 로그인한 순간부터 방 Pod가 사라질 때까지 일어나는 일.
- **B부 — 개발 세션:** 이 프로젝트가 대화를 거듭하며 어떻게 만들어졌고, 매번 무엇이 바뀌었는지.

---

# A부 — 게임 세션

## A1. 신분: 닉네임 → 플레이어 id

비밀번호는 없어요. `POST /api/login {"name": "Alice"}`가 닉네임을 **플레이어 id**(`pid`)로 바꿔요. 소문자로 바꾸고, 지원하지 않는 글자는 `_`로 바꾸고, 최대 24자예요(`alice`). 프로필은 `players/<pid>.json`이에요. 브라우저는 pid를 `localStorage`(`escape.pid`)에 저장하고, 모든 요청에 `X-Player` 헤더로 보내요(URL 인코딩이라 한국어, 일본어, 중국어 닉네임도 돼요).

같은 닉네임을 다시 입력하면 같은 프로필을 이어서 써요. 같은 서버에 접속한다면 어느 기기에서든요.

## A2. 게임 세션의 생애주기

```mermaid
stateDiagram-v2
  [*] --> 예약: POST /api/book
  예약 --> Pod방: Pod Ready (최대 90초)
  예약 --> 로컬방: Pod 끔, 한도 도달,<br>또는 Pod 실패
  Pod방 --> 플레이
  로컬방 --> 플레이
  플레이 --> 탈출: escape 효과
  플레이 --> 실패: 시간 종료
  플레이 --> 포기: 포기 / 나가기
  탈출 --> 기록: POST /api/finish
  실패 --> 기록
  포기 --> 기록
  기록 --> 삭제: 마지막 멤버가 나감 →<br>kubectl delete pod
  삭제 --> [*]
```

| 단계 | 로비가 하는 일 | 찾아볼 곳 |
|---|---|---|
| **예약** | 테마가 열렸는지 확인, 이 플레이어의 예전 세션 종료(기록 안 함), 4글자 **참가 코드** 생성 | `sessions.book` |
| **방 시작** | `ESCAPE_SESSION_PODS=1`이고 방 수 < `ESCAPE_MAX_ROOMS`이면: Pod를 `kubectl apply`, Ready까지 `kubectl wait`, IP 확인. 아니면 — 또는 무엇이든 실패하면 — 로비 메모리에서 `Run` 실행 | `_start_pod`, `_pod_manifest` |
| **소모품** | 플레이어가 가지고 들어간 모래시계 / 힌트권 적용 | `book` → `action(…, "consumable")` |
| **플레이** | 모든 `/api/run/<action>`을 방(Pod IP 또는 메모리)으로 전달 | `sessions.action` |
| **끝내기** | 방에 마지막 상태를 묻고, 코인·등급·기록·엔딩·업적을 프로필에 기록 | `end_session` → `store.finish` |
| **정리** | 파티에서 플레이어를 빼고, 아무도 안 남으면 백그라운드로 Pod 삭제(`--wait=false`) | `end_session` |

## A3. 잊힌 방을 막는 안전장치 3개

플레이어가 게임 도중 브라우저를 닫을 수도 있어요. 방이 영원히 남지 않도록 세 가지가 지켜요.

| 장치 | 언제 | 누가 |
|---|---|---|
| 게임 타이머 | 테마 시간이 지나면 상태가 `failed` | `Run._tick` |
| **리퍼** 스레드 | 60초마다, *테마 시간 + 30분*(협동 파티는 +60분 더)보다 오래된 세션 종료 | `sessions.reap` |
| `activeDeadlineSeconds` | *테마 분 × 60 + 1800*초 뒤 쿠버네티스가 Pod를 끝냄 | 방 Pod 명세 |

리퍼는 세션 하나가 이상해도 멈추지 않도록 감싸져 있어요(`_reap_once`를 `try/except` 안에서 실행).

## A4. 협동 세션

```mermaid
sequenceDiagram
  participant A as Alice (호스트)
  participant L as 로비
  participant R as 방 Pod
  participant B as Bob
  A->>L: "tower" 예약 → 코드 KQ7M
  L->>R: Pod 생성
  B->>L: POST /api/party/join {code:"KQ7M"}
  L->>L: 두 pid가 같은 세션 객체를 공유
  loop 300ms마다
    A->>L: /api/run/pos
    B->>L: /api/run/pos
    L->>R: pos → players, rev
  end
  B->>L: finish (나가기)
  L->>L: Bob은 "중도 포기"로 기록, Alice는 계속 플레이
  A->>L: finish (탈출)
  L->>R: kubectl delete pod (마지막 멤버)
```

- 파티원 모두 `SESSIONS` 항목 하나를 함께 써요. 모두 같은 방을 가리켜요.
- `ESCAPE_MAX_PARTY`(기본 4)가 인원을 제한해요. 다섯 번째 사람은 *방이 가득 찼어요*를 봐요.
- 다른 세션에 있는 채로 참가하면 그 세션이 먼저 끝나요.
- 게임이 아직 `playing`일 때 나간 멤버는 **중도 포기**로 기록되고, 방은 나머지 사람을 위해 계속 돌아요.

## A5. 무엇이, 언제 저장되나

프로필은 **로비만** JSON으로, 원자적으로(`.tmp`에 쓴 뒤 이름 바꾸기) 써요.

```json
{
 "name": "Alice", "coins": 640, "perks": ["uv"], "consumables": {"hint_ticket": 1, "hourglass": 0},
 "tickets": [], "cosmetics": ["lantern_rose"], "look": {"skin": 2, "hair": 1, "…": "…"},
 "title": "novice", "titles": ["novice"],
 "clears": {"tower": 1}, "records": {"tower": [{"time": 1712, "hints": 1, "items": 0, "grade": "A", "date": "2026-12-01", "ending": "true"}]},
 "plays": 2, "achievements": {"first_escape": "2026-12-01"}, "diaries": {"tower": ["d_birthday", "d_witch"]},
 "endings": {"tower": ["princess"]}, "ending_kinds": {"tower": ["true"]},
 "stats": {"combos": 2, "boss_wins": 0, "fails": 1, "hints": 1, "escapes": 1},
 "tutorial_done": true, "created": "2026-12-01 21:04"
}
```

| 시점 | 기록되는 것 |
|---|---|
| 첫 로그인 | 200코인과 힌트권 1장이 있는 새 프로필 |
| 상점 구매, 캐릭터 변경, 튜토리얼 끝 | 그 변경 |
| 게임 끝 (탈출, 실패, 포기) | 코인, 플레이 수, 통계, 찾은 기록, 클리어와 최고 기록, 엔딩, 업적 |
| *설정 → 진행 초기화* | 같은 이름의 새 프로필 |

방 Pod는 파일을 쓰지 않아요. 방 하나가 죽어도 디스크에서 잃는 건 없어요.

## A6. 로비가 재시작되면

진행 중인 세션은 로비 메모리에 있어요. 로비 Pod가 재시작되면(업데이트, `set env`, 노드 재부팅):

- 디스크의 프로필은 안전해요.
- 진행 중인 게임은 사라져요. 플레이어는 타이틀 화면으로 돌아가 다시 예약해요.
- 예전 방 Pod는 `activeDeadlineSeconds`가 지울 때까지 주인 없이 남아요. `build-and-deploy.sh`는 바로 지우고, 손으로는 `kubectl -n escape-rooms delete pod -l app=escape-room`.

그래서 로비는 `replicas: 1`, `strategy: Recreate`로 돌아요. 세션을 외부 저장소(Redis, 데이터베이스)에 두면 로비를 여러 개 띄울 수 있어요. 로드맵에 있는 아이디어예요.

## A7. 세션을 실시간으로 보기

```bash
kubectl -n escape-rooms get pods -L theme,player -o wide -w
kubectl -n escape-system logs deploy/escape-lobby -f
curl -s http://192.168.126.100/api/rooms | python3 -m json.tool    # 현황판
```

---

# B부 — 개발 세션

프로젝트가 자라 온 순서예요. 단계마다 플레이어나 클러스터 운영자가 발견한 것과 바뀐 것을 적었어요. 모든 수정의 자세한 내용은 [08 · 문제 해결](../../08-Troubleshooting/README/README.ko.md)과 [변경 기록](../../../CHANGELOG/CHANGELOG.ko.md)에 있어요.

```mermaid
timeline
  title 클러스터 실습에서 ONCE UPON AN ESCAPE v0.1.0까지
  클러스터 : VMware에 VM 3대 : kubeadm, Calico, MetalLB : .100에 테스트 앱
  첫 게임 : ORBIT 프로토타입 : 테마마다 방 하나 : 로비 + 방 Pod
  개편 : 동화 테마 : 테마마다 구역 4개 : 이야기, 엔딩, 협동
  다듬기 : 손 없는 1인칭 : 애니메이션 : 화자 초상화
  공정한 플레이 : 선택 되돌리기 : 버그 정리
  판 나누기 : 웹, Windows .exe : 스탠드얼론
  공개 : GitHub, 6개 언어 : 릴리즈 두 개
```

| # | 세션 | 있었던 일 | 결과 |
|---|---|---|---|
| 1 | **클러스터 만들기** | VMware NAT 위의 Debian 13 VM 3대. 부딪힌 것: DVD를 바라보는 apt, 워커에서 `kubectl`, Calico의 CNI 경로, `ContainerCreating`에 멈춘 Pod, 콘솔에서 `♦`로 보이는 한글 | `cluster/01–06` 스크립트와 그 수정 |
| 2 | **클러스터 위 첫 게임** | 첫 프로토타입(*ORBIT*)으로 아이디어를 증명: MetalLB IP 뒤에서 **예약마다 Pod 하나**를 만드는 로비. 주입된 `ORBIT_*` 서비스 변수 때문에 생긴 충돌로 `enableServiceLinks: false` 도입 | 로비 / 방 Pod 구조 |
| 3 | **"진짜 방탈출처럼"** | 피드백: 테마마다 방 하나라 단조로움, 이야기 더, 캐릭터 꾸미기, `Tab` 조합을 알려 줄 도움말, 업적, 훨씬 좋은 3D | 동화 테마 5개 × 구역 4개, 컷신, 일기, NPC 대화, 엔딩 3개, 튜토리얼, 업적 23개, 상점과 꾸미기, 협동, CC0 실사 스캔 에셋 |
| 4 | **그래픽 다듬기** | "한 화면에 너무 많고, 손이 너무 밝고, 책이 떠 있어" | 손 없는 완전한 1인칭, 손전등 불빛을 머리 위로, 물건을 표면에 붙이기, 겹친 모델 제거, 자물쇠·문·상자 애니메이션 |
| 5 | **방 사이에 갇힘** | 2구역에서 1구역으로 돌아오면 움직일 수 없었음 | 도착 지점을 책상 밖으로, 바닥 문 이동, `nearestFree()`와 이동 중 겹침 탈출, `check_space.py` 테스트 |
| 6 | **다른 게임에서 배우기** | 인기 방탈출 게임 참고: 대사 위 화자 초상화, 더 분명한 단서 기호, 힌트 코드 | 모든 화자의 초상화, 단서 ↔ 자물쇠 기호, 뒷면 단서가 있는 3D 물건 뷰어 |
| 7 | **"항상 풀 수 있어야 해"** | 까마귀의 *나중에* 선택이 다른 선택을 막아 버림 | 효과가 있는 선택만 기록, 🔒로 되돌릴 수 없는 선택 표시, 모든 테마에 나쁜 선택을 되돌리는 **만회 대화**. 전체 버그 정리(키 핸들러 누수, 협동 포기, 리퍼 안정성, 로그 충돌, 한글 이름 Pod 라벨, 영어에만 기대던 퍼즐을 숫자로 교체) |
| 8 | **판 나누기** | "쿠버네티스 없이 게임만 하고 싶은 사람도 할 수 있을까?" | 웹판(브라우저에서 규칙 실행), Windows `.exe`, 스탠드얼론 zip. 쿠버네티스판은 계속 중심 프로젝트 |
| 9 | **공개** | GitHub 저장소, 6개 언어 문서, 이슈 양식, 릴리즈 두 개 | 이 저장소 |

---

다음: [08 · 문제 해결 →](../../08-Troubleshooting/README/README.ko.md)
