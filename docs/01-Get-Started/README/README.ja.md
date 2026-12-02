# 01 · はじめに

[English](../README.md) | [한국어](README.ko.md) | **日本語** | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← ドキュメント](../../README/README.ja.md) · 次へ：[02 · 遊び方 →](../../02-How-to-Play/README/README.ja.md)

このページは**ゲームだけ遊びたい方**向けです。Kubernetes、Docker、サーバーの知識は一切いりません。
Kubernetes クラスタで動かしたい方は [06 · 構成](../../06-Configuration/README/README.ja.md) へどうぞ。

## 目次

- [どのエディションを選ぶ？](#どのエディションを選ぶ)
- [必要なもの](#必要なもの)
- [Web 版](#web-版)
- [Windows アプリ](#windows-アプリ)
- [スタンドアロン版（Python または Docker）](#スタンドアロン版python-または-docker)
- [同じネットワークでいっしょに遊ぶ](#同じネットワークでいっしょに遊ぶ)
- [進行状況の保存場所](#進行状況の保存場所)
- [更新と削除](#更新と削除)
- [困ったときは](#困ったときは)

## どのエディションを選ぶ？

どのエディションにも同じゲームが入っています。5テーマ、各4エリア、同じストーリー、エンディング、実績、ショップ。
違いは**ルールをどこで判定するか**と**友だちが参加できるか**だけです。

```mermaid
flowchart TD
  A[遊びたい] --> B{何かインストールしてもいい？}
  B -- いいえ --> W[🌐 Web 版<br>リンクを開くだけ]
  B -- はい --> C{どのパソコン？}
  C -- Windows --> E[🪟 Windows アプリ<br>.exe 1つ]
  C -- Linux / macOS --> S[🐍 スタンドアロン<br>Python または Docker]
  E --> F{友だちと遊ぶ？}
  S --> F
  F -- はい --> L[友だちは http://あなたのIP:8080 を開く]
```

| | 🌐 Web | 🪟 Windows アプリ | 🐍 スタンドアロン |
|---|---|---|---|
| インストール | なし | `.exe` を1つダウンロード | 解凍 + Python 3.10+ または Docker |
| 動作環境 | 最新のブラウザ | Windows 10 / 11（64ビット） | Windows、Linux、macOS |
| ルールの判定 | ブラウザ | PC 上の小さなサーバー | PC 上の小さなサーバー |
| 友だちと協力プレイ | — | ✅ 同じネットワーク | ✅ 同じネットワーク |
| フォトスキャンの 3D 家具 | ✅ | ✅（初回起動時にダウンロード） | ✅（初回起動時にダウンロード） |
| 進行状況 | このブラウザだけ | Windows のユーザーフォルダ | ゲームのフォルダ |

> [!TIP]
> 迷ったら **Web 版** から。気に入って友だちと遊びたくなったら、Windows アプリかスタンドアロン版に切り替えましょう。v0.1.0 ではエディション間で進行状況は引き継がれません。

## 必要なもの

- キーボードとマウスのある**デスクトップかノートパソコン**。v0.1.0 はタッチスクリーンとゲームパッドに対応していません。
- WebGL 2 に対応した最新の **Chrome、Edge、Firefox、Safari**。ここ8年ほどのパソコンならたいてい大丈夫です。
- **ブラウザ側のインターネット接続**。3D エンジン（three.js）とフォントを CDN から読み込むため、Windows アプリやスタンドアロン版でも必要です。
- Windows アプリやスタンドアロン版では **約 1 GB の空き容量**（ゲームとダウンロードした 3D アセット）。

## Web 版

1. **https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/** を開きます。
2. タイトル画面で言語を選びます。
3. ニックネーム（2〜16文字）を入力して **入場** を押します。

これだけです。ゲームのルールはブラウザの中（`web/js/offline.js`）で動くので、サーバーはなく、どこにもデータを送りません。

知っておくこと：

- 進行状況はこのブラウザのストレージに保存されます。別のブラウザ、シークレットウィンドウ、サイトデータの削除では最初からになります。
- 後で**同じニックネーム**を入力すると、同じブラウザで続きから遊べます。
- 部屋を共有するサーバーがないため、Web 版では**協力プレイはできません**。*協力プレイ参加* の欄にもその旨が表示されます。

## Windows アプリ

1. [Releases](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases) ページで **🎮 Play v0.1.0** を開きます。
   （直接ダウンロード：[`OnceUponAnEscape-v0.1.0.exe`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe)）
2. `OnceUponAnEscape-v0.1.0.exe` をダウンロードします。
3. ダブルクリックします。黒いコンソールウィンドウが開き、こう表示されます：
   ```text
   [1/2] Downloading CC0 3D assets from Poly Haven (first run only, a few minutes)...
   [2/2] Game server: http://localhost:8080/
         Friends on the same network can join with http://<this PC's IP>:8080/
         Close this window to quit.
   ```
4. ブラウザが自動でゲームを開きます。開かないときは `Game server:` の後のアドレスを開いてください。
5. 遊んでいる間は**コンソールウィンドウを閉じないでください**。閉じるとゲームが終了します。

> [!NOTE]
> この `.exe` はまだコード署名されていないため、Windows SmartScreen が *「Windows によって PC が保護されました」* と表示することがあります。
> **詳細情報 → 実行** を押してください。リリースページの `SHA256SUMS.txt` でファイルを確認できます：
> ```powershell
> Get-FileHash .\OnceUponAnEscape-v0.1.0.exe -Algorithm SHA256
> ```

知っておくこと：

- 初回起動時に Poly Haven からモデル61個、テクスチャ16個、空の照明（HDRI）8個をダウンロードします。2回目以降は省略されます。
- ダウンロードに失敗しても、シンプルな内蔵の形でゲームは遊べます。やり直すには `%LOCALAPPDATA%\OnceUponAnEscape\assets` を削除して再起動します。
- 8080 番ポートを別のプログラムが使っていると、8081、8082 … と順に空きポートを探して表示します。
- 友だちを参加させたいときは、Windows ファイアウォールに聞かれたら**プライベート ネットワーク**を許可してください。

## スタンドアロン版（Python または Docker）

**🎮 Play v0.1.0** から [`ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) をダウンロードして解凍します。フォルダ `once-upon-an-escape-standalone/` が1つできます。

### Python で

サーバーは Python 標準ライブラリだけを使うので、`pip install` は不要です。

| OS | 手順 |
|---|---|
| Windows | [Python 3.10+](https://www.python.org/downloads/) をインストールするとき **Add python.exe to PATH** にチェック。その後 `start.bat` をダブルクリック。 |
| Linux / macOS | `cd once-upon-an-escape-standalone && ./start.sh` |

ブラウザで `http://localhost:8080/` が開きます。終了するにはターミナルウィンドウを閉じます。

別のポートを使うには：Linux/macOS は `PORT=8090 ./start.sh`、Windows は `start.bat` の中の `8080` を変更します。

### Docker または Podman で

```bash
cd once-upon-an-escape-standalone
docker compose up -d --build       # 初回ビルド時に 3D アセットをイメージに取り込みます
# http://localhost:8080/ を開く
docker compose down                # 停止
```

compose を使わず Podman で：

```bash
podman build -t once-upon-an-escape:0.1.0 .
podman run -d -p 8080:8080 -e ESCAPE_SESSION_PODS=0 -v ./save:/save once-upon-an-escape:0.1.0
```

`ESCAPE_SESSION_PODS=0` は、Kubernetes にルーム Pod を頼む代わりに**同じプロセスの中で**部屋を動かす、という意味です。詳しくは [04 · 概念](../../04-Concepts/README/README.ja.md) で説明しています。

## 同じネットワークでいっしょに遊ぶ

**最大4人**が1つの部屋を共有します。同じ物、同じインベントリ、同じタイマー。お互いが動く姿も見えます。

```mermaid
sequenceDiagram
  participant H as ホストの PC（Windows アプリ / スタンドアロン）
  participant F as 友だちのブラウザ
  H->>H: テーマを予約 → 部屋が開く、参加コード例：KQ7M
  F->>H: http://192.168.0.10:8080/ を開いてログイン
  F->>H: ロビー → テーマ → 協力プレイ参加 → KQ7M
  H-->>F: 同じ部屋、同じタイマー
```

1. **ホスト：** Windows アプリかスタンドアロン版を起動します。
2. **ホスト：** PC の IP アドレスを調べます。
   - Windows：`ipconfig` → *IPv4 アドレス*（例：`192.168.0.10`）
   - Linux / macOS：`ip a` または `ifconfig`
3. **ホスト：** ファイアウォールで 8080 番ポートを許可します（Windows は聞かれたら*プライベート ネットワーク*を許可）。
4. **友だち：** ブラウザで `http://<ホストのIP>:8080/` を開き、自分のニックネームで入ります。
5. **ホスト：** テーマを予約して部屋に入ります。右上に**参加コード**（4文字）が表示されます。
6. **友だち：** *ロビー → テーマ → 協力プレイ参加* にコードを入力し **参加** を押します。

誰かが抜けても、その人だけのゲームが終わります。最後の人が抜けるまで部屋は開いたままです。

> [!IMPORTANT]
> 全員が**同じネットワーク**（同じ Wi-Fi や LAN）にいる必要があります。インターネット越しに遊ぶにはポート転送や VPN が必要ですが、このガイドでは扱いません。

## 進行状況の保存場所

| エディション | 場所 | 内容 |
|---|---|---|
| Web | ブラウザの `localStorage`（キー `escape.offline.players`） | プロフィール、コイン、記録 |
| Windows アプリ | `%LOCALAPPDATA%\OnceUponAnEscape\save\players\*.json` | ニックネームごとに1ファイル |
| スタンドアロン（Python） | `once-upon-an-escape-standalone/.save/players/*.json` | ニックネームごとに1ファイル |
| スタンドアロン（Docker） | `once-upon-an-escape-standalone/save/players/*.json` | ニックネームごとに1ファイル |

最初からやり直すには、ロビーの **設定 → 進行状況をリセット** を使うか、そのニックネームの `.json` ファイルを削除します。

## 更新と削除

- **更新：** 新しいリリースをダウンロードして起動します。Windows アプリは記録がゲームのファイルの外にあるのでそのまま残ります。スタンドアロン版は `save` フォルダを新しいフォルダにコピーします。
- **Windows アプリの削除：** `.exe` と `%LOCALAPPDATA%\OnceUponAnEscape` フォルダを削除します。
- **スタンドアロン版の削除：** フォルダを削除します。Docker を使った場合は `docker compose down --rmi local` も実行します。

## 困ったときは

| 症状 | 試すこと |
|---|---|
| 画面が真っ黒で何も出ない | three.js を読み込むためにブラウザ側のインターネットが必要です。接続を確認し `Ctrl+F5` で再読み込み。 |
| 家具がただの箱に見える | 3D アセットのダウンロードに失敗しています。Windows：`%LOCALAPPDATA%\OnceUponAnEscape\assets` を削除して再起動。スタンドアロン：`python scripts/fetch_assets.py`。 |
| とても重い / カクつく | **設定 → グラフィック品質 → 低**。重い別のタブを閉じてください。 |
| `Python 3.10+ is required` | python.org から **Add python.exe to PATH** にチェックしてインストール。 |
| 友だちが接続できない | 同じネットワーク？ファイアウォールで 8080 を許可した？`localhost` ではなくホストの IPv4 アドレスを使っている？ |
| マウスで視点が回らない | ゲーム画面を一度クリックしてください。ブラウザはクリックした後でないとマウスをロックしません。 |

スクリーンショット付きの他の事例：[08 · トラブルシューティング](../../08-Troubleshooting/README/README.ja.md)。それでも解決しなければ [Issue を開いてください](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)。

---

次へ：[02 · 遊び方 →](../../02-How-to-Play/README/README.ja.md)
