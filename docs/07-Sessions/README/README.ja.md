# 07 · セッション

[English](../README.md) | [한국어](README.ko.md) | **日本語** | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← ドキュメント](../../README/README.ja.md) · 前へ：[06 · 構成](../../06-Configuration/README/README.ja.md) · 次へ：[08 · トラブルシューティング →](../../08-Troubleshooting/README/README.ja.md)

このページには2種類の「セッション」があります。

- **Part A — ゲームセッション：** プレイヤーがログインしてから、そのルーム Pod が消えるまでに起こること。
- **Part B — 開発セッション：** このプロジェクトが会話を重ねてどのように作られ、そのたびに何が変わったか。

---

# Part A — ゲームセッション

## A1. 身元：ニックネーム → プレイヤー id

パスワードはありません。`POST /api/login {"name": "Alice"}` がニックネームを **プレイヤー id**（`pid`）に変換します：小文字にし、使えない文字は `_` に置き換え、最大 24 文字（`alice`）。プロフィールは `players/<pid>.json` です。ブラウザーは pid を `localStorage`（`escape.pid`）に保存し、すべてのリクエストで `X-Player` ヘッダーとして送ります（URL エンコードされるので、韓国語、日本語、中国語のニックネームも使えます）。

同じニックネームをもう一度入力すれば、同じプロフィールの続きから遊べます — 同じサーバーに接続できる端末なら、どの端末からでも。

## A2. ゲームセッションのライフサイクル

```mermaid
stateDiagram-v2
  [*] --> Booking: POST /api/book
  Booking --> PodRoom: Pod Ready 最大 90 秒
  Booking --> LocalRoom: Pod オフ、上限到達、<br>または Pod 失敗
  PodRoom --> Playing
  LocalRoom --> Playing
  Playing --> Escaped: escape エフェクト
  Playing --> Failed: 時間切れ
  Playing --> Abandoned: 諦める / 退室
  Escaped --> Recorded: POST /api/finish
  Failed --> Recorded
  Abandoned --> Recorded
  Recorded --> Deleted: 最後のメンバーが退室 →<br>kubectl delete pod
  Deleted --> [*]
```

| 段階 | ロビーがすること | 見る場所 |
|---|---|---|
| **予約** | テーマが開放済みかを確認し、このプレイヤーの古いセッションがあれば終了させ（記録はしない）、4文字の **参加コード** を作る | `sessions.book` |
| **ルームの起動** | `ESCAPE_SESSION_PODS=1` で rooms < `ESCAPE_MAX_ROOMS` なら：Pod を `kubectl apply` し、Ready になるまで `kubectl wait` し、その IP を読む。そうでなければ — または何かが失敗したら — ロビーのメモリで `Run` を動かす | `_start_pod`、`_pod_manifest` |
| **消耗品** | プレイヤーが持ち込むことにした砂時計 / ヒント券を適用する | `book` → `action(…, "consumable")` |
| **プレイ** | すべての `/api/run/<action>` をルーム（Pod IP またはメモリ）に転送する | `sessions.action` |
| **終了** | ルームに最終状態を問い合わせ、黄金の鍵、評価、記録、エンディング、実績をプロフィールに書き込む | `end_session` → `store.finish` |
| **後片付け** | パーティーからプレイヤーを外す。誰も残っていなければ、バックグラウンドで Pod を削除する（`--wait=false`） | `end_session` |

## A3. 忘れられたルームに対する3つの安全策

プレイヤーはゲームの途中でブラウザーを閉じてしまうかもしれません。次の3つが、ルームが永遠に残らないようにしています。

| 安全策 | いつ | 誰が |
|---|---|---|
| ゲームのタイマー | テーマの分数が過ぎると、ゲームの状態が `failed` になる | `Run._tick` |
| **reaper** スレッド | 60秒ごとに、*分数 + 30分*（協力プレイのパーティーは +60分）より古いセッションを終了させる | `sessions.reap` |
| `activeDeadlineSeconds` | *分数 × 60 + 1800* 秒後に Kubernetes が Pod を終了させる | ルーム Pod の spec |

