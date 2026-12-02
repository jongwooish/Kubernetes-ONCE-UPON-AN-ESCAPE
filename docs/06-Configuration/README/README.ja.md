# 06 · 構成

[English](../README.md) | [한국어](README.ko.md) | **日本語** | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← ドキュメント](../../README/README.ja.md) · 前へ：[05 · アーキテクチャ](../../05-Architecture/README/README.ja.md) · 次へ：[07 · セッション →](../../07-Sessions/README/README.ja.md)

ゲームを自分で動かすための手順ガイドです。道を1つ選んでください。

```mermaid
flowchart LR
  A{どうやって動かす？} -- "Kubernetes クラスタ<br>K8s を学ぶ" --> C1[01 クラスタ構築] --> C2[02 ゲームのデプロイ] --> C3[03 ルームとスケーリング]
  A -- "Docker / Podman<br>1台のマシンで" --> D[04 Docker とスタンドアロン]
  C3 --> T[05 カスタムテーマ]
  D --> T
  T --> S[06 設定リファレンス]
```

| | ガイド | 時間 | やること |
|---|---|---|---|
| 1 | [01 · クラスタ構築](../01-Cluster-Setup/README/README.ja.md) | 60〜90分 | VMware Workstation 上に3ノードの kubeadm クラスタを構築する：Debian 13、containerd、Kubernetes 1.34、Calico、MetalLB |
| 2 | [02 · ゲームのデプロイ](../02-Deploy-Game/README/README.ja.md) | 10〜20分 | イメージをビルドして全ノードにコピーし、ロビーをデプロイして `http://192.168.126.100/` を開く |
| 3 | [03 · ルームとスケーリング](../03-Rooms-and-Scaling/README/README.ja.md) | 15分 | ルーム Pod がワーカーに現れるのを観察し、上限を変え、協力プレイを試し、後片付けをする |
| 4 | [04 · Docker とスタンドアロン](../04-Docker-Standalone/README/README.ja.md) | 5分 | Kubernetes なしで、同じイメージを Docker / Podman または素の Python で動かす |
| 5 | [05 · カスタムテーマ](../05-Custom-Themes/README/README.ja.md) | 30分〜 | 自作テーマの JSON を書き、ConfigMap で読み込む |
| 6 | [06 · 設定リファレンス](../06-Settings-Reference/README/README.ja.md) | — | すべての環境変数、ポート、パス、環境ごとに変わる値 |

## 必要なもの

| | Kubernetes の道 | Docker の道 |
|---|---|---|
| ホスト PC | **VMware Workstation**（Pro は個人利用なら無料）が入った Windows 10/11、RAM 16 GB 推奨 | Docker または Podman が使える任意の OS |
| VM | Debian 13 × 3台（[01](../01-Cluster-Setup/README/README.ja.md#3台の仮想マシン) を参照） | — |
| インターネット | 必要（パッケージ、コンテナイメージ、3D アセット） | 必要 |
| リリースファイル | [`ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip) | 同じ zip、または [`…-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) |

## Kubernetes の zip の中身

```text
once-upon-an-escape/
├── cluster/        01-node-prep … 06-test — クラスタ構築スクリプト
├── k8s/            escape.yaml — namespace、RBAC、ロビーの Deployment、LoadBalancer Service
├── scripts/        build-and-deploy.sh, fetch_assets.py
├── examples/       custom-theme/lantern.json — 小さなカスタムテーマ
├── server/ web/ data/
├── Dockerfile  .dockerignore
└── README.md
```

## 環境ごとに変わる値 — まずここを変更する

| 値 | 作者の環境 | 場所 |
|---|---|---|
| VM のサブネット（VMnet8） | `192.168.126.0/24`、ゲートウェイ `.2` | `cluster/01-node-prep/hosts.add`、`interfaces.*` |
| ノードの IP | `.10` kube-cp、`.11` kube-w1、`.12` kube-w2 | 同じファイル + `cluster/03-kubernetes/kubeadm-config.yaml` |
| MetalLB のプール | `192.168.126.100-120` | `cluster/05-metallb/metallb-pool.yaml` |
| ゲームの IP | `192.168.126.100` | `k8s/escape.yaml`（`metallb.universe.tf/loadBalancerIPs`） |
| ネットワークインターフェース | `ens33` | `cluster/01-node-prep/interfaces.*` |
| ロビーのノード | `kube-cp` | `k8s/escape.yaml`（`nodeSelector`） |

[自分のサブネットの確認方法 →](../01-Cluster-Setup/README/README.ja.md#まずサブネットを確認する)

---

次へ：[01 · クラスタ構築 →](../01-Cluster-Setup/README/README.ja.md)
