# 06-5 · カスタムテーマ

[English](../README.md) | [한국어](README.ko.md) | **日本語** | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← 06-4 · Docker とスタンドアロン](../../04-Docker-Standalone/README/README.ja.md) · 次へ：[06-6 · 設定リファレンス →](../../06-Settings-Reference/README/README.ja.md)

テーマは1つの JSON ファイルです。フォルダー（スタンドアロン）または ConfigMap（Kubernetes）に入れるだけでロビーに表示されます — コードもイメージの再ビルドも不要です。

## 目次

- [例を試す](#例を試す)
- [Kubernetes で読み込む](#kubernetes-で読み込む)
- [Kubernetes なしで読み込む](#kubernetes-なしで読み込む)
- [読み込む前にテストする](#読み込む前にテストする)
- [ファイルのフィールドを1つずつ](#ファイルのフィールドを1つずつ)
- [オブジェクト](#オブジェクト)
- [錠](#錠)
- [エフェクト](#エフェクト)
- [ストーリー：会話、選択、記録、エンディング](#ストーリー会話選択記録エンディング)
- [制限とコツ](#制限とコツ)

## 例を試す

[`examples/custom-theme/lantern.json`](../../../../examples/custom-theme/lantern.json) は、10分で遊べる1部屋のテーマです：メモの置かれたテーブル、ランタンのセット、そして4桁の錠が付いた扉。出発点として使ってください。

## Kubernetes で読み込む

ロビーは、`escape-custom-themes` という名前の **任意の** ConfigMap を `/extra-themes` にマウントします。`<id>.json` のキーがそれぞれ1つのテーマになります。

```bash
kubectl -n escape-system create configmap escape-custom-themes \
  --from-file=examples/custom-theme/lantern.json
# ファイルを増やすなら --from-file=… を追加。更新するには：
kubectl -n escape-system create configmap escape-custom-themes \
  --from-file=examples/custom-theme/lantern.json --dry-run=client -o yaml | kubectl apply -f -
kubectl -n escape-system rollout restart deployment/escape-lobby
```

カスタムテーマがルーム Pod に届く仕組み：ルーム Pod は ConfigMap をマウントしません。カスタムテーマを予約すると、ロビーがテーマの JSON 全体を環境変数 `ESCAPE_THEME_INLINE` でルーム Pod に渡します。

> [!NOTE]
> ファイル名（`.json` を除く）は、テーマの `"id"` と同じでなければなりません。組み込みテーマの id（`tower`、`rose`、`candy`、`mirror`、`midnight`）は、この方法では置き換えられません。

## Kubernetes なしで読み込む

`ESCAPE_EXTRA_THEMES` にフォルダーを指定します。

```bash
mkdir -p my-themes && cp examples/custom-theme/lantern.json my-themes/
ESCAPE_SESSION_PODS=0 ESCAPE_EXTRA_THEMES="$PWD/my-themes" python3 -m server.main
```

Docker Compose ではボリューム `- ./my-themes:/extra-themes:ro` を追加します（既定のパスは `/extra-themes`）。

JSON にエラーがあるテーマファイルは、何も言わずに **スキップ** されます。テーマが表示されなければ、まずテストしてみてください。

## 読み込む前にテストする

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

## ファイルのフィールドを1つずつ

テキストのフィールドは **言語マップ** です：`{"en": "…", "ko": "…"}`。ない言語は英語、次に韓国語で代用されます。少なくとも `en` は書いてください。

| フィールド | 型 | 例 | 補足 |
|---|---|---|---|
| `id` | 文字列 | `"lantern"` | ファイル名と同じ |
| `order` | 数値 | `6` | ロビーでの並び順（組み込みは 1〜5） |
| `poster` | 文字列 | `"tower"` | ポスターを再利用：`tower`、`rose`、`candy`、`mirror`、`midnight` |
| `title`, `tagline`, `story`, `genre` | テキスト | | カードに表示される |
| `difficulty`, `fear`, `activity` | 0〜5 | `1`, `0`, `1` | カードの星の数 |
| `minutes` | 数値 | `10` | 制限時間 |
| `unlock` | オブジェクト / null | `{"clears": 1}` | `null` = 最初から開放 |
| `ticket_price` | 数値 | `0` | ショップでの利用券の値段 |
| `zones` | テキストのリスト | `[{"en": "Lantern room"}]` | エリア名。インデックス = `room.zone` |
| `palette` | オブジェクト | `{"wall": "stone", "floor": "wood", "light": "#ffb46b", …}` | 部屋の色、霧、空、任意で `hdri` |
| `rooms` | リスト | 下を参照 | 部屋ごとに1項目 |
| `spawn` | オブジェクト | `{"pos": [0, 2], "yaw": 0}` | スタート地点 `[x, z]` |
| `speakers` | オブジェクト | `{"RAVEN": {"name": {…}, "color": "#…", "portrait": "raven"}}` | 会話の話し手 |
| `intro`, `scenes` | 行 / オブジェクト | `[{"who": "NARR", "text": {…}}]` | オープニングのカットシーンと名前付きのシーン |
| `diaries` | オブジェクト | `{"d_note": {"title": {…}, "text": {…}}}` | 手帳に入る記録 |
| `items` | オブジェクト | `{"rope": {"icon": "🪢", "name": {…}, "desc": {…}}}` | インベントリのアイテム |
| `combos` | リスト | `[{"a": "rope", "b": "hook", "result": "rope_hook"}]` | A + B → C のレシピ |
| `objects` | リスト | [オブジェクト](#オブジェクト) を参照 | 操作できるものすべて |
| `hints` | オブジェクト | `{"L1": [{…nudge…}, {…answer…}]}` | ヒントコード → 2段階 |
| `endings` | リスト | [ストーリー](#ストーリー会話選択記録エンディング) を参照 | 最後のものが予備 |
| `solution`, `expect_ending` | リスト / 文字列 | | テストでのみ使う |

部屋は次のように書きます。

```json
{"id": "main", "zone": 0, "origin": [0, 0], "size": [6, 6], "h": 3.5,
 "wall": "stone", "floor": "wood", "doors": [], "ambience": ["wind"]}
```

`origin` はメートル単位の部屋の中心 `[x, z]` です。部屋どうしは遠く離して置き（組み込みテーマは 20 m 間隔）、`goto` エフェクトでつなぎます。

## オブジェクト

```json
{"id": "exit", "kind": "door", "room": "main", "pos": [0, 0, -3], "rot": 0,
 "name": {"en": "Door"},
 "inspect": {"hint_code": "L1", "text": {"en": "A door with a 4-digit lock."}},
 "lock": {"type": "digits", "length": 4, "answer": "2026",
          "on_open": [{"msg": {"en": "The door swings open!"}}, {"escape": true}]}}
```

| フィールド | 意味 |
|---|---|
| `kind` | 見た目。使えるもの：`altar barrel bars bed book bookshelf cabinet cage candelabra chair chandelier chart chest cracked_mirror crumbs crystal desk display_case door drawer fireplace floor_tiles grand_door grandfather_clock jar_shelf jewel_box music_box note oven painting petals pillar puzzle_box rose_dome rot_mirror rug rune stained_window standing_mirror table tapestry telescope throne vanity wall_safe wall_text wardrobe window witch_boss witch_sleeping`。未知の kind は小さな金色の箱として描かれる |
| `pos`, `rot` | `[x, y, z]` のメートルと角度。オブジェクトは下にある面の上に吸着される |
| `inspect` | `{"text": {…}, "hint_code": "L1"}` |
| `back_text` | プレイヤーが 3D ビューアーでオブジェクトを裏返したときに現れるテキスト |
| `diary` | `diaries` の記録 id。調べたときに集められる |
| `pickup` | `{"item": "item_id", "on_take": [effects]}` → オブジェクトを拾えるようになる |
| `use` | `{"item": "key_id", "on_use": [effects]}` |
| `lock` | [錠](#錠) を参照 |
| `talk` | 会話のノード。[ストーリー](#ストーリー会話選択記録エンディング) を参照 |
| `toggle` | `{"states": 4}` → 回せるオブジェクト（鏡、レバー）。`toggle_groups` で解く |
| `hidden` | `true` → `reveal` エフェクトまで見えない |

## 錠

| `type` | 入力 | `answer` の例 |
|---|---|---|
| `digits` | 数字のダイヤル | `"0820"` |
| `letters` | A〜Z のダイヤル | `"SALT"` |
| `direction` | ↑ ↓ ← → | `"UURD"` |

多段階のパズルボックス：答えを1つにする代わりに `"stages": [{type, length, answer, on_stage}, …]` を使います。`on_open` は最後の段階の後に実行されます。
`needs: ["flag"]` と `not_yet_msg` を使うと、別の何かが起こるまで錠を閉じたままにできます。

## エフェクト

何かが起こったとき（`on_open`、`on_use`、`on_stage`、会話の選択）に、エフェクトのリストが実行されます。

`open` · `anim` · `reveal` · `remove` · `give` · `flag` · `unflag` · `msg` · `scene` · `event` · `goto` · `fx` · `boss` · `escape`

それぞれの意味は [05 · アーキテクチャ › テーマエンジン](../../../05-Architecture/README/README.ja.md#9-テーマエンジン) に載っています。`{"escape": true}` はゲームを終了し、エンディングを選びます。

## ストーリー：会話、選択、記録、エンディング

```json
"talk": [
  {"id": "r1", "who": "RAVEN",
   "lines": [{"who": "RAVEN", "text": {"en": "Open my cage?"}}],
   "choices": [
     {"id": "free", "label": {"en": "Open it"}, "effects": [{"flag": "freed"}],
      "reply": [{"who": "RAVEN", "text": {"en": "Thank you!"}}]},
     {"id": "later", "label": {"en": "Not yet…"}}
   ]}
]
```

- エンジンは `needs` がすべて満たされたノードのうち **最後の** ものを表示します。そのため、ストーリーが進むにつれて後のノードが引き継ぎます。
- 記憶されるのは **エフェクトのある** 選択だけです（🔒 *取り消し不可* と表示されます）。エフェクトのない選択は何度でも選べます。
- 悪い選択には必ず、`{"unflag": "…"}` を持つ後のノードを用意し、プレイヤーがいつでもやり直せるようにしてください。

エンディングは、プレイヤーが脱出したときに順番にチェックされます。`needs` がすべて満たされた最初のものが選ばれ、最後のエンディング（`needs` なし）が予備になります。

```json
"endings": [
  {"id": "bad",  "kind": "bad",    "needs": ["took_crown"], "title": {…}, "lines": […]},
  {"id": "true", "kind": "true",   "needs": ["freed", "d_note"], "title": {…}, "lines": […]},
  {"id": "out",  "kind": "normal", "title": {…}, "lines": […]}
]
```

`needs` の項目には、フラグ、開けたオブジェクト、記録 id、アイテムを書けます。

## 制限とコツ

- ConfigMap に入るのは合計で最大 **1 MiB** です — テーマいくつかには十分です。
- 実績が知っているのは組み込みの5つのテーマだけです。カスタムテーマでも黄金の鍵、評価、記録、エンディングは得られます。
- 大きなテーマは Python で書く方が楽です：組み込みの JSON ファイルを書き出しているジェネレーター [`tools/themes/`](../../../../tools/themes/)（`common.py`、`theme_*.py`）を見てください。
- ブラウザーで通しプレイを確認しましょう：歩き回って、重なっているものがないか、すべての手がかりが読めるかを確かめてください。

---

次へ：[06-6 · 設定リファレンス →](../../06-Settings-Reference/README/README.ja.md)
