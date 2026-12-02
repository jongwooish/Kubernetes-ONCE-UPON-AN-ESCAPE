# 06-2 · ゲームのデプロイ

[English](../README.md) | [한국어](README.ko.md) | **日本語** | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← 06-1 · クラスタ構築](../../01-Cluster-Setup/README/README.ja.md) · 次へ：[06-3 · ルームとスケーリング →](../../03-Rooms-and-Scaling/README/README.ja.md)

`kube-cp` でゲームのイメージをビルドし、それを全ノードに置き、ロビーをデプロイします。すべてを1つのスクリプトが行います：[`scripts/build-and-deploy.sh`](../../../../scripts/build-and-deploy.sh)。

## 目次

- [始める前に](#始める前に)
- [任意：ワーカーへの SSH 鍵](#任意ワーカーへの-ssh-鍵)
- [デプロイスクリプトを実行する](#デプロイスクリプトを実行する)
- [各ステップがすること](#各ステップがすること)
- [ゲームを開く](#ゲームを開く)
- [すべてが正常か確認する](#すべてが正常か確認する)
- [コードを変更した後の更新](#コードを変更した後の更新)
- [アンインストール](#アンインストール)

## 始める前に

- [06-1 · クラスタ構築](../../01-Cluster-Setup/README/README.ja.md) が終わっている：3ノードが `Ready`、MetalLB が動いていて、テストアプリは **削除済み**。
- `kube-cp` で `root` になっていて、解凍したフォルダー `~/once-upon-an-escape` の中にいる。
- サブネットが `192.168.126.0/24` でない場合、`k8s/escape.yaml` が **あなたの** IP を使っている（[方法](../../01-Cluster-Setup/README/README.ja.md#まずサブネットを確認する)）。
- `kube-cp` に **Podman** がインストールされている（`apt-get install -y podman`）。Kubernetes 自体は Podman を必要としません。イメージのビルドにだけ使います。

## 任意：ワーカーへの SSH 鍵

ルーム Pod をワーカーで動かせるように、スクリプトは root として `scp` と `ssh` でイメージを各ワーカーにコピーします。鍵がないと、ワーカーごとにパスワードを2回ずつ聞かれます。それを避けるため、一度だけ鍵を設定しておきましょう。

```bash
ssh-keygen -t ed25519 -N '' -f ~/.ssh/id_ed25519      # すでに鍵があれば省略
ssh-copy-id root@192.168.126.11
ssh-copy-id root@192.168.126.12
```

ワーカーに触りたくない？ 下の `DISTRIBUTE=0` を使ってください — その場合、すべてのルーム Pod が `kube-cp` で動きます。

## デプロイスクリプトを実行する

```bash
cd ~/once-upon-an-escape
sed -i 's/\r$//' scripts/*.sh           # ファイルが Windows を通った場合のみ
bash scripts/build-and-deploy.sh         # ルームを全ノードで
# または
DISTRIBUTE=0 bash scripts/build-and-deploy.sh   # ルームは kube-cp のみ、ワーカーへの SSH なし
```

最初のビルドは Python、kubectl、3D アセットをダウンロードするので数分かかります。2回目以降のビルドはキャッシュを再利用します。

<img src="../images/build-image.png" width="760" alt="podman build と containerd への取り込み">

*（アセットのステップがない初期のビルドのスクリーンショットです。実際には `STEP` の行がもう少し多く表示されます。）*

## 各ステップがすること

| ステップ | コマンド（簡略化） | 理由 |
|---|---|---|
| **1/6** ビルド | `podman build -t localhost/escape:0.1.0 .` | [`Dockerfile`](../../../../Dockerfile) からイメージを作る |
| **2/6** 取り込み | `podman save` → `ctr -n k8s.io images import` → `kubectl label node kube-cp escape.io/image=ready` | Kubernetes が使うのは Podman ではなく containerd。イメージを containerd の `k8s.io` namespace に移し、このノードに「イメージあり」の印を付ける |
| **3/6** 配布 | 各ワーカーに `.tar` を `scp` → `ctr images import` → ワーカーにラベルを付ける | ルーム Pod はイメージがある場所でしか起動できない（`imagePullPolicy: Never`）。失敗したワーカーはラベルが **外される** ので、そこにルームが配置されることはない |
| **4/6** 古いものを削除 | `kubectl delete namespace orbit-system --ignore-not-found` | プロジェクトの以前の名前の後片付け。存在しなければ何も起きない |
| **5/6** デプロイ | `kubectl apply -f k8s/escape.yaml`、ロビーを再起動、古いルーム Pod を削除 | namespace、RBAC、Deployment、Service を作成 / 更新し、新しいイメージでまっさらな状態から始める |
| **6/6** 待機 | `kubectl rollout status deployment/escape-lobby` | ロビーの readiness probe が通るまで待ち、Pod、Service、URL を表示する |

最後に、ロビーが `Running` になり、Service に `EXTERNAL-IP 192.168.126.100` があるのが見えます。

<img src="../images/deploy-done.png" width="760" alt="デプロイ完了：ロビーが Running、LoadBalancer IP">

## ゲームを開く

Windows PC で **http://192.168.126.100/**（またはあなたの MetalLB のアドレス）を開きます。ニックネームでログインし、テーマを予約しましょう。

遊んでいる間、ロビーのログとルーム Pod を観察してみてください。

```bash
kubectl -n escape-system logs deploy/escape-lobby -f       # ロビー
kubectl -n escape-rooms get pods -o wide -w                # ルーム Pod が現れては消える
```

<img src="../images/lobby-log.png" width="620" alt="ロビーのログとルーム Pod の観察">

ロビーには独自の **稼働状況** もあります：*ロビー → 稼働状況* に、動いているすべてのルームとそのノード、Pod IP が一覧で表示されます。

## すべてが正常か確認する

```bash
kubectl get nodes -L escape.io/image                       # どのノードにイメージがあるか
kubectl -n escape-system get deploy,pods,svc -o wide
kubectl -n escape-rooms get pods -o wide
curl -s http://192.168.126.100/api/health                  # {"ok": true, "version": "0.1.0"}
kubectl auth can-i create pods -n escape-rooms --as=system:serviceaccount:escape-system:escape-game   # yes
```

| こう見えたら | 意味 |
|---|---|
| Service が `EXTERNAL-IP <pending>` | MetalLB に空きアドレスがない — プールと、テストアプリが削除されているかを確認 |
| ロビーが `ErrImageNeverPull` | `kube-cp` の containerd にイメージがない — スクリプトをもう一度実行し、ステップ 2 を確認 |
| ロビーが `ValueError … ESCAPE_` で `CrashLoopBackOff` | `enableServiceLinks: false` のない古いマニフェスト — [08 · トラブルシューティング](../../../08-Troubleshooting/README/README.ja.md) |
| ルーム Pod が `Pending` | `escape.io/image=ready` を持つノードがない、またはノードがいっぱい — `kubectl -n escape-rooms describe pod <name>` |

## コードを変更した後の更新

`~/once-upon-an-escape` のファイルを変更し、同じスクリプトをもう一度実行します。イメージのタグは `0.1.0` のままなので、確実に新しいイメージが使われるよう、スクリプトはロビーを再起動し、古いルーム Pod を削除します。

セーブは残ります。`kube-cp` の `/var/lib/escape` にあるからです。

## アンインストール

```bash
kubectl delete -f k8s/escape.yaml                # namespace、RBAC、Deployment、Service（とすべてのルーム Pod）
rm -rf /var/lib/escape                           # プレイヤーのプロフィール — 消したい場合のみ
ctr -n k8s.io images rm localhost/escape:0.1.0   # イメージがあるすべてのノードで
kubectl label node --all escape.io/image-
```

---

次へ：[06-3 · ルームとスケーリング →](../../03-Rooms-and-Scaling/README/README.ja.md)
