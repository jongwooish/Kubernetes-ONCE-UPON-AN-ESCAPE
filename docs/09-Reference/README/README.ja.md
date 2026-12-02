# 09 · リファレンス

[English](../README.md) | [한국어](README.ko.md) | **日本語** | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← ドキュメント](../../README/README.ja.md) · 前へ：[08 · トラブルシューティング](../../08-Troubleshooting/README/README.ja.md)

調べるための表：リポジトリのすべてのファイル、すべてのスクリプト、HTTP API、テスト、リリースファイル。

## 目次

- [リポジトリマップ](#リポジトリマップ)
- [スクリプト](#スクリプト)
- [ツールとテスト](#ツールとテスト)
- [HTTP API](#http-api)
- [テーマデータ](#テーマデータ)
- [翻訳](#翻訳)
- [リリースファイル](#リリースファイル)
- [使用しているバージョン](#使用しているバージョン)

## リポジトリマップ

```text
Kubernetes-ONCE-UPON-AN-ESCAPE/
├── README.md, README/            6か国語のプロジェクト README
├── CHANGELOG/                    6か国語の変更履歴
├── Dockerfile, .dockerignore     ゲームのイメージ（ロビー + ルーム）
├── server/                       Python のゲームサーバー（標準ライブラリのみ）
│   ├── main.py                   HTTP サーバー、ルーティング、静的ファイル
│   ├── sessions.py               予約、ルーム Pod、協力プレイ、reaper
│   ├── run.py                    ルールエンジン（1回のゲーム）
│   ├── store.py                  プレイヤーのプロフィール、ショップ、記録、ランキング
│   ├── achievements.py           実績23個
│   └── themes.py                 テーマの読み込み、翻訳、秘密の除去
├── web/                          ブラウザークライアント
│   ├── index.html                ページ、three.js の import map
│   ├── css/style.css
│   ├── js/*.js                   ES モジュール15個（05 · アーキテクチャを参照）
│   ├── i18n/*.json               UI の文字列：en ko ja zh-CN es fr
│   └── assets/manifest.json      ダウンロードする Poly Haven アセットの一覧
├── data/themes/<id>/theme.json   5つのテーマ（自動生成）
├── k8s/escape.yaml               namespace、RBAC、ロビーの Deployment、Service
├── cluster/01…06/                クラスタ構築のスクリプトとファイル
├── scripts/                      build-and-deploy.sh, fetch_assets.py
├── standalone/                   start.bat, start.sh, docker-compose.yml, Dockerfile, README.md
├── desktop/launcher.py           Windows .exe のエントリーポイント
├── examples/custom-theme/        lantern.json — 小さなカスタムテーマ
├── tools/                        build_static.py, build_release.py, themes/（ジェネレーター + テスト）
├── release/v0.1.0/               リリースノート、zip、チェックサム
├── docs/                         このドキュメント
└── .github/                      ワークフロー、Issue フォーム、Issue ガイド、セキュリティ、コントリビュート
```

## スクリプト

| スクリプト | 実行する場所 | すること |
|---|---|---|
| [`cluster/01-node-prep/prep-node.sh`](../../../cluster/01-node-prep/prep-node.sh) | 全ノード | apt のソース、パッケージ、スワップのオフ、カーネルモジュール、sysctl、`/etc/hosts` |
| [`cluster/02-containerd/setup-containerd.sh`](../../../cluster/02-containerd/setup-containerd.sh) | 全ノード | `SystemdCgroup` と CNI `bin_dir` を設定した containerd |
| [`cluster/03-kubernetes/install-kubernetes.sh`](../../../cluster/03-kubernetes/install-kubernetes.sh) | 全ノード | kubeadm / kubelet / kubectl（hold）、pause イメージ、事前 pull、`/root/kubeadm-config.yaml` |
| [`cluster/04-calico/prepare-calico.sh`](../../../cluster/04-calico/prepare-calico.sh) | kube-cp | Pod CIDR `10.244.0.0/16` の Calico マニフェスト |
| [`scripts/build-and-deploy.sh`](../../../scripts/build-and-deploy.sh) | kube-cp | ビルド → 取り込み → 配布 → ラベル → デプロイ → 待機 |
| [`scripts/fetch_assets.py`](../../../scripts/fetch_assets.py) | どこでも | Poly Haven から CC0 のモデル、テクスチャ、HDRI をダウンロードし、`index.json` を書き出す |
| [`standalone/start.sh`](../../../standalone/start.sh) / [`start.bat`](../../../standalone/start.bat) | あなたの PC | 一度だけアセットを取得し、サーバーを起動し、ブラウザーを開く |
| [`desktop/launcher.py`](../../../desktop/launcher.py) | Windows（`.exe` として） | ユーザーフォルダー、アセット、空きポート、サーバー、ブラウザー |

## ツールとテスト

| コマンド | 目的 |
|---|---|
| `python3 tools/themes/gen.py data/themes` | `theme_*.py` から5つのテーマの JSON ファイルを再生成する |
| `python3 tools/themes/test_v2.py` | 各テーマの解答をエンジンでプレイし、エンディング、データの整合性、ブラウザーに答えが漏れていないかをチェックする — `PROBLEMS: 0` になれば OK |
| `python3 tools/themes/check_space.py` | スポーン地点と到着地点が家具の中になく、扉がふさがれていないかをチェックする — `SPACE PROBLEMS: 0` になれば OK |
| `python3 tools/build_static.py _site` | Web 版をビルドする（ダウンロードを省くなら `--no-assets` を追加） |
| `python3 tools/build_release.py dist` | 2つのリリース zip をビルドする |

## HTTP API

レスポンスはすべて JSON です。ロビーモードのリクエスト（`login` と `health` を除く）には、ヘッダー `X-Player: <url-encoded player id>` が必要です。どのリクエストにも `?lang=<ko|en|ja|zh-CN|es|fr>` を付けられます。

### ロビー — GET

| パス | 返すもの |
|---|---|
| `/api/health` | `{"ok": true, "version": "0.1.0"}` |
| `/api/lobby` | プロフィール、テーマのカード、ショップ、実績、称号、現在のセッション |
| `/api/theme/<id>` | 答え、ヒント、解答、エフェクトを **除いた** テーマ |
| `/api/session` | `{"session": {theme, mode, pod, node, code, party, …}}` または `null` |
| `/api/leaderboard` | テーマごとのベスト記録と総合順位 |
| `/api/rooms` | 稼働状況：動いているルーム Pod（`name, theme, player, phase, node, ip`）とメモリ内のルーム |

### ロビー — POST

| パス | ボディ | すること |
|---|---|---|
| `/api/login` | `{"name": "Alice"}` | プロフィールを作成または読み込む → `{"ok", "pid", "new", "profile"}` |
| `/api/buy` | `{"item": "uv"}` または `{"item": "ticket_candy"}` | ショップのアイテムまたはテーマ利用券を買う |
| `/api/look` | `{"skin": 2, "hair": 1, "outfit": "…", "title": "novice", …}` | キャラクターを変更する |
| `/api/tutorial_done` | `{}` | チュートリアルを見たことにする |
| `/api/reset` | `{}` | このプロフィールをリセットする |
| `/api/book` | `{"theme": "tower", "use": {"hourglass": 1}}` | ゲームを始める → `{"ok", "session", "state"}` |
| `/api/party/join` | `{"code": "KQ7M"}` | 協力プレイのルームに参加する |
| `/api/consume` | `{"kind": "hint_ticket"}` | ゲーム中に消耗品を使う |
| `/api/finish` | `{}` | ゲームを終える → 黄金の鍵、評価、エンディング、実績 |
| `/api/run/<action>` | 下を参照 | ルームに転送される |

### ルームのアクション（`/api/run/<action>` → `/room/<action>`）

| アクション | ボディ | 返すもの |
|---|---|---|
| `state` | `{}` | ゲームの状態の全体（`status, remaining, inventory, opened, revealed, flags, diaries, rev, …`） |
| `inspect` | `{"obj": "telescope"}` | テキスト、ヒントコード、記録、拾える / 話しかけられる / 回せるかどうか |
| `take` | `{"obj": "sheet"}` | `{"ok", "item"}` |
| `use` | `{"item": "brass_key", "obj": "wardrobe"}` | エフェクト |
| `unlock` | `{"obj": "chest", "code": "0820", "assist": false}` | エフェクト、またはアシストありなら `{"ok": false, "reason": "wrong", "correct": 2}` |
| `combine` | `{"a": "bedsheet", "b": "silk_ribbon"}` | 新しいアイテム |
| `toggle` | `{"obj": "mirror_a"}` | 新しい向き、グループが解けたらエフェクト |
| `hint` | `{"code": "T1"}` | `{"level", "total", "text"}` |
| `consumable` | `{"kind": "hourglass"}` | 適用済み |
| `talk` | `{"obj": "raven"}` | 会話の行と選択肢 |
| `choose` | `{"obj": "raven", "node": "r1", "choice": "free"}` | 返事とエフェクト |
| `boss` | `{"code": "132"}` | 次のラウンド、または勝利 |
| `boss_timeout` | `{}` | ペナルティの後の新しいラウンド |
| `pos` | `{"x", "z", "yaw", "name", "look"}` | 他のプレイヤー、`rev`、状態、残り時間 |
| `abandon` | `{}` | 諦める |

ルーム Pod は readiness probe のために `GET /room/health` → `{"ok": true, "theme": "<id>"}` にも応答します。

例：

```bash
PID=alice
curl -s -X POST localhost:8080/api/login -d '{"name":"Alice"}'
curl -s -X POST -H "X-Player: $PID" localhost:8080/api/book -d '{"theme":"tower"}' | head -c 300
curl -s -X POST -H "X-Player: $PID" localhost:8080/api/run/inspect -d '{"obj":"telescope"}'
```

## テーマデータ

形式はフィールドごとに [06-5 · カスタムテーマ](../../06-Configuration/05-Custom-Themes/README/README.ja.md) で説明しています。組み込みテーマの id：`tower`、`rose`、`candy`、`mirror`、`midnight`。

## 翻訳

| 対象 | 場所 | 言語 |
|---|---|---|
| UI（メニュー、HUD、メッセージ） | `web/i18n/*.json` — 306 キー、`tools/themes/ui_keys.py` から生成 | 6つすべて |
| テーマのストーリーのテキスト | `data/themes/*/theme.json`（自動生成） | v0.1.0 では韓国語と英語。その他の言語は英語で表示 |
| ドキュメント | `README/`、`docs/**/README/`、`CHANGELOG/`、`.github/issue-guide/` | 6つすべて |

テーマの翻訳を追加するには：`gen.py` を実行すると、ジェネレーターが `tools/themes/i18n/<lang>.json` ファイル（キー = 英語の文の SHA-1 の先頭 16 進数 10 桁。まだ1つもありません）から ja / zh-CN / es / fr を埋めます。プルリクエスト歓迎です — [CONTRIBUTING](../../../.github/CONTRIBUTING.md) を参照してください。

## リリースファイル

| リリース | ファイル | 中身 |
|---|---|---|
| 🎮 Play v0.1.0（`play-v0.1.0`） | `OnceUponAnEscape-v0.1.0.exe` | Windows アプリ（PyInstaller、1ファイル） |
| | `ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip` | `once-upon-an-escape-standalone/` — Python または Docker |
| | `SHA256SUMS.txt` | チェックサム |
| ☸️ Kubernetes v0.1.0（`k8s-v0.1.0`） | `ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip` | `once-upon-an-escape/` — クラスタのスクリプト、マニフェスト、イメージのソース |
| | `SHA256SUMS.txt` | チェックサム |

同じリリースノート、zip、チェックサムは [`release/v0.1.0/`](../../../release/v0.1.0/) にも置いてあり、ファイルを1つずつ見られるよう、各 zip を展開したコピーも一緒にあります。

ダウンロードを検証するには：

```bash
sha256sum -c SHA256SUMS.txt --ignore-missing          # Linux / macOS
```

```powershell
Get-FileHash .\ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip -Algorithm SHA256   # Windows
```

## 使用しているバージョン

| コンポーネント | バージョン |
|---|---|
| Debian | 13（trixie） |
| Kubernetes（kubeadm、kubelet、kubectl） | 1.34（1.34.13 でテスト済み） |
| containerd | Debian のパッケージ |
| Calico | v3.31.5 |
| MetalLB | v0.14.8 |
| Python（イメージ） | 3.13-slim。スタンドアロンは 3.10+ |
| three.js | 0.170.0 |
| アセット | Poly Haven、CC0 1.0 |

---

[↑ ドキュメント](../../README/README.ja.md)
