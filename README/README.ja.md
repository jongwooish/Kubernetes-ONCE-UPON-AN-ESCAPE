<div align="center">

# Kubernetes: ONCE UPON AN ESCAPE

**5つの童話、5つの閉ざされた部屋。プレイヤーごとに専用の Kubernetes Pod。**

ブラウザで遊べる一人称 3D 脱出ゲーム — その裏側は、手を動かして学べる Kubernetes プロジェクトです。

[English](../README.md) | [한국어](README.ko.md) | **日本語** | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

![Release](https://img.shields.io/github/v/release/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE?style=for-the-badge&color=e8c77a) ![Kubernetes](https://img.shields.io/badge/Kubernetes-1.34-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white) ![Docker](https://img.shields.io/badge/Docker%20%2F%20Podman-2496ED?style=for-the-badge&logo=docker&logoColor=white) ![three.js](https://img.shields.io/badge/three.js-r170-000000?style=for-the-badge&logo=threedotjs&logoColor=white) ![Python](https://img.shields.io/badge/Python-stdlib%20only-3776AB?style=for-the-badge&logo=python&logoColor=white) ![Languages](https://img.shields.io/badge/UI-6%20languages-8A2BE2?style=for-the-badge) [![License: MIT](https://img.shields.io/badge/License-MIT-2ea44f?style=for-the-badge)](../LICENSE)

[▶ ブラウザで遊ぶ](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/) · [ダウンロード](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases) · [ドキュメント](../docs/README/README.ja.md) · [変更履歴](../CHANGELOG/CHANGELOG.ja.md) · [問題を報告](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)

[![Play in browser](https://img.shields.io/badge/▶_ブラウザで遊ぶ-インストール不要-e8c77a?style=for-the-badge)](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/) [![Download for Windows](https://img.shields.io/badge/⬇_Windows_.exe-Play_v0.1.0-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe) [![Kubernetes edition](https://img.shields.io/badge/☸_Kubernetes_zip-k8s_v0.1.0-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white)](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip)

<img src="../docs/images/title.jpg" width="880" alt="タイトル画面">

</div>

> 💬 **バグを見つけた、詰まった、アイデアがある？** ぜひ [Issue を開いてください](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)。6言語のどれでも大丈夫です。[問題の報告方法](#問題の報告方法)もご覧ください。

## 目次

- [遊び方を選ぶ](#遊び方を選ぶ)
- [🎮 ゲームだけ遊ぶ](#-ゲームだけ遊ぶ)
- [☸️ Kubernetes / Docker で動かす](#️-kubernetes--docker-で動かす)
- [中身](#中身)
- [アーキテクチャ](#アーキテクチャ)
- [スクリーンショット](#スクリーンショット)
- [ドキュメント](#ドキュメント)
- [プロジェクト構成](#プロジェクト構成)
- [問題の報告方法](#問題の報告方法)
- [ロードマップ](#ロードマップ)
- [クレジットとライセンス](#クレジットとライセンス)
- [作者](#作者)

---

## 遊び方を選ぶ

| やりたいこと | 使うもの | 必要なもの |
|---|---|---|
| **今すぐ遊びたい** | [▶ Web 版](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/) | ブラウザだけ。インストール不要 |
| Windows でダブルクリックだけで遊ぶ | [⬇ `OnceUponAnEscape-v0.1.0.exe`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe) | Windows 10/11（64ビット） |
| 同じ Wi-Fi の友だちと遊ぶ | Windows アプリ、または [⬇ `…-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) | Windows アプリ、Python 3.10+ **または** Docker |
| 本物のワークロードで Kubernetes を学ぶ | [⬇ `…-k8s.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip) | kubeadm クラスタ（構築ガイド付き） |

ストーリー、パズル、エンディング、実績はどのエディションでも同じです。違うのは*部屋がどこで動くか*だけ。どのエディションでもブラウザにはインターネット接続が必要です（three.js とフォントを CDN から読み込みます）。

すべてのファイルとチェックサム：[🎮 Play v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0) · [☸️ Kubernetes v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/k8s-v0.1.0)

## 🎮 ゲームだけ遊ぶ

**1. Web 版（おすすめ）** — **https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/** を開いて *入場* を押します。
進行状況はそのブラウザに保存されます。Web 版では協力プレイはできません。

**2. Windows アプリ** — [`OnceUponAnEscape-v0.1.0.exe` をダウンロード](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe)してダブルクリック。Python も Docker もインストールも不要、ファイル1つです。
初回起動時に 3D アセットをダウンロード（数分）してから、ブラウザが自動で開きます。コード署名がないため *「Windows によって PC が保護されました」* と出ることがあります：**詳細情報 → 実行** を押してください。

**3. スタンドアロン（Linux / macOS / Docker）** — [`ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) を解凍して：

```bash
start.bat                         # Windows（ダブルクリック）
./start.sh                        # Linux / macOS
docker compose up -d --build      # または Docker / Podman で
```

友だちは `http://<あなたのPCのIP>:8080/` を開き、あなたの部屋の右上に表示される **4文字の参加コード** を入力します。

操作：`WASD` 移動 · `Shift` 走る · `E`/クリック 調べる · `1–8` アイテムを持つ · `Tab` 組み合わせ · `H` ヒント電話 · `J` 日誌 · `F1` ヘルプ · `Esc` 一時停止。
詳しいガイド：[docs/02-How-to-Play](../docs/02-How-to-Play/README/README.ja.md) · ネタバレなしのヒント：[docs/03-Game-Guide](../docs/03-Game-Guide/README/README.ja.md)

## ☸️ Kubernetes / Docker で動かす

プレイヤーがテーマを予約するたびに、ロビーが Kubernetes にそのプレイヤー（またはパーティー）専用の**ルーム Pod** を作らせ、ゲームが終わると削除します。

```bash
# コントロールプレーンノード（kube-cp）で root として
unzip ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip && cd once-upon-an-escape     # ダウンロード：k8s-v0.1.0 リリース
sed -i 's/\r$//' scripts/*.sh                 # ファイルが Windows を経由した場合のみ
./scripts/build-and-deploy.sh                  # DISTRIBUTE=0 ですべての部屋を kube-cp に置く
# → http://192.168.126.100/ を開く
```

| 手順 | ガイド |
|---|---|
| 0. コンテナや Kubernetes が初めてなら、やさしい理論から | [04 · 概念](../docs/04-Concepts/README/README.ja.md) · [05 · アーキテクチャ](../docs/05-Architecture/README/README.ja.md) |
| 1. VMware に3ノードの kubeadm クラスタを作る（Debian 13、Calico、MetalLB） | [01-Cluster-Setup](../docs/06-Configuration/01-Cluster-Setup/README/README.ja.md) |
| 2. イメージをビルドしてゲームをデプロイ | [02-Deploy-Game](../docs/06-Configuration/02-Deploy-Game/README/README.ja.md) |
| 3. ワーカー上のルーム Pod、協力プレイ、上限、カスタムテーマ | [03-Rooms-and-Scaling](../docs/06-Configuration/03-Rooms-and-Scaling/README/README.ja.md) |
| セッションとルーム Pod の仕組み | [07-Sessions](../docs/07-Sessions/README/README.ja.md) |

> [!IMPORTANT]
> `192.168.126.0/24`（ゲームは `192.168.126.100`）は**作者の VMware NAT サブネット**です。あなたの環境はおそらく違います — 先に [01-Cluster-Setup](../docs/06-Configuration/01-Cluster-Setup/README/README.ja.md#まずサブネットを確認する) をご覧ください。

## 中身

- **5テーマ × 4エリア** — The Girl in the High Tower（高い塔の少女）· The Castle of the Rose and the Beast（薔薇と野獣の城）· The Witch of the Candy House（お菓子の家の魔女・ホラー）· The Queen in the Mirror（鏡の中の王妃）· The Midnight Ball（真夜中の舞踏会・ボス戦）
- **ストーリー** — すべての会話に話し手の肖像、集める日記と手紙、結果のある選択、**テーマごとに3つのエンディング**（真 / ノーマル / バッド）。悪い選択はいつでもやり直せます
- **本格的な脱出ゲームの仕掛け** — 数字・文字・方向の錠、多段式パズルボックス、UV 文字、回転する鏡、アイテムの組み合わせ、ヒントコード付きのヒント電話、手がかり ↔ 錠の記号
- **見た目と雰囲気** — Poly Haven の CC0 フォトスキャン家具、PBR マテリアルと HDRI 照明、リアルタイムの影、アンビエントオクルージョン、ほこり、環境音と効果音
- **進行** — ニックネームのプロフィール、実績23個と称号、3D プレビュー付きのキャラクターカスタマイズ、ショップ、ランキング
- **協力プレイ** — 参加コードで最大4人が同じルーム Pod に
- **6言語** — English、한국어、日本語、简体中文、Español、Français（v0.1.0 のテーマ本文：韓国語と英語）

## アーキテクチャ

```mermaid
flowchart LR
  B([ブラウザ]) -->|192.168.126.100| LB[MetalLB<br>LoadBalancer]
  LB --> L[escape-lobby Pod<br>escape-system]
  L -->|kubectl apply / delete| K[(Kubernetes API)]
  K --> R1[room-tower-xxxx Pod<br>escape-rooms]
  K --> R2[room-rose-yyyy Pod<br>escape-rooms]
  L -->|/room/* プロキシ| R1
  L -->|/room/* プロキシ| R2
  L --- S[(hostPath<br>/var/lib/escape)]
```

- **1つのイメージ、2つの役割** — `ESCAPE_MODE=lobby`（Web、ショップ、予約）または `ESCAPE_MODE=room`（テーマ1つ、ゲーム1つ）。
- **答えはブラウザに届かない** — 錠、ヒント、エンディングはサーバーで判定します。
- **Kubernetes がなくても大丈夫** — `ESCAPE_SESSION_PODS=0` なら部屋は同じプロセス内で動きます（スタンドアロン版と Windows 版）。Web 版は同じルールをブラウザで実行します。

## スクリーンショット

| ロビー | ストーリー |
|---|---|
| <img src="../docs/images/lobby-themes.jpg" width="430"> | <img src="../docs/images/intro-portraits.jpg" width="430"> |

その他は [docs/02-How-to-Play](../docs/02-How-to-Play/README/README.ja.md) に。

## ドキュメント

| | |
|---|---|
| [01 · はじめに](../docs/01-Get-Started/README/README.ja.md) | エディションの選び方、インストール、LAN 協力プレイ、セーブ |
| [02 · 遊び方](../docs/02-How-to-Play/README/README.ja.md) | 操作、アイテム、錠、ヒント、会話、エンディング、協力プレイ、ロビー |
| [03 · ゲームガイド](../docs/03-Game-Guide/README/README.ja.md) | テーマ、登場人物、エンディング、実績、ヒント、攻略 |
| [04 · 概念](../docs/04-Concepts/README/README.ja.md) | やさしい理論：コンテナ、イメージ、Kubernetes オブジェクト、CNI、LoadBalancer |
| [05 · アーキテクチャ](../docs/05-Architecture/README/README.ja.md) | ロビーとルーム Pod、リクエストの流れ、協力プレイの同期、オフラインエンジン |
| [06 · 構成](../docs/06-Configuration/README/README.ja.md) | クラスタ構築 → デプロイ → スケーリング → Docker → カスタムテーマ → 設定値 |
| [07 · セッション](../docs/07-Sessions/README/README.ja.md) | 予約から後片付けまでのゲームセッション、開発記録 |
| [08 · トラブルシューティング](../docs/08-Troubleshooting/README/README.ja.md) | 作りながら実際に遭遇した問題、スクリーンショット付き |
| [09 · リファレンス](../docs/09-Reference/README/README.ja.md) | スクリプトとファイル、HTTP API、テーマ JSON、リリースファイル |

## プロジェクト構成

```text
Kubernetes-ONCE-UPON-AN-ESCAPE/
├── server/        ← ゲームサーバー（Python 標準ライブラリのみ）：ロビー、ルーム、セッション、ストア、実績
├── web/           ← ブラウザクライアント：three.js エンジン、UI、6言語の文字列、Web 版用オフラインエンジン
├── data/themes/   ← 5つのテーマ（tools/themes で生成）
├── k8s/           ← escape.yaml：名前空間、RBAC、ロビーの Deployment、LoadBalancer Service
├── cluster/       ← kubeadm クラスタを作る 01–06 のスクリプト
├── scripts/       ← build-and-deploy.sh、fetch_assets.py（Poly Haven の CC0 アセット）
├── standalone/    ← スタンドアロン版の start.bat / start.sh / docker-compose.yml
├── desktop/       ← Windows .exe のランチャー（PyInstaller）
├── examples/      ← カスタムテーマのサンプル
├── tools/         ← Web 版・リリースのビルダー、テーマ生成器とテスト
├── release/       ← v0.1.0 の zip、展開済みファイル、チェックサム
├── docs/          ← 6言語のドキュメント
├── CHANGELOG/     ← 6言語の変更履歴
└── .github/       ← Issue フォームとガイド、Pages / リリース / プライバシーのワークフロー
```

## 問題の報告方法

1. [Issue ガイド](../.github/issue-guide/ISSUE_GUIDE.ja.md)を読む（2分、6言語）。
2. [08-Troubleshooting](../docs/08-Troubleshooting/README/README.ja.md) と[既存の Issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues) を確認。
3. **[New issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)** を押してフォームを選ぶ：

| こんなとき | フォーム |
|---|---|
| 遊んでいる最中に何かが壊れた（画面、操作、セーブ） | 🐞 Game bug |
| パズルが解けない、ストーリーやエンディングがおかしい | 🧩 Puzzle or story problem |
| ビルド、デプロイ、ルーム Pod、クラスタ、Docker、Windows アプリ | ☸️ Install / Kubernetes / Docker problem |
| アイデア、新しいテーマ、翻訳 | 💡 Idea or translation |

エディション（Web / Windows / スタンドアロン / Kubernetes）、バージョン、したこと、期待したこと、起きたことを書いてください。投稿前に**パスワード、トークン、プライベート IP を消してください**。

## ロードマップ

- テーマ本文の 日本語 / 简体中文 / Español / Français 化
- テーマの追加（赤ずきん、雪の女王…）
- ブラウザ上のテーマエディタ（テーマはすでに ConfigMap から読み込めます）
- Helm チャートとロビーの HorizontalPodAutoscaler

## クレジットとライセンス

- **コードとドキュメント：[MIT ライセンス](../LICENSE)** © 2026 Jongwoo Yun。外部のアセットは下記のそれぞれのライセンスに従います。
- 物語：グリム、ペロー、ボーモンの童話（パブリックドメイン）。パズル、台詞、デザインはすべてこのプロジェクトのオリジナルです。
- 3D アセット：[Poly Haven](https://polyhaven.com) — CC0 1.0、ビルド時にダウンロード。
- エンジン：[three.js](https://threejs.org) — MIT。フォント：Cinzel、Cormorant Garamond（SIL OFL）、Google Fonts 経由。

## 作者

**Jongwoo Yun** — [@jongwooish](https://github.com/jongwooish)
ネットワーク・システムエンジニアリング · [SteamOS-Unattended](https://github.com/jongwooish/SteamOS-Unattended) と [Claude-Squeeze](https://github.com/jongwooish/Claude-Squeeze) もどうぞ。