reaper は、おかしなセッションが1つあっても決して止まらないように包まれています（`try/except` の中の `_reap_once`）。

## A4. 協力プレイのセッション

```mermaid
sequenceDiagram
  participant A as Alice ホスト
  participant L as ロビー
  participant R as ルーム Pod
  participant B as Bob
  A->>L: "tower" を予約 → コード KQ7M
  L->>R: Pod を作成
  B->>L: POST /api/party/join {code:"KQ7M"}
  L->>L: 両方の pid に同じセッションオブジェクト
  loop 300 ms ごと
    A->>L: /api/run/pos
    B->>L: /api/run/pos
    L->>R: pos → players, rev
  end
  B->>L: finish - 退室
  L->>L: Bob は "abandoned" として記録、Alice はプレイを続ける
  A->>L: finish - 脱出成功
  L->>R: kubectl delete pod - 最後のメンバー
```

- 1つの `SESSIONS` 項目をパーティーのメンバー全員が共有し、全員が同じルームを指します。
- `ESCAPE_MAX_PARTY`（既定 4）がメンバー数を制限します。5人目には *部屋が満員です* と表示されます。
- すでに別のセッションにいる状態で参加すると、先にそのセッションが終了します。
- ゲームがまだ `playing` のうちに退室したメンバーは **途中棄権** として記録され、ルームは他のメンバーのために動き続けます。

## A5. 何が、いつ保存されるか

プロフィールを書き込むのは **ロビーだけ** で、JSON としてアトミックに書き込みます（`.tmp` に書いてから名前を変更）。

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

| タイミング | 書き込まれるもの |
|---|---|
| 初回ログイン | 黄金の鍵 200 とヒント券 1枚を持つ新しいプロフィール |
| ショップでの購入、キャラクターの変更、チュートリアルの完了 | その変更 |
| ゲームの終了（脱出成功、失敗、途中棄権） | 黄金の鍵、プレイ回数、統計、見つけた記録、クリアとベストタイム、エンディング、実績 |
| *設定 → 進行状況をリセット* | 同じ名前のまっさらなプロフィール |

ルーム Pod は決してファイルを書きません — クラッシュしても、ディスク上のものは何も失われません。

## A6. ロビーが再起動したとき

進行中のセッションはロビーのメモリにあります。ロビーの Pod が再起動すると（更新、`set env`、ノードの再起動）：

- ディスク上のプロフィールは無事です。
- 進行中のゲームは失われます — プレイヤーはタイトル画面に戻り、もう一度予約します。
- 古いルーム Pod は、`activeDeadlineSeconds` が削除するまで取り残されます。`build-and-deploy.sh` はそれらをすぐに削除します。手作業なら：`kubectl -n escape-rooms delete pod -l app=escape-room`。

だからロビーは `replicas: 1` と `strategy: Recreate` で動いているのです。セッションを外部ストア（Redis、データベース）に置けば、ロビーのレプリカを複数にできます — ロードマップにあるアイデアです。

## A7. セッションをリアルタイムで見る

```bash
kubectl -n escape-rooms get pods -L theme,player -o wide -w
kubectl -n escape-system logs deploy/escape-lobby -f
curl -s http://192.168.126.100/api/rooms | python3 -m json.tool    # 稼働状況
```

---

# Part B — 開発セッション

プロジェクトがどのように育ったかを、起きた順に紹介します。各ステップに、プレイヤーやクラスタの運用者が気づいたことと、変更したことを載せています。各修正の詳細は [08 · トラブルシューティング](../../08-Troubleshooting/README/README.ja.md) と [変更履歴](../../../CHANGELOG/CHANGELOG.ja.md) にあります。

