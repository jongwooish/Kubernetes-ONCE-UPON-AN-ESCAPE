# 05 · アーキテクチャ

[English](../README.md) | [한국어](README.ko.md) | **日本語** | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← ドキュメント](../../README/README.ja.md) · 前へ：[04 · 概念](../../04-Concepts/README/README.ja.md) · 次へ：[06 · 構成 →](../../06-Configuration/README/README.ja.md)

ゲームがどのように組み立てられているか：サーバー、ブラウザークライアント、テーマエンジン、そして同じコードが4つのエディションでどう動くのかを説明します。

## 目次

1. [設計の目標](#1-設計の目標)
2. [1つのコードベース、4つのエディション](#2-1つのコードベース4つのエディション)
3. [Kubernetes 版](#3-kubernetes-版)
4. [サーバーのモジュール](#4-サーバーのモジュール)
5. [ブラウザークライアントのモジュール](#5-ブラウザークライアントのモジュール)
6. [錠を開けるときに起こること](#6-錠を開けるときに起こること)
7. [テーマを予約する](#7-テーマを予約する)
8. [協力プレイの同期](#8-協力プレイの同期)
9. [テーマエンジン](#9-テーマエンジン)
10. [答えを秘密にする](#10-答えを秘密にする)
11. [グラフィックスパイプライン](#11-グラフィックスパイプライン)
12. [Web 版のオフラインエンジン](#12-web-版のオフラインエンジン)
13. [Windows アプリ](#13-windows-アプリ)
14. [ビルドとリリースのパイプライン](#14-ビルドとリリースのパイプライン)

---

## 1. 設計の目標

| 目標 | 決めたこと |
|---|---|
| どこでも簡単に動かせる | Python の **標準ライブラリのみ** — `pip install` なし、フレームワークなし |
| 本物の Kubernetes ワークロード | 予約のたびに、Kubernetes API を通して **本物の Pod** を作成・削除する |
| 公平な謎解き | 答えは **サーバーでチェック** する。ブラウザーが答えを受け取ることはない |
| きれいだけど軽い | 3D の描画は **ブラウザーで** 行う（three.js）。サーバーはルールをチェックするだけ |
| どこでも同じゲーム | 1つのルールエンジン（`server/run.py`）をロビー、ルーム Pod、スタンドアロン版、Windows アプリで使う。Web 版には忠実な JavaScript 移植版 |
| コードなしでコンテンツを追加 | テーマは **JSON データ**。ConfigMap でテーマを追加できる |

## 2. 1つのコードベース、4つのエディション

```mermaid
flowchart TB
  subgraph CODE["同じリポジトリ"]
    S[server/*.py<br>ルール + HTTP]
    W[web/<br>three.js クライアント]
    D[data/themes/*.json]
  end
  CODE --> K8S["☸️ Kubernetes<br>ロビー Pod + ルーム Pod"]
  CODE --> SA["🐍 スタンドアロン<br>1つの Python プロセス"]
  CODE --> EXE["🪟 Windows アプリ<br>PyInstaller .exe"]
  CODE --> WEB["🌐 Web 版<br>GitHub Pages、サーバーなし"]
```

| | ルールが動く場所 | ルームの置き場所 | セーブ | 協力プレイ |
|---|---|---|---|---|
| ☸️ Kubernetes | ロビー Pod + **予約ごとに1つのルーム Pod** | namespace `escape-rooms` | `kube-cp` の hostPath `/var/lib/escape` | ✅ |
| 🐍 スタンドアロン | 1つの Python プロセス | メモリ内（`ESCAPE_SESSION_PODS=0`） | `.save/` または `./save/` | ✅ |
| 🪟 Windows アプリ | `.exe` の中の1つの Python プロセス | メモリ内 | `%LOCALAPPDATA%\OnceUponAnEscape\save` | ✅ |
| 🌐 Web | ブラウザー（`web/js/offline.js`） | ページ内 | `localStorage` | — |

「ルーム Pod」と「メモリ内」の切り替えは、環境変数1つで行います。Pod の作成に失敗した場合（または `ESCAPE_MAX_ROOMS` の上限に達した場合）、ロビーは自動的に **メモリ内のルームに切り替える** ので、プレイヤーが断られることはありません。

## 3. Kubernetes 版

```mermaid
flowchart LR
  B([ブラウザー]) -->|http://192.168.126.100| LB[MetalLB IP]
  LB --> SVC[Service escape :80]
  SVC --> L["escape-lobby Pod :8080<br>ESCAPE_MODE=lobby<br>Web · ショップ · 予約 · プロフィール"]
  L -->|kubectl apply / wait / delete| API[(Kubernetes API)]
  API --> R1["room-tower-a1b2c3<br>ESCAPE_MODE=room"]
  API --> R2["room-mirror-d4e5f6<br>ESCAPE_MODE=room"]
  L -->|POST /room/&lt;action&gt;| R1
  L -->|POST /room/&lt;action&gt;| R2
  L --- P[(/save<br>players/*.json)]
```

- **ロビー** は Web クライアントを配信し、プレイヤーのプロフィールを保持し、ショップのアイテムを売り、進行中のセッションの一覧を管理します。
- **ルーム Pod** はちょうど1つの `Run`（1つのテーマ、1回のゲーム）だけを動かし、それ以外は何もしません。ディスクも Service も持ちません。
- ブラウザーが話す相手はロビーだけです。ロビーはゲームのアクションを、Pod IP を使って正しいルーム Pod に転送します。

## 4. サーバーのモジュール

すべて [`server/`](../../../server/) にあります — Python で約 1,300 行です。

| ファイル | 役割 |
|---|---|
| `main.py` | HTTP サーバー（`ThreadingHTTPServer`）。`web/` を配信し、ロビーモードでは `/api/*`、ルームモードでは `/room/*` をルーティングし、`ESCAPE_ASSET_DIR` が設定されていればそこから `/assets/` を配信する |
| `sessions.py` | 予約。ルーム Pod の作成（`_pod_manifest`、`_start_pod`）、アクションの転送（`action` → `_room_call`）、協力プレイの参加コード、セッションの終了、忘れられたセッションを片付けるバックグラウンドの **reaper**、そして稼働状況（`rooms`） |
| `run.py` | **ルールエンジン。** 1つの `Run` = 1回のゲーム：インベントリ、開いた錠、フラグ、トグル、ヒント、記録、会話、選択、ボス、エンディング、協力プレイの位置、`rev` カウンター。`dispatch(action, body)` が HTTP のアクションをメソッドに対応付ける |
| `store.py` | プレイヤーのプロフィール（ニックネームごとに1つの JSON）：黄金の鍵、ショップ、見た目アイテム、開放状況、ベスト記録、エンディング、物語の記録、評価、ランキング |
| `achievements.py` | 23個の実績：それぞれに `check(profile, context)` 関数と報酬 |
| `themes.py` | `data/themes/*/theme.json` と `/extra-themes` のカスタムテーマを読み込む。`public()` はテーマをブラウザーに送る前に秘密の部分をすべて取り除く |

## 5. ブラウザークライアントのモジュール

すべて [`web/js/`](../../../web/js/) にあります — ES モジュールで、ビルド手順はありません。three.js 0.170 は `index.html` の import map を通して CDN から読み込みます。

| ファイル | 役割 |
|---|---|
| `main.js` | ゲームループとつなぎ役：ログイン → ロビー → ルーム、入力、タイマー、協力プレイのポーリング、サーバーの結果の反映 |
| `api.js` | `X-Player` ヘッダー付きの `fetch` ラッパー。Web 版では `offline.js` に切り替わる |
| `offline.js` | Web 版のための `run.py` + `store.py` + `achievements.py` の JavaScript 移植版 |
| `world.js` | three.js のシーン：部屋、ライト、HDRI、ポストプロセス、衝突判定、扉、カメラ、他のプレイヤー |
| `props.js` | 各オブジェクト（机、箱、鏡 …）を glTF モデルまたは組み込みの形状から作り、アニメーションも付ける |
| `assets.js` / `materials.js` | ダウンロードした Poly Haven のモデル、PBR テクスチャ、HDRI を読み込む。なければ手続き的なマテリアルで代用する |
| `avatar.js` | プレビュー用と協力プレイの仲間用の 3D キャラクター |
| `hud.js` | ゲーム中のウィンドウ：調べる、3D オブジェクトビューアー、錠、ヒントフォン、手帳、トースト |
| `screens.js` | タイトル、ログイン、ロビーのタブ、ショップ、キャラクター、実績、ランキング、設定、チュートリアル、結果 |
| `story.js` / `portraits.js` | 話し手の肖像（SVG）付きのカットシーンと会話 |
| `posters.js` | テーマのポスターアート |
| `sfx.js` | WebAudio で作る効果音と部屋の環境音（音声ファイルなし） |
| `i18n.js` / `settings.js` | `web/i18n/*.json` の6か国語の文字列。設定は `localStorage` に保存 |

## 6. 錠を開けるときに起こること

```mermaid
sequenceDiagram
  autonumber
  participant B as ブラウザー main.js
  participant L as ロビー sessions.action
  participant R as ルーム Pod run.Run
  B->>L: POST /api/run/unlock {obj:"chest", code:"0820"}<br>X-Player: <your id>
  L->>L: あなたのセッションを探す → Pod IP
  L->>R: POST http://10.244.1.23:8080/room/unlock
  R->>R: コードを正規化し、答えと比べる
  R-->>L: {ok:true, effects:[{open:"chest"}, {reveal:"letter"}], state:{…, rev:42}}
  L-->>B: 同じ JSON
  B->>B: 開くアニメーションを再生し、新しいオブジェクトを表示し、HUD を更新
```

- 答えはルーム Pod の中にとどまります。ブラウザーが知るのは、コードが正しかった *かどうか* だけです。
- 成功したアクションはすべて **新しい状態の全体** を返し、`rev` を増やします。

## 7. テーマを予約する

```mermaid
sequenceDiagram
  autonumber
  participant B as ブラウザー
  participant L as ロビー
  participant K as Kubernetes API
  participant R as 新しいルーム Pod
  B->>L: POST /api/book {theme:"tower", use:{hourglass:1}}
  L->>L: テーマは開放済み？ rooms < ESCAPE_MAX_ROOMS？
  L->>K: kubectl apply - Pod room-tower-xxxxxx
  K->>R: escape.io/image=ready のノードに配置し、コンテナを起動
  L->>K: kubectl wait --for=condition=Ready - 最大 90 秒
  R-->>K: readiness /room/health OK
  L->>K: Pod IP を取得
  L-->>B: {ok, session:{mode:"pod", pod, node, code:"KQ7M"}, state}
  Note over B,R: … プレイ中 …
  B->>L: POST /api/finish
  L->>R: 最終状態
  L->>L: store.finish → 黄金の鍵、評価、エンディング、実績
  L->>K: kubectl delete pod - 待たない
```

タイムアウト、reaper、協力プレイからの退出を含むライフサイクルの全体は、[07 · セッション](../../07-Sessions/README/README.ja.md) にあります。

## 8. 協力プレイの同期

協力プレイは、標準ライブラリの範囲に収めるため、WebSocket ではなく **ポーリング** を使います。

| タイマー | 間隔 | リクエスト | 目的 |
|---|---|---|---|
| `tick` | 250 ms | （ローカル） | タイマー表示、案内表示 |
| `sendPos` | 300 ms | `POST /api/run/pos` | 自分の位置を送り、仲間の位置、`rev`、状態、残り時間を受け取る |
| `sync` | 5 s | `POST /api/run/state` | 安全策としての全体の状態 |

`pos` が **違う `rev`** を返したら、クライアントはすぐに全体の状態を取得します。そのため、仲間が錠を開けると、約 0.3 秒以内に全員にそれが見えます。6秒間位置を送ってこない仲間は、画面から消えます。

パーティーのメンバー全員が **1つの `Run`** を（1つのルーム Pod の中で）共有します。退出しても、そのプレイヤーに *途中棄権* が記録されるだけです。最後のメンバーが退出したときに Pod が削除されます。

## 9. テーマエンジン

テーマは [`tools/themes/`](../../../tools/themes/) が生成する JSON ファイル（[`data/themes/<id>/theme.json`](../../../data/themes/)）です。主な部分は次のとおりです。

| キー | 内容 |
|---|---|
| `title`, `tagline`, `story`, `genre`, `difficulty`, `fear`, `activity`, `minutes`, `unlock`, `ticket_price` | カードの情報 |
| `zones`, `rooms`, `spawn`, `palette`, `decor` | 4つのエリア、その大きさと見た目 |
| `objects` | 調べられるものすべて：`inspect`、`take`、`lock`（または `lock.stages`）、`use`、`talk`、`toggle`、`hidden` |
| `items`, `combos` | インベントリのアイテムと A + B → C のレシピ |
| `toggle_groups` | 回したオブジェクトの組み合わせで解く仕掛け |
| `speakers`, `intro`, `scenes`, `diaries`, `endings` | ストーリー：肖像、カットシーン、記録、`needs` 付きのエンディング |
| `hints` | ヒントコード → ヒント段階のリスト |
| `solution`, `expect_ending` | 自動テストで使う完全な解答手順 |

起こる出来事は **エフェクト** のリストとして書きます。

| エフェクト | 意味 |
|---|---|
| `open` / `anim` | オブジェクトを開く / そのアニメーションを再生する |
| `reveal` / `remove` | 隠れたオブジェクトを表示する / オブジェクトを取り除く |
| `give` | アイテムをインベントリに入れる |
| `flag` / `unflag` | ストーリーのフラグを立てる / 下ろす（選択、エンディング） |
| `msg` | メッセージを表示する |
| `scene` / `event` | カットシーンを再生する / 実績のためにイベントを記録する |
| `goto` | プレイヤーを移動させる（新しいエリア） |
| `fx` | 音、ライトのちらつき、カメラの揺れ |
| `boss` | ボス戦を始める |
| `escape` | 出口 — ゲームを終了し、エンディングを決める |

会話（`talk`）はノードのリストです。エンジンは、`needs` を満たしているノードの中で最も進んだものを選びます。選択はエフェクトがあるときだけ記録されます。だからこそ *"Not yet…"* は何度でも選べ、**やり直しの会話**（`unflag`）で悪い選択を取り消せるのです。

`tools/themes/test_v2.py` は各テーマの `solution` を本物のエンジンでプレイし、期待したエンディングにたどり着くかをチェックします。`check_space.py` は、オブジェクトやスポーン地点が家具と重なっていないかをチェックします。

## 10. 答えを秘密にする

テーマをブラウザーに送る前に、`themes.public()` は次のものを取り除きます。

- すべての錠の `answer`（`stages` の中も含む）と `on_stage` エフェクト
- `hints`、`solution`、`toggle_groups` の解答
- シーンと会話の **エフェクト**（ブラウザーにはテキストは見えても、それで何が開くかは見えない）

ブラウザーはすべてをサーバーに問い合わせます。Web 版では設計上ルールがブラウザーで動くので、その気になればプレイヤーはデータを読めてしまいます — Web 版は手軽さのためのもので、競争のためのものではありません。

## 11. グラフィックスパイプライン

```mermaid
flowchart LR
  A[Poly Haven CC0<br>モデル · テクスチャ · HDRI] -->|scripts/fetch_assets.py| I[web/assets/ph/*<br>+ index.json]
  I --> G[GLTFLoader / RGBELoader]
  G --> S[three.js シーン<br>PBR マテリアル、影]
  S --> P[EffectComposer]
  P --> P1[GTAO<br>アンビエントオクルージョン]
  P1 --> P2[Outline<br>ハイライト]
  P2 --> P3[UnrealBloom<br>光のにじみ]
  P3 --> P4[SMAA<br>アンチエイリアス]
  P4 --> O[画面]
```

- `fetch_assets.py` は [`web/assets/manifest.json`](../../../web/assets/manifest.json) を読みます：モデル 61個（1k）、テクスチャ 16個（2k）、HDRI 8個（1k）。`index.json` を **相対** URL で書き出すので、同じファイルが `/` の下でも、GitHub Pages のサブパスの下でも、`.exe` からでも動きます。
- オブジェクトはレイキャストで面の上に吸着させるので、本は宙に浮かずテーブルの上に置かれます。
- **グラフィック品質** は重い処理を切り替えます：*低* = ブルームのみ、*中* = + 狙っているオブジェクトの金色の輪郭線と SMAA、*高（リアル）* = + アンビエントオクルージョン（GTAO）とソフトなリアルタイムの影。
- アセットがなくてもゲームが止まることはありません：すべての小道具に組み込みの代わりの形状があります。

## 12. Web 版のオフラインエンジン

`tools/build_static.py` は `web/` をコピーし、テーマデータを `data/themes/<id>.json` と `index.json` として書き出し、`window.ESCAPE_STATIC = true` を設定します。このモードでは、`api.js` はすべての呼び出しを `offline.js` の `offlineCall()` に送ります。`offline.js` は Python サーバーと同じルールを実装し、プロフィールを `localStorage` に保存します。

Node.js のテストが5つのテーマすべてを `offline.js` でプレイし、黄金の鍵、評価、エンディングを Python サーバーと比べます — どちらも同じ結果になります。

## 13. Windows アプリ

[`desktop/launcher.py`](../../../desktop/launcher.py) を PyInstaller で1つの `.exe` にまとめています。

1. `ESCAPE_SAVE_DIR`、`ESCAPE_ASSET_DIR` を `%LOCALAPPDATA%\OnceUponAnEscape\…` に、`ESCAPE_SESSION_PODS=0` に設定します。
2. 初回起動時に `fetch_assets.py` を実行し、3D アセットをそのフォルダーにダウンロードします。
3. 8080 から順に空いているポートを探し、`server.main` を起動します。
4. 既定のブラウザーを開きます。

## 14. ビルドとリリースのパイプライン

| ワークフロー | きっかけ | すること |
|---|---|---|
| [`pages.yml`](../../../.github/workflows/pages.yml) | `main` への push | `tools/build_static.py` → Web 版を GitHub Pages にデプロイ |
| [`release.yml`](../../../.github/workflows/release.yml) | タグ `play-v*` | Windows で `.exe` + スタンドアロンの zip をビルド → `RELEASE_NOTES_PLAY.md` と `SHA256SUMS.txt` 付きのリリース **🎮 Play** |
| [`release.yml`](../../../.github/workflows/release.yml) | タグ `k8s-v*` | Kubernetes の zip をビルド → `RELEASE_NOTES_K8S.md` と `SHA256SUMS.txt` 付きのリリース **☸️ Kubernetes** |
| [`privacy-check.yml`](../../../.github/workflows/privacy-check.yml) | `main` への push / PR | 鍵、トークン、個人的なパスがコミットされていたら失敗させる |

`tools/build_release.py` は2つの zip を、それぞれトップレベルのフォルダー1つ（`once-upon-an-escape/` と `once-upon-an-escape-standalone/`）で、入れ子の zip なしでビルドします。

---

次へ：[06 · 構成 →](../../06-Configuration/README/README.ja.md)
