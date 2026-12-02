# ドキュメント

[English](../README.md) | [한국어](README.ko.md) | **日本語** | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← プロジェクトの README に戻る](../../README/README.ja.md)

ドキュメントは2つのコースに分かれています。自分に合う方だけ読めば十分です。

```mermaid
flowchart LR
  S([ここから]) --> P{何をしたい？}
  P -- "ゲームだけ遊ぶ" --> G1[01 はじめに] --> G2[02 遊び方] --> G3[03 ゲームガイド]
  P -- "Kubernetes / Docker で動かす" --> K1[04 概念] --> K2[05 アーキテクチャ] --> K3[06 構成] --> K4[07 セッション]
  G3 -.-> T[08 トラブルシューティング]
  K4 -.-> T
  T -.-> R[09 リファレンス]
```

## 🎮 コース A — ゲームだけ遊ぶ

| | セクション | 内容 |
|---|---|---|
| 1 | [01 · はじめに](../01-Get-Started/README/README.ja.md) | エディションの選び方（Web、Windows `.exe`、スタンドアロン）、必要なもの、インストール、LAN 協力プレイ、セーブの場所、更新と削除 |
| 2 | [02 · 遊び方](../02-How-to-Play/README/README.ja.md) | 操作、画面の見方、調べる、アイテムと組み合わせ、錠の種類、ヒント電話、日誌、会話と選択、エンディングと評価、協力プレイ、ロビー（ショップ・キャラクター・実績・ランキング・設定） |
| 3 | [03 · ゲームガイド](../03-Game-Guide/README/README.ja.md) | 世界観と5つのテーマ、エリアと登場人物、エンディングの決まり方、実績23個、ネタバレなしのヒント、完全攻略（折りたたみ） |

## ☸️ コース B — Kubernetes / Docker

| | セクション | 内容 |
|---|---|---|
| 4 | [04 · 概念](../04-Concepts/README/README.ja.md) | やさしい理論：コンテナと VM、イメージ、Docker / Podman / containerd、Kubernetes の構成要素、Pod、Deployment、Service、Namespace、RBAC、CNI、LoadBalancer、ラベルとアフィニティ、プローブ — そしてこのゲームでどこに使っているか |
| 5 | [05 · アーキテクチャ](../05-Architecture/README/README.ja.md) | ゲームの作り：2つの役割を持つ1つのイメージ、ロビーとルーム Pod、リクエストの流れ、協力プレイの同期、Web 版のオフラインエンジン、Windows アプリ |
| 6 | [06 · 構成](../06-Configuration/README/README.ja.md) | 手順：クラスタ構築 → ゲームのデプロイ → ワーカーのルーム Pod → Docker / スタンドアロン → カスタムテーマ → すべての設定値 |
| 7 | [07 · セッション](../07-Sessions/README/README.ja.md) | 予約から後片付けまでのゲームセッション、ルーム Pod の寿命、協力プレイ、セーブ — そしてこのプロジェクトの開発記録 |

## 🧰 共通

| | セクション | 内容 |
|---|---|---|
| 8 | [08 · トラブルシューティング](../08-Troubleshooting/README/README.ja.md) | 作りながら・遊びながら実際に遭遇した問題、スクリーンショットと解決策 |
| 9 | [09 · リファレンス](../09-Reference/README/README.ja.md) | リポジトリのすべてのスクリプトとファイル、HTTP API、テーマ JSON、リリースファイルとチェックサム |

## ダウンロード

| リリース | ファイル |
|---|---|
| [🎮 Play v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0) | [`OnceUponAnEscape-v0.1.0.exe`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe) · [`ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) · `SHA256SUMS.txt` |
| [☸️ Kubernetes v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/k8s-v0.1.0) | [`ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip) · `SHA256SUMS.txt` |
| 🌐 Web 版 | https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/ |

同じファイルはリポジトリの [`release/v0.1.0/`](../../release/v0.1.0/) にもあります。

## 表記のルール

- Kubernetes のコマンドは、特に書かれていなければ **`kube-cp` で root として**実行します。
- スクリーンショットの**赤い枠**が見るべき場所です。
- `192.168.126.x` は作者の VMware NAT サブネットです。ご自分のものに置き換えてください — [確認方法](../06-Configuration/01-Cluster-Setup/README/README.ja.md#まずサブネットを確認する)。
- **NOTE / TIP / IMPORTANT / WARNING** の枠は、その下のコマンドを実行する前に読んでください。