```mermaid
timeline
  title クラスタ実習から ONCE UPON AN ESCAPE v0.1.0 へ
  クラスタ : VMware 上の VM 3台 : kubeadm、Calico、MetalLB : .100 でテストアプリ
  最初のゲーム : ORBIT プロトタイプ : テーマごとに1部屋 : ロビー + ルーム Pod
  再設計 : 童話のテーマ : それぞれ4エリア : ストーリー、エンディング、協力プレイ
  磨き上げ : 手のない一人称視点 : アニメーション : 話し手の肖像
  フェアプレイ : 選択を取り消せる : バグの一掃
  エディション : Web、Windows .exe : スタンドアロン
  公開 : GitHub、6か国語 : 2つのリリース
```

| # | セッション | 起きたこと | 結果 |
|---|---|---|---|
| 1 | **クラスタの構築** | VMware NAT 上の Debian 13 の VM 3台。ぶつかった問題：apt が DVD を指している、ワーカーでの `kubectl`、Calico の CNI パス、`ContainerCreating` のまま止まる Pod、コンソールでハングルが `♦` と表示される | `cluster/01–06` のスクリプトとその修正 |
| 2 | **クラスタ上の最初のゲーム** | 最初のプロトタイプ（*ORBIT*）がアイデアを証明した：MetalLB の IP の裏で **予約ごとに1つの Pod** を作るロビー。注入された `ORBIT_*` のサービス変数によるクラッシュから、`enableServiceLinks: false` が生まれた | ロビー / ルーム Pod のアーキテクチャ |
| 3 | **「本物の脱出ゲームにして」** | フィードバック：テーマごとに1部屋では物足りない。もっとストーリーを、キャラクターのカスタマイズを、`Tab` での組み合わせのためのヘルプを、実績を、そしてずっと良い 3D を | 童話のテーマ5つ × 4エリア、カットシーン、記録、NPC との会話、3種類のエンディング、チュートリアル、実績23個、ショップと見た目アイテム、協力プレイ、CC0 のフォトスキャンアセット |
| 4 | **グラフィックの見直し** | 「1枚の画面に情報が多すぎる。手が明るすぎる。本が浮いている」 | 手のない純粋な一人称視点、ランタンの光を頭上に移動、オブジェクトを面に吸着、重複したモデルを削除、錠 / 扉 / 箱のアニメーション |
| 5 | **部屋の間で動けなくなる** | エリア 2 からエリア 1 に戻ると、プレイヤーが動けなくなった | 到着地点を机の中から移動、落とし戸を移動、移動処理に `nearestFree()` と重なりからの脱出を追加、`check_space.py` テスト |
| 6 | **他のゲームから学ぶ** | 人気の脱出ゲームを研究：テキストの上の話し手の肖像、より分かりやすい手がかりの記号、ヒントコード | すべての話し手に肖像、手がかり ↔ 錠の記号、裏面に手がかりがある 3D オブジェクトビューアー |
| 7 | **「必ず解けるようにしなければ」** | カラスの *Later* の選択が、もう一方の選択を閉ざしてしまった | エフェクトのある選択だけを記録、取り消せない選択には 🔒 の印、すべてのテーマに悪い選択を取り消す **やり直しの会話** を用意。バグの総点検（キーハンドラーのリーク、協力プレイでの諦め、reaper の堅牢性、ログ出力のクラッシュ、韓国語の名前による Pod ラベル、英語でしか解けない謎を数字に置き換え） |
| 8 | **2つのエディション** | 「遊びたいだけの人が、Kubernetes なしで手に入れられない？」 | Web 版（ルールはブラウザーで）、Windows の `.exe`、スタンドアロンの zip。Kubernetes 版がメインのプロジェクトであることは変わらない |
| 9 | **公開** | GitHub リポジトリ、6か国語のドキュメント、Issue フォーム、2つのリリース | このリポジトリ |

---

次へ：[08 · トラブルシューティング →](../../08-Troubleshooting/README/README.ja.md)
