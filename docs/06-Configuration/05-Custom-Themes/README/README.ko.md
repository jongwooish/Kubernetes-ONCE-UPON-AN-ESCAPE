# 06-5 · 사용자 테마

[English](../README.md) | **한국어** | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← 06-4 · Docker와 스탠드얼론](../../04-Docker-Standalone/README/README.ko.md) · 다음: [06-6 · 설정값 참고 →](../../06-Settings-Reference/README/README.ko.md)

테마는 JSON 파일 하나예요. 폴더(스탠드얼론)나 ConfigMap(쿠버네티스)에 넣으면 로비에 나타나요. 코드도, 이미지 다시 빌드도 필요 없어요.

## 목차

- [예제 써 보기](#예제-써-보기)
- [쿠버네티스에서 불러오기](#쿠버네티스에서-불러오기)
- [쿠버네티스 없이 불러오기](#쿠버네티스-없이-불러오기)
- [불러오기 전에 시험하기](#불러오기-전에-시험하기)
- [파일 항목별 설명](#파일-항목별-설명)
- [물건](#물건)
- [자물쇠](#자물쇠)
- [효과](#효과)
- [이야기: 대화, 선택, 기록, 엔딩](#이야기-대화-선택-기록-엔딩)
- [제한과 팁](#제한과-팁)

## 예제 써 보기

[`examples/custom-theme/lantern.json`](../../../../examples/custom-theme/lantern.json)은 10분짜리 방 하나 테마예요. 쪽지가 놓인 탁자, 등불, 4자리 자물쇠가 달린 문이 있어요. 출발점으로 쓰세요.

## 쿠버네티스에서 불러오기

로비는 `escape-custom-themes`라는 **선택적** ConfigMap을 `/extra-themes`에 붙여요. `<id>.json` 키 하나가 테마 하나가 돼요.

```bash
kubectl -n escape-system create configmap escape-custom-themes \
  --from-file=examples/custom-theme/lantern.json
# 파일을 더 넣으려면 --from-file=… 추가. 업데이트할 때는:
kubectl -n escape-system create configmap escape-custom-themes \
  --from-file=examples/custom-theme/lantern.json --dry-run=client -o yaml | kubectl apply -f -
kubectl -n escape-system rollout restart deployment/escape-lobby
```

사용자 테마가 방 Pod까지 가는 방법: 방 Pod는 ConfigMap을 붙이지 않아요. 사용자 테마를 예약하면 로비가 테마 JSON 전체를 환경변수 `ESCAPE_THEME_INLINE`에 담아 방 Pod에 넘겨줘요.

> [!NOTE]
> 파일 이름(`.json` 제외)은 테마의 `"id"`와 같아야 해요. 기본 테마 id(`tower`, `rose`, `candy`, `mirror`, `midnight`)는 이 방법으로 바꿀 수 없어요.

## 쿠버네티스 없이 불러오기

`ESCAPE_EXTRA_THEMES`가 폴더를 가리키게 하세요.

```bash
mkdir -p my-themes && cp examples/custom-theme/lantern.json my-themes/
ESCAPE_SESSION_PODS=0 ESCAPE_EXTRA_THEMES="$PWD/my-themes" python3 -m server.main
```

Docker Compose라면 볼륨 `- ./my-themes:/extra-themes:ro`를 추가하세요(기본 경로가 `/extra-themes`).

JSON 오류가 있는 테마 파일은 아무 말 없이 **건너뛰어요**. 테마가 안 보이면 먼저 시험해 보세요.

## 불러오기 전에 시험하기

```bash
ESCAPE_EXTRA_THEMES=my-themes python3 - <<'EOF'
import json, sys; sys.path.insert(0, ".")
from server import themes, run
tid = "lantern"
print(themes.card(tid, "en")["title"])
t = themes.load(tid); r = run.Run(tid, [], "en")
for step in t["solution"]:
    a = step[0]
    body = {"inspect": {"obj": step[1]}, "take": {"obj": step[1]},
            "unlock": {"obj": step[1], "code": step[-1]},
            "use": {"item": step[1], "obj": step[-1]}}.get(a, {})
    print(a, step[1:], r.dispatch(a, body).get("ok"))
print("status:", r.status, "ending:", r.ending, "(expected", t.get("expect_ending"), ")")
EOF
```

## 파일 항목별 설명

글 항목은 **언어 묶음**이에요: `{"en": "…", "ko": "…"}`. 없는 언어는 영어, 그다음 한국어로 대신 보여요. 최소한 `en`은 넣어 주세요.

| 항목 | 형식 | 예 | 설명 |
|---|---|---|---|
| `id` | 문자열 | `"lantern"` | 파일 이름과 같게 |
| `order` | 숫자 | `6` | 로비에서의 순서 (기본 테마는 1–5) |
| `poster` | 문자열 | `"tower"` | 포스터 재사용: `tower`, `rose`, `candy`, `mirror`, `midnight` |
| `title`, `tagline`, `story`, `genre` | 글 | | 카드에 표시 |
| `difficulty`, `fear`, `activity` | 0–5 | `1`, `0`, `1` | 카드의 별 |
| `minutes` | 숫자 | `10` | 제한 시간 |
| `unlock` | 객체 / null | `{"clears": 1}` | `null` = 처음부터 열림 |
| `ticket_price` | 숫자 | `0` | 상점 이용권 가격 |
| `zones` | 글 목록 | `[{"ko": "등불의 방"}]` | 구역 이름. 순번 = `room.zone` |
| `palette` | 객체 | `{"wall": "stone", "floor": "wood", "light": "#ffb46b", …}` | 방 색, 안개, 하늘, 선택적 `hdri` |
| `rooms` | 목록 | 아래 참고 | 방마다 하나 |
| `spawn` | 객체 | `{"pos": [0, 2], "yaw": 0}` | 시작 위치 `[x, z]` |
| `speakers` | 객체 | `{"RAVEN": {"name": {…}, "color": "#…", "portrait": "raven"}}` | 대화의 화자 |
| `intro`, `scenes` | 대사 / 객체 | `[{"who": "NARR", "text": {…}}]` | 첫 컷신과 이름 붙은 장면 |
| `diaries` | 객체 | `{"d_note": {"title": {…}, "text": {…}}}` | 일지의 기록 |
| `items` | 객체 | `{"rope": {"icon": "🪢", "name": {…}, "desc": {…}}}` | 인벤토리 아이템 |
| `combos` | 목록 | `[{"a": "rope", "b": "hook", "result": "rope_hook"}]` | A + B → C 조합법 |
| `objects` | 목록 | [물건](#물건) 참고 | 상호작용할 수 있는 모든 것 |
| `hints` | 객체 | `{"L1": [{…살짝…}, {…정답…}]}` | 힌트 코드 → 2단계 |
| `endings` | 목록 | [이야기](#이야기-대화-선택-기록-엔딩) 참고 | 마지막 것이 기본 엔딩 |
| `solution`, `expect_ending` | 목록 / 문자열 | | 테스트에서만 써요 |

방 하나:

```json
{"id": "main", "zone": 0, "origin": [0, 0], "size": [6, 6], "h": 3.5,
 "wall": "stone", "floor": "wood", "doors": [], "ambience": ["wind"]}
```

`origin`은 방의 중심 `[x, z]`(미터)예요. 방끼리 멀리 떨어뜨리고(기본 테마는 20 m 간격) `goto` 효과로 이어 주세요.

## 물건

```json
{"id": "exit", "kind": "door", "room": "main", "pos": [0, 0, -3], "rot": 0,
 "name": {"ko": "문"},
 "inspect": {"hint_code": "L1", "text": {"ko": "4자리 자물쇠가 달린 문."}},
 "lock": {"type": "digits", "length": 4, "answer": "2026",
          "on_open": [{"msg": {"ko": "문이 열렸다!"}}, {"escape": true}]}}
```

| 항목 | 뜻 |
|---|---|
| `kind` | 생김새. 쓸 수 있는 것: `altar barrel bars bed book bookshelf cabinet cage candelabra chair chandelier chart chest cracked_mirror crumbs crystal desk display_case door drawer fireplace floor_tiles grand_door grandfather_clock jar_shelf jewel_box music_box note oven painting petals pillar puzzle_box rose_dome rot_mirror rug rune stained_window standing_mirror table tapestry telescope throne vanity wall_safe wall_text wardrobe window witch_boss witch_sleeping`. 모르는 kind는 작은 금색 상자로 그려요 |
| `pos`, `rot` | `[x, y, z]` 미터, 각도. 아래 표면 위에 붙여 놓아요 |
| `inspect` | `{"text": {…}, "hint_code": "L1"}` |
| `back_text` | 3D 뷰어에서 물건을 뒤집으면 드러나는 글 |
| `diary` | `diaries`의 기록 id. 조사하면 모아져요 |
| `pickup` | `{"item": "아이템_id", "on_take": [효과]}` → 주울 수 있는 물건 |
| `use` | `{"item": "열쇠_id", "on_use": [효과]}` |
| `lock` | [자물쇠](#자물쇠) 참고 |
| `talk` | 대화 노드. [이야기](#이야기-대화-선택-기록-엔딩) 참고 |
| `toggle` | `{"states": 4}` → 돌리는 물건(거울, 레버). `toggle_groups`로 풀어요 |
| `hidden` | `true` → `reveal` 효과 전까지 안 보여요 |

## 자물쇠

| `type` | 입력 | `answer` 예 |
|---|---|---|
| `digits` | 숫자 다이얼 | `"0820"` |
| `letters` | A–Z 다이얼 | `"SALT"` |
| `direction` | ↑ ↓ ← → | `"UURD"` |

여러 단계 퍼즐 상자: 답 하나 대신 `"stages": [{type, length, answer, on_stage}, …]`를 써요. `on_open`은 마지막 단계 뒤에 실행돼요.
`needs: ["flag"]`와 `not_yet_msg`를 쓰면 다른 일이 일어나기 전까지 자물쇠가 열리지 않아요.

## 효과

무언가 일어날 때(`on_open`, `on_use`, `on_stage`, 대화 선택) 효과 목록이 실행돼요.

`open` · `anim` · `reveal` · `remove` · `give` · `flag` · `unflag` · `msg` · `scene` · `event` · `goto` · `fx` · `boss` · `escape`

뜻은 [05 · 구조 › 테마 엔진](../../../05-Architecture/README/README.ko.md#9-테마-엔진)에 있어요. `{"escape": true}`는 게임을 끝내고 엔딩을 골라요.

## 이야기: 대화, 선택, 기록, 엔딩

```json
"talk": [
  {"id": "r1", "who": "RAVEN",
   "lines": [{"who": "RAVEN", "text": {"ko": "새장을 열어 줄래?"}}],
   "choices": [
     {"id": "free", "label": {"ko": "열어 준다"}, "effects": [{"flag": "freed"}],
      "reply": [{"who": "RAVEN", "text": {"ko": "고마워!"}}]},
     {"id": "later", "label": {"ko": "아직은…"}}
   ]}
]
```

- 엔진은 `needs`를 모두 만족하는 노드 중 **마지막** 것을 보여 줘요. 그래서 이야기가 진행되면 뒤 노드가 이어받아요.
- **효과가 있는** 선택만 기억해요(🔒 *되돌릴 수 없음* 표시). 효과가 없는 선택은 다시 고를 수 있어요.
- 나쁜 선택마다 `{"unflag": "…"}`가 있는 뒤 노드를 만들어서, 플레이어가 언제든 바로잡을 수 있게 하세요.

엔딩은 탈출할 때 순서대로 확인해요. `needs`를 모두 만족하는 첫 엔딩이 나오고, 마지막 엔딩(`needs` 없음)이 기본이에요.

```json
"endings": [
  {"id": "bad",  "kind": "bad",    "needs": ["took_crown"], "title": {…}, "lines": […]},
  {"id": "true", "kind": "true",   "needs": ["freed", "d_note"], "title": {…}, "lines": […]},
  {"id": "out",  "kind": "normal", "title": {…}, "lines": […]}
]
```

`needs` 항목에는 플래그, 열린 물건, 기록 id, 아이템을 쓸 수 있어요.

## 제한과 팁

- ConfigMap 하나는 모두 합쳐 **1 MiB**까지예요. 테마 여러 개를 넣기에 충분해요.
- 업적은 기본 테마 다섯 개만 알아요. 사용자 테마도 코인, 등급, 기록, 엔딩은 줘요.
- 큰 테마는 Python으로 쓰는 게 편해요. 기본 JSON을 만드는 [`tools/themes/`](../../../../tools/themes/)의 생성기(`common.py`, `theme_*.py`)를 참고하세요.
- 브라우저에서 직접 걸어 다니며 확인하세요. 겹치는 물건이 없는지, 모든 단서가 읽히는지.

---

다음: [06-6 · 설정값 참고 →](../../06-Settings-Reference/README/README.ko.md)
