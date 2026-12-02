# 04 · 概念

[English](../README.md) | [한국어](README.ko.md) | **日本語** | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← ドキュメント](../../README/README.ja.md) · 次へ：[05 · アーキテクチャ →](../../05-Architecture/README/README.ja.md)

Kubernetes / Docker トラックに必要な理論を、できるだけ専門用語を使わずに説明します。
どの項目も最後に **「このゲームでは」** があり、このリポジトリのどこでそれが動いているかを示します。

> [!TIP]
> 始める前にこのページを最初から最後まで読む必要はありません。[06 · 構成](../../06-Configuration/README/README.ja.md) の隣に開いておき、知らない言葉が出てきたら戻ってきてください。

## 目次

1. [全体像：脱出カフェ](#1-全体像脱出カフェ)
2. [プログラム、プロセス、サーバー、ポート](#2-プログラムプロセスサーバーポート)
3. [仮想マシンとコンテナ](#3-仮想マシンとコンテナ)
4. [イメージ、コンテナ、レジストリ](#4-イメージコンテナレジストリ)
5. [Docker、Podman、containerd — 誰が何をするのか](#5-dockerpodmancontainerd--誰が何をするのか)
6. [なぜ Kubernetes なのか？](#6-なぜ-kubernetes-なのか)
7. [Kubernetes クラスタの構成要素](#7-kubernetes-クラスタの構成要素)
8. [望む状態を書く：YAML と `kubectl apply`](#8-望む状態を書くyaml-と-kubectl-apply)
9. [このゲームで使う Kubernetes オブジェクト](#9-このゲームで使う-kubernetes-オブジェクト)
10. [ノードを選ぶ：ラベル、セレクター、アフィニティ、テイント](#10-ノードを選ぶラベルセレクターアフィニティテイント)
11. [ヘルスとリソース：プローブ、リクエスト、リミット](#11-ヘルスとリソースプローブリクエストリミット)
12. [ネットワーク：Pod IP、CNI、Service、LoadBalancer](#12-ネットワークpod-ipcniserviceloadbalancer)
13. [ストレージ：セーブの置き場所](#13-ストレージセーブの置き場所)
14. [権限：ServiceAccount と RBAC](#14-権限serviceaccount-と-rbac)
15. [すべてを1枚の地図に](#15-すべてを1枚の地図に)
16. [用語集](#16-用語集)
17. [もっと学ぶ](#17-もっと学ぶ)

---

## 1. 全体像：脱出カフェ

本物の脱出ゲームカフェを想像してください。

| カフェでは | このプロジェクトでは |
|---|---|
| **受付** がお客さんを迎え、追加アイテムを売り、予約を受け付ける | **ロビー** — ゲーム全体で1つの Web サーバー |
| 予約ごとに **専用の個室** が用意される | 予約ごとに **専用のルーム Pod** が用意される |
| お客さんが帰ると、部屋は片付けられて閉まる | ゲームが終わると、ルーム Pod は **削除** される |
| **店長** がどの階に空き部屋があるかを決める | **Kubernetes** がどのコンピューター（ノード）でルームを動かすかを決める |
| カフェの建物 | **クラスタ**：協力して働く3台の仮想マシン |
| 看板に書かれた住所 | **LoadBalancer IP** `192.168.126.100` |

考え方はこれだけです。以下では、これを動かしている部品を一つずつ説明します。

## 2. プログラム、プロセス、サーバー、ポート

- **プログラム** はディスク上のファイルです。例：`server/main.py`。
- **プロセス** は実行中のプログラムです。メモリを持ち、OS から ID が与えられます。
- **サーバー** はリクエストを待って応答するプロセスです。このゲームのサーバーはブラウザーからのリクエストを待ちます。
- **ポート** はコンピューターにある番号付きの扉です。1台のコンピューターには多くのポートがあり、1つのプロセスはそのうちの1つで待ち受けます。
  このゲームのサーバーは **8080** で待ち受けます。Web ブラウザーは既定で **80** を使うので、Kubernetes の Service は `80 → 8080` に対応付けています。

> **このゲームでは：** `python3 -m server.main` でサーバーが起動します。ポートは `ESCAPE_LISTEN_PORT=8080` で決まります。

## 3. 仮想マシンとコンテナ

どちらもソフトウェアを隔離された箱の中で動かしますが、そのレベルが違います。

```mermaid
flowchart TB
  subgraph VM["仮想マシン"]
    direction TB
    H1[ハードウェア] --> HV[ハイパーバイザー<br>VMware Workstation]
    HV --> G1[ゲスト OS<br>Debian カーネル] --> A1[アプリ]
    HV --> G2[ゲスト OS<br>Debian カーネル] --> A2[アプリ]
  end
  subgraph CT["コンテナ"]
    direction TB
    H2[ハードウェア] --> OS[1つの OS カーネル<br>Linux]
    OS --> R[コンテナランタイム]
    R --> C1[コンテナ<br>アプリ + ライブラリ]
    R --> C2[コンテナ<br>アプリ + ライブラリ]
  end
```

| | 仮想マシン | コンテナ |
|---|---|---|
| 中身 | 独自のカーネルを持つ OS 一式 | アプリとそれに必要なファイルだけ |
| 起動時間 | 数十秒〜数分 | 約1秒 |
| サイズ | ギガバイト単位 | メガバイト〜数百 MB |
| 隔離 | とても強い（カーネルが別） | ほとんどのアプリには十分に強い（カーネルを共有し、*namespaces* と *cgroups* で分離） |
| 向いている用途 | 異なる OS を動かす、実習環境 | アプリをパッケージにして、多くのコピーを動かす |

コンテナを可能にしているのは、Linux の2つの機能です。

- **Namespaces** は、プロセスにシステムの独自の見え方を与えます — 独自のプロセス一覧、独自のネットワーク、独自のファイル。箱の中のアプリは、自分だけしかいないと思っています。
- **cgroups**（コントロールグループ）は、箱が使える CPU とメモリの量を制限します。

> **このゲームでは：** **両方** を使っています。3台の **VM**（`kube-cp`、`kube-w1`、`kube-w2`）がクラスタの「コンピューター」です。その上で、ロビーとすべてのルームが **コンテナ** として動きます。ルームは約1秒で起動するので、予約のたびに新しいルームを用意できるのです。

## 4. イメージ、コンテナ、レジストリ

- **イメージ** は読み取り専用のパッケージです。OS のベース、Python、このゲームのコード、3D アセット、そして起動コマンドが入っています。**凍らせたレシピ + 材料** と考えてください。
- **コンテナ** はイメージを実行しているコピーです。1つのレシピから多くのケーキを焼けるように、1つのイメージから多くのコンテナを起動できます。
- **レジストリ** はイメージのお店です（Docker Hub、GitHub Container Registry …）。`docker.io/library/python:3.13-slim` は Docker Hub から来ています。
- **Dockerfile**（*Containerfile* とも呼びます）はイメージを作るレシピで、1ステップごとに1つのレイヤーを作ります。

このゲームの [`Dockerfile`](../../../Dockerfile) を順に見てみましょう。

```dockerfile
FROM docker.io/library/python:3.13-slim        # 1. 小さな Debian + Python イメージから始める
RUN python3 -c "...urlretrieve(.../kubectl)"   # 2. kubectl を追加し、ロビーがルーム Pod を作れるようにする
WORKDIR /app
COPY server/ data/ ...                         # 3. ゲームサーバーとテーマデータをコピーする
RUN python3 scripts/fetch_assets.py            # 4. CC0 の 3D アセットをイメージの中にダウンロードする
COPY web/ /app/web/                            # 5. ブラウザークライアントをコピーする
ENV ESCAPE_LISTEN_PORT=8080 ESCAPE_SAVE_DIR=/save
EXPOSE 8080
CMD ["python3", "-m", "server.main"]           # 6. コンテナ起動時に実行するもの
```

**レイヤーとキャッシュ。** 各ステップが1つのレイヤーを作ります。あるステップとそれより前のすべてが変わっていなければ、ビルダーは古いレイヤーを再利用します。だからこそ、時間のかかるアセットのダウンロード（ステップ 4）は `COPY web/` より *前* に置いてあります — JavaScript を変更しても、アセットを再びダウンロードせずに済みます。

> **このゲームでは：** 1つのイメージ `localhost/escape:0.1.0` が **2つの役割** を担います。環境変数 `ESCAPE_MODE` で決まります：`lobby`（Web + ショップ + 予約）または `room`（1つのテーマ、1回のゲーム）。

## 5. Docker、Podman、containerd — 誰が何をするのか

仕事内容に「コンテナ」と書かれたツールはたくさんあります。それぞれ異なるレベルで働いています。

```mermaid
flowchart LR
  U[あなた] --> P[Podman / Docker<br>イメージのビルド・実行・保存]
  K[kubelet<br>Kubernetes のノードエージェント] -->|CRI| CD[containerd<br>コンテナを保持して実行]
  CD --> RC[runc<br>Linux プロセスを起動]
  P -. podman save → ctr import .-> CD
```

| ツール | レベル | ここでの用途 |
|---|---|---|
| **Docker** | 開発者向けツール：ビルド、実行、compose | スタンドアロン版（`docker compose up`） |
| **Podman** | Docker 互換、バックグラウンドデーモンなし、Linux にプリインストールされていることが多い | `kube-cp` でのイメージのビルド（`podman build`） |
| **containerd** | 各ノードで Kubernetes がやり取りするランタイム | ロビーとルーム Pod の実行 |
| **ctr** | containerd 専用のコマンドラインツール | このゲームのイメージを containerd に取り込む |
| **CRI** | Container Runtime Interface — kubelet とランタイムをつなぐ「プラグ」 | （自動） |
| **runc** | いちばん小さな部品：隔離された Linux プロセスを実際に起動する | （自動） |

**なぜ `podman save` と `ctr import` なのか？** 普通はイメージをレジストリに push し、各ノードがそれを pull します。この実習環境にはレジストリがないので、`scripts/build-and-deploy.sh` が手作業で同じことをします。

```bash
podman build -t localhost/escape:0.1.0 .                     # ビルド
podman save -o /tmp/escape-0.1.0.tar localhost/escape:0.1.0  # イメージ → 1つの .tar ファイル
ctr -n k8s.io images import /tmp/escape-0.1.0.tar            # .tar → containerd（namespace k8s.io = Kubernetes が使うもの）
scp /tmp/escape-0.1.0.tar root@kube-w1:/tmp/ && ssh root@kube-w1 ctr -n k8s.io images import ...   # 各ワーカーでも同じ
```

イメージはすでにノード上にあるので、Pod は `imagePullPolicy: Never` — 「ダウンロードしようとしない」— を使います。

> **このゲームでは：** イメージを持っているノードには `escape.io/image=ready` というラベルが付きます。ルーム Pod は、そのラベルを持つノードにだけ配置されます（[10番](#10-ノードを選ぶラベルセレクターアフィニティテイント)）。

## 6. なぜ Kubernetes なのか？

Docker だけでは、コンテナは **1台** のコンピューターで動きます。コンピューターが何台もあり、コンテナがたくさんになると、誰かが次のような質問に答えなければなりません。

- 次のコンテナを置く余裕があるのはどのコンピューター？
- コンテナがクラッシュした — 誰が再起動する？
- コンテナは新しい IP アドレスで現れたり消えたりする — ユーザーはどうやってそれを見つける？
- コンテナを作ったり消したりしてよいのは誰？

**Kubernetes**（よく **K8s** と書きます — K、8文字、s）がこれらに答えます。**何が欲しいか**（「ロビーを1つ、この IP で到達できるように」）を伝えると、現実がそれに一致するまで働き続けます。これを **desired state（望む状態）** あるいは **宣言的** 管理と呼びます。

```mermaid
flowchart LR
  D[望む状態<br>あなたが書いた YAML] --> C{コントローラー<br>比較する}
  A[実際の状態<br>動いているもの] --> C
  C -->|違う？| F[直す：<br>起動・停止・移動]
  F --> A
```

このループは止まりません。ロビーの Pod を手で削除しても、数秒後には Deployment コントローラーが新しいものを作ります。

## 7. Kubernetes クラスタの構成要素

**クラスタ** はマシン（**ノード**）の集まりです。1台以上が **コントロールプレーン**（頭脳）で、残りが **ワーカー**（手）です。

```mermaid
flowchart TB
  subgraph CP["kube-cp — コントロールプレーン 192.168.126.10"]
    API[kube-apiserver<br>すべてのリクエストの玄関]
    ETCD[(etcd<br>望む状態のデータベース)]
    SCH[kube-scheduler<br>新しい Pod のノードを選ぶ]
    CM[controller-manager<br>修正ループ]
    API <--> ETCD
    SCH --> API
    CM --> API
  end
  subgraph W1["kube-w1 — ワーカー .11"]
    K1[kubelet] --> C1[containerd]
    P1[kube-proxy]
  end
  subgraph W2["kube-w2 — ワーカー .12"]
    K2[kubelet] --> C2[containerd]
    P2[kube-proxy]
  end
  K1 --> API
  K2 --> API
  U[kubectl] --> API
```

| 部品 | 動く場所 | 役割 |
|---|---|---|
| **kube-apiserver** | コントロールプレーン | クラスタへの唯一の入り口。`kubectl`、kubelet、コントローラーはすべてここと話す |
| **etcd** | コントロールプレーン | すべてのオブジェクトを保存する、小さく信頼性の高いキー・バリューデータベース |
| **kube-scheduler** | コントロールプレーン | ノードが決まっていない新しい Pod を見て、最適なノードを選ぶ |
| **kube-controller-manager** | コントロールプレーン | 望む状態 = 実際の状態 を保つコントローラー（Deployment、ReplicaSet、Node …）を動かす |
| **kubelet** | 全ノード | ノードのエージェント。自分のノード向けの Pod を受け取り、containerd に実行を頼む |
| **kube-proxy** | 全ノード | Service の IP が正しい Pod に届くようにネットワークルールを設定する |
| **コンテナランタイム** | 全ノード | ここでは containerd |
| **CNI プラグイン** | 全ノード | Pod に IP アドレスを与えて接続する（Calico） |

実際に入力するツール：

- **kubeadm** はクラスタを構築します：コントロールプレーンで `kubeadm init`、ワーカーで `kubeadm join`。
- **kubectl** はリモコンです：`kubectl get pods`、`kubectl apply -f`、`kubectl logs`。
- **kubeconfig**（`~/.kube/config`）は、API サーバーがどこにあり、あなたが誰なのかを kubectl に伝えるファイルです。ここでは `kube-cp` にしかないので、ワーカーで `kubectl` を実行すると失敗します（[08 · トラブルシューティング](../../08-Troubleshooting/README/README.ja.md)）。

> **このゲームでは：** クラスタは [`cluster/`](../../../cluster/) のスクリプトで構築します — Debian 13、Kubernetes 1.34、containerd、Calico、MetalLB。

## 8. 望む状態を書く：YAML と `kubectl apply`

Kubernetes のオブジェクトは **YAML** — インデントされた `key: value` のテキスト — で書きます。どのオブジェクトも同じ4つの部分を持ちます。

```yaml
apiVersion: apps/v1          # この kind を定義する API バージョン
kind: Deployment             # オブジェクトの種類
metadata:                    # 名前、namespace、ラベル
  name: escape-lobby
  namespace: escape-system
spec:                        # 望むもの（望む状態）
  replicas: 1
  ...
```

`kubectl apply -f k8s/escape.yaml` はファイル全体を API サーバーに送ります。何度実行しても安全です：Kubernetes は違う部分だけを変更します。1つのファイルに `---` で区切って複数のオブジェクトを入れられます。

> **このゲームでは：** 常設のものはすべて1つのファイル [`k8s/escape.yaml`](../../../k8s/escape.yaml) にあります。ルーム Pod はそのファイルには **ありません** — ロビーが Python からその場で作ります（`server/sessions.py`、`_pod_manifest`）。

## 9. このゲームで使う Kubernetes オブジェクト

### Namespace — オブジェクトのフォルダー

**Namespace** はオブジェクトをグループにまとめ、グループごとに権限を設定できるようにします。名前は1つの namespace の中で一意であればよいのです。

> **このゲームでは：** `escape-system` にロビーが、`escape-rooms` にルーム Pod が入ります。すべてのルームの片付けは1コマンドです：`kubectl -n escape-rooms delete pod -l app=escape-room`。

### Pod — Kubernetes が動かす最小の単位

**Pod** は、IP アドレスを共有し同じノードで動く1つ以上のコンテナです。普通は 1 Pod = 1 コンテナです。

- Pod は **使い捨て** です。Pod が死んでも修理はされず、新しいものが作られます。
- 各 Pod は CNI から独自の IP アドレスをもらいます（例：`10.244.1.23`）。

> **このゲームでは：** 予約ごとに `room-tower-3fa9c1` のような名前の Pod が作られます。`restartPolicy: Never`（終わったゲームは再起動しない）と、`activeDeadlineSeconds` = 制限時間 + 30分が設定されているので、忘れられたルームは自分で消えます。

### Deployment — 「この Pod を N 個動かし続けて」

**Deployment** は **ReplicaSet** を管理し、ReplicaSet は要求された数の Pod のコピー（**レプリカ**）を生かし続け、更新時には入れ替えます。

> **このゲームでは：** `escape-lobby` は `replicas: 1` と `strategy: Recreate` です。コピーが1つなのは、進行中のゲームがロビーのメモリに保持されているからです。*Recreate* は新しいロビーを起動する前に古いロビーを止めるので、2つのロビーが同じセーブファイルを奪い合うことはありません。

### Service — 変わらない名前とアドレス

Pod の IP は、Pod が作り直されるたびに変わります。**Service** は（**ラベル** で選んだ）Pod のグループに1つの安定したアドレスを与え、トラフィックを振り分けます。

| タイプ | 到達できる場所 | よくある用途 |
|---|---|---|
| `ClusterIP`（既定） | クラスタの内部のみ | Pod 同士 |
| `NodePort` | `<任意のノード IP>:30000–32767` | 手早いテスト |
| `LoadBalancer` | 本物の外部 IP | クラスタの外にいるユーザー |

> **このゲームでは：** Service `escape` は `type: LoadBalancer` で、`app: escape-lobby` の Pod を選び、ポート **80 → 8080** に対応付けます。MetalLB がこれに `192.168.126.100` を与えます。ルーム Pod には Service が **ありません**：ルームと話すのはロビーだけで、Pod IP で直接話します。

### ConfigMap — 設定やファイルをオブジェクトとして

**ConfigMap** はテキスト（設定、小さなファイル）を保存し、ファイルとして Pod にマウントできます。

> **このゲームでは：** 任意の ConfigMap `escape-custom-themes` が `/extra-themes` にマウントされます。そこに自作テーマの JSON を入れると、ロビーに表示されます（[06 · 構成 → カスタムテーマ](../../06-Configuration/05-Custom-Themes/README/README.ja.md)）。

### ServiceAccount、Role、RoleBinding — [14番](#14-権限serviceaccount-と-rbac)を参照してください。

## 10. ノードを選ぶ：ラベル、セレクター、アフィニティ、テイント

**ラベル** は任意のオブジェクトに付ける `key=value` のタグです。**セレクター** はラベルでオブジェクトを探します。

```bash
kubectl label node kube-w1 escape.io/image=ready
kubectl get nodes -L escape.io/image          # そのラベルを列として表示
kubectl get pods -l app=escape-room           # ラベルで選択
```

Pod が動く場所に影響を与える方法を、単純なものから柔軟なものへ並べます。

| 手段 | 意味 | このゲームでは |
|---|---|---|
| `nodeSelector` | 「このラベルをそのまま持つノードだけ」 | ロビー：`kubernetes.io/hostname: kube-cp`（セーブがそのノードにある） |
| **node affinity**（required） | 同じだが、`In`、`NotIn`、`Exists` などの演算子が使える | ルーム Pod：`escape.io/image` が `ready` のノードだけ |
| **pod anti-affinity**（preferred） | 「こういう Pod の隣にはなるべく置かないで」 | ルーム Pod はルームの少ないノードを好む（`weight: 50`）ので、ルームが分散する |
| **taint**（ノードに付ける） | 「これを許容しない限り Pod は近づかないで」 | コントロールプレーンには `node-role.kubernetes.io/control-plane:NoSchedule` がある |
| **toleration**（Pod に付ける） | 「その taint を受け入れます」 | ロビーとルーム Pod はこれを許容するので、`kube-cp` でも動く *ことができる* |

*Required* のルールは必ず満たす必要があり、満たせないと Pod は `Pending` のままです。*Preferred* のルールは重み付きの希望です。

## 11. ヘルスとリソース：プローブ、リクエスト、リミット

**プローブ** で kubelet がコンテナをチェックします。

| プローブ | 問いかけ | 失敗すると |
|---|---|---|
| `readinessProbe` | 「トラフィックを受ける準備はできた？」 | 準備ができるまで Service から外される |
| `livenessProbe` | 「まだ生きてる？」 | コンテナが再起動される |
| `startupProbe` | 「起動は終わった？」 | （ここでは使わない） |

> **このゲームでは：** ロビーは `GET /api/health` に応答し、ルーム Pod は毎秒 `GET /room/health` に応答します。ロビーはプレイヤーを入室させる前に `kubectl wait --for=condition=Ready` で待ちます — だから画面がフェードインした瞬間に、ルームの準備はできています。

**リクエストとリミット** は CPU とメモリを表します。

- **request** = Pod に保証される量。スケジューラーはリクエストが収まる場所にだけ Pod を置きます。
- **limit** = 上限。リミットを超えてメモリを使うとコンテナは強制終了されます（**OOMKilled**）。
- CPU は **ミリコア** で数えます：`1000m` = CPU コア1つ、`20m` = コアの 2 %。

| Pod | CPU request | メモリ request | メモリ limit |
|---|---|---|---|
| ロビー | 100m | 96 Mi | 384 Mi |
| 各ルーム | 20m | 32 Mi | 128 Mi |

ルームがとても小さいのは、ルールをチェックするだけだからです。3D の描画はすべてプレイヤーのブラウザーで行われます。

## 12. ネットワーク：Pod IP、CNI、Service、LoadBalancer

この実習環境には3つの異なるアドレス範囲があります。これらを区別することが、ここでいちばん大切なネットワークの考え方です。

| 範囲 | 使う者 | 例 |
|---|---|---|
| `192.168.126.0/24` | VMware の NAT ネットワーク（**VMnet8**）上の VM | `kube-cp` = `.10`、ゲーム = `.100` |
| `10.244.0.0/16` | **Pod IP**、Calico が割り当てる | `10.244.1.23` |
| `10.96.0.0/12` | **Service の ClusterIP**、仮想 | `10.96.0.10`（DNS） |

**CNI と Calico。** Kubernetes は自分では Pod をつなぎません。**CNI プラグイン**（Container Network Interface）が各 Pod に IP を与え、ノード間のトラフィックをルーティングします。ここでは **Calico** を使います。CNI がインストールされるまで、すべてのノードは `NotReady` です。

> [!IMPORTANT]
> Calico の既定の Pod 範囲は `192.168.0.0/16` で、これは VM ネットワーク `192.168.126.0/24` を **含んで** しまいます。2つのネットワークが同じアドレスを主張すると、ルーティングが壊れます。そのため `cluster/04-calico/prepare-calico.sh` はこれを `10.244.0.0/16` — `kubeadm init` に渡したのと同じ `podSubnet` — に書き換えます。

**kube-proxy** は、各ノードの iptables ルールを使って Service の仮想 IP を本物の Pod IP に変換します。

**LoadBalancer と MetalLB。** クラウド（AWS、GCP …）では、`type: LoadBalancer` はクラウドにパブリック IP を要求します。自前の VM にはクラウドがないので、Service はずっと `<pending>` のままになってしまいます。**MetalLB** がその穴を埋めます。

1. VM ネットワーク上の空きアドレスの **プール** を MetalLB に渡します：`192.168.126.100–120`。
2. LoadBalancer の Service が現れると、MetalLB はプールからアドレスを1つ選びます。
3. **L2 モード** では、1台のノードがそのアドレスへの **ARP** リクエストに応答する（「`192.168.126.100` は私です！」）ので、Windows のブラウザーからのトラフィックがクラスタに届きます。

```mermaid
sequenceDiagram
  participant B as Windows のブラウザー
  participant N as ノード - MetalLB speaker
  participant S as Service escape
  participant L as ロビー Pod 10.244.x.x:8080
  participant R as ルーム Pod 10.244.y.y:8080
  B->>N: ARP: 192.168.126.100 は誰？
  N-->>B: 私です（このノードの MAC）
  B->>N: GET http://192.168.126.100/
  N->>S: kube-proxy のルール
  S->>L: ポート 80 → 8080
  B->>L: POST /api/run/unlock（錠を試す）
  L->>R: POST http://10.244.y.y:8080/room/unlock
  R-->>L: 結果
  L-->>B: 結果
```

**Service links。** Kubernetes は既定で、同じ namespace のすべての Service を `ESCAPE_PORT=tcp://10.96.x.x:80` のような環境変数として各コンテナに入れます。このアプリも `ESCAPE_*` 変数を読むので、`escape` という名前の Service がアプリを壊してしまいました。そのため、すべての Pod で `enableServiceLinks: false` を設定しています（[08 · トラブルシューティング](../../08-Troubleshooting/README/README.ja.md)）。

## 13. ストレージ：セーブの置き場所

コンテナの中で書いたファイルは、コンテナと一緒に消えます。データを残すには **ボリューム** をマウントします。

| ボリュームの種類 | 意味 | このゲームでは |
|---|---|---|
| `hostPath` | ノード自身のフォルダー | `kube-cp` の `/var/lib/escape` → ロビーの `/save`（プレイヤーのプロフィール） |
| `configMap` | ConfigMap から来るファイル | `/extra-themes` のカスタムテーマ |
| `persistentVolumeClaim` | ストレージシステムから借りる領域 | （使わない — 実習環境なら1ノードのフォルダーで十分） |

`hostPath` は1つのノードに結びついているので、ロビーは `nodeSelector` で `kube-cp` に固定されています。ルーム Pod は **ファイルを持ちません**：ゲームが終わると、ロビーが結果をプレイヤーのプロフィールに書き込みます。

## 14. 権限：ServiceAccount と RBAC

API サーバーと話す Pod には、身元と権限が必要です。

- **ServiceAccount** は Pod のための身元です。そのトークンは自動的に Pod にマウントされ、Pod 内の `kubectl` がそれを使います。
- **RBAC**（Role-Based Access Control）は、その身元が何をしてよいかを決めます。
  - **Role** は、**1つの namespace** の中で `resources` に対して許可する `verbs` を並べたものです。
  - **RoleBinding** は、その Role を ServiceAccount（またはユーザー）に与えます。

> **このゲームでは：** ServiceAccount `escape-game`（`escape-system` 内）は、`escape-rooms` の Role `escape-room-manager` に結び付けられています。この Role が許すのは `pods` に対する `create, get, list, watch, delete, patch` だけです。ロビーはそれ以外には触れられません — Service にも、Secret にも、他の namespace にも。これが **最小権限の原則** です。

```bash
kubectl auth can-i create pods -n escape-rooms --as=system:serviceaccount:escape-system:escape-game   # yes
kubectl auth can-i delete pods -n kube-system  --as=system:serviceaccount:escape-system:escape-game   # no
```

## 15. すべてを1枚の地図に

```mermaid
flowchart TB
  subgraph NET["VMware NAT · 192.168.126.0/24"]
    WIN[Windows のブラウザー]
    subgraph CL["Kubernetes クラスタ"]
      MLB[[MetalLB<br>192.168.126.100]]
      subgraph SYS["namespace escape-system"]
        SVC[Service escape<br>LoadBalancer 80→8080]
        DEP[Deployment escape-lobby<br>replicas 1]
        LOB[Pod ロビー<br>ServiceAccount escape-game]
        HP[(hostPath<br>/var/lib/escape)]
        CMAP[(ConfigMap<br>escape-custom-themes)]
      end
      subgraph RMS["namespace escape-rooms"]
        R1[Pod room-tower-…]
        R2[Pod room-rose-…]
      end
      RB{{Role + RoleBinding<br>pods のみ}}
      API[kube-apiserver]
    end
  end
  WIN --> MLB --> SVC --> LOB
  DEP --> LOB
  LOB --- HP
  LOB --- CMAP
  LOB -- kubectl apply/delete --> API
  RB -. 許可 .-> LOB
  API --> R1
  API --> R2
  LOB -- /api/run/* → /room/* --> R1
  LOB -- /api/run/* → /room/* --> R2
```

| 概念 | ファイル | 探すところ |
|---|---|---|
| イメージ、レイヤー | [`Dockerfile`](../../../Dockerfile) | `FROM`、`RUN fetch_assets.py`、`CMD` |
| Namespace、RBAC、Deployment、Service | [`k8s/escape.yaml`](../../../k8s/escape.yaml) | `kind:` の行 |
| ルーム Pod の spec（アフィニティ、プローブ、リミット、期限） | [`server/sessions.py`](../../../server/sessions.py) | `_pod_manifest` |
| ルーム Pod の作成 / 待機 / 削除 | [`server/sessions.py`](../../../server/sessions.py) | `_start_pod`、`end_session` |
| ビルド → 取り込み → ラベル → デプロイ | [`scripts/build-and-deploy.sh`](../../../scripts/build-and-deploy.sh) | `[1/6]` … `[6/6]` |
| クラスタ構築 | [`cluster/`](../../../cluster/) | `01-node-prep` … `06-test` |

## 16. 用語集

| 言葉 | 短い意味 |
|---|---|
| **クラスタ（Cluster）** | Kubernetes が1つとして管理するマシンの集まり |
| **ノード（Node）** | クラスタ内の1台のマシン（ここでは VM） |
| **コントロールプレーン（Control plane）** | API サーバー、etcd、スケジューラー、コントローラーを動かすノード |
| **ワーカー（Worker）** | アプリケーションの Pod を動かすノード |
| **Pod** | Kubernetes が動かす最小の単位：1つの IP を持つ1つ以上のコンテナ |
| **Deployment / ReplicaSet** | Pod のコピーを N 個動かし続け、更新する |
| **Service** | Pod のグループの前に置く安定したアドレス |
| **Namespace** | オブジェクトのフォルダー |
| **ラベル / セレクター** | オブジェクトに付けるタグ / タグによる検索 |
| **テイント / トレレーション** | ノードに付ける「近づかないで」の印 / それを無視してよいという許可 |
| **アフィニティ** | Pod がどこで動くのを好むか、またはどこで動かなければならないかのルール |
| **プローブ** | kubelet が行うヘルスチェック |
| **CNI** | Pod にネットワークアドレスを与えるプラグイン（Calico） |
| **MetalLB** | ベアメタルや VM のクラスタで、LoadBalancer の Service に本物の IP を与える |
| **ARP** | ローカルネットワークでの「この IP を持っているのは誰？」という問いかけ |
| **RBAC** | 誰が何をしてよいかのルール |
| **kubeadm / kubectl / kubelet** | クラスタを構築する / リモコン / ノードのエージェント |
| **containerd / ctr** | 各ノードのコンテナランタイム / そのコマンドラインツール |
| **OOMKilled** | リミットを超えてメモリを使ったため、コンテナが停止されたこと |
| **望む状態（Desired state）** | YAML で宣言した内容。Kubernetes は現実をそれに合わせ続ける |

## 17. もっと学ぶ

- Kubernetes ドキュメント — 概念：https://kubernetes.io/docs/concepts/
- kubeadm：https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/
- Calico：https://docs.tigera.io/calico/latest/about/
- MetalLB — 概念と L2 モード：https://metallb.universe.tf/concepts/
- containerd：https://containerd.io/docs/
- Podman：https://docs.podman.io/

---

次へ：[05 · アーキテクチャ →](../../05-Architecture/README/README.ja.md)
