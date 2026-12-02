# 06-3 · ルームとスケーリング

[English](../README.md) | [한국어](README.ko.md) | **日本語** | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← 06-2 · ゲームのデプロイ](../../02-Deploy-Game/README/README.ja.md) · 次へ：[06-4 · Docker とスタンドアロン →](../../04-Docker-Standalone/README/README.ja.md)

Kubernetes 版の楽しいところ：予約のひとつひとつが本物の Pod です。このページでは、それを観察する方法、どこに配置されるか、上限の変え方、そして複数のプレイヤーでテストする方法を紹介します。

## 目次

- [ルーム Pod が生まれる様子を見る](#ルーム-pod-が生まれる様子を見る)
- [ルームはどこで動く？](#ルームはどこで動く)
- [ルームはいくつ入る？](#ルームはいくつ入る)
- [ルームの上限を変える](#ルームの上限を変える)
- [Pod を使わないルーム](#pod-を使わないルーム)
- [複数のプレイヤーでテストする](#複数のプレイヤーでテストする)
- [メンテナンスのためにワーカーを外す](#メンテナンスのためにワーカーを外す)
- [ワーカーを追加する](#ワーカーを追加する)
- [ルームを片付ける](#ルームを片付ける)

## ルーム Pod が生まれる様子を見る

`kube-cp` への SSH ウィンドウを2つ開きます。

```bash
# ウィンドウ 1
kubectl -n escape-rooms get pods -o wide -w
# ウィンドウ 2
kubectl -n escape-system logs deploy/escape-lobby -f
```

ブラウザーで *The Girl in the High Tower*（高い塔の少女）を予約してみましょう。ウィンドウ 1 には次のように表示されます。

```text
NAME                 READY   STATUS              NODE
room-tower-3fa9c1    0/1     Pending             <none>
room-tower-3fa9c1    0/1     ContainerCreating   kube-w2
room-tower-3fa9c1    1/1     Running             kube-w2       ← ここでブラウザーがフェードイン
...
room-tower-3fa9c1    1/1     Terminating         kube-w2       ← 脱出した、または退室した
```

ルーム Pod の中をのぞいてみましょう。

```bash
kubectl -n escape-rooms get pod room-tower-3fa9c1 -o yaml | less     # ロビーが生成した spec
kubectl -n escape-rooms get pods -L theme,player                     # ラベル：theme、player（ハッシュ化）
kubectl -n escape-rooms logs room-tower-3fa9c1
```

## ルームはどこで動く？

ロビーは、次の配置ルールで各ルーム Pod を作ります（`server/sessions.py`、`_pod_manifest`）。

| ルール | 効果 |
|---|---|
| node affinity **required**：`escape.io/image In [ready]` | イメージを持つノードだけ |
| `kubernetes.io/hostname` に対する pod anti-affinity **preferred**（weight 50） | できるだけルームをノード間に分散させる |
| `node-role.kubernetes.io/control-plane` に対する toleration | `kube-cp` もルームを引き受けられる |

```bash
kubectl get nodes -L escape.io/image
kubectl -n escape-rooms get pods -o wide        # NODE 列
```

ルームを **ワーカーだけ** で動かしたい？ コントロールプレーンからラベルを外します。

```bash
kubectl label node kube-cp escape.io/image-
```

（ロビー自体は、自身の `nodeSelector` によって `kube-cp` にとどまります。）

## ルームはいくつ入る？

各ルームは **CPU 20m** と **メモリ 32 Mi**（リミット 128 Mi）をリクエストします。スケジューラーが見るのはリクエストだけです。

| ノード | 割り当て可能量（例） | CPU で見たルーム数 | メモリで見たルーム数 |
|---|---|---|---|
| 2 vCPU、4 GB のワーカー | 約 1900m、約 3.5 Gi | 約 90 | 約 100 |

実際には、それよりずっと前にロビーの上限（`ESCAPE_MAX_ROOMS`、既定 **12**）に達します。

```bash
kubectl describe node kube-w1 | sed -n '/Allocated resources/,/Events/p'
kubectl top pods -n escape-rooms          # metrics-server が必要（既定ではインストールされていない）
```

## ルームの上限を変える

```bash
kubectl -n escape-system set env deployment/escape-lobby ESCAPE_MAX_ROOMS=30
kubectl -n escape-system rollout status deployment/escape-lobby
```

または、次のデプロイでも変更が残るように、`k8s/escape.yaml` を編集して `kubectl apply -f k8s/escape.yaml` します。

> [!WARNING]
> 環境変数を変えると **ロビーが再起動します**。進行中のゲームはロビーのメモリに保持されているので、終了してしまいます。誰も遊んでいないときに行い、その後で残ったルームを削除してください：`kubectl -n escape-rooms delete pod -l app=escape-room`。

上限に達しても、新しい予約は **そのまま使えます**：Pod の代わりにロビーのプロセスの中で動きます（稼働状況には `(local)` と表示されます）。誰も断られません。

## Pod を使わないルーム

```bash
kubectl -n escape-system set env deployment/escape-lobby ESCAPE_SESSION_PODS=0
```

これで、すべてのルームがロビーの中で動きます — スタンドアロン版と同じです。`1` に戻すと再び Pod を使います。比べてみるのに便利です：同じゲームを、プレイヤーごとの Pod ありとなしで。

## 複数のプレイヤーでテストする

1台の PC で複数のプレイヤーになれます。

1. 通常のウィンドウで `http://192.168.126.100/` を開き、`alice` としてログインします。
2. **プライベートウィンドウ**（または別のブラウザー）を開き、`bob` としてログインします。
3. `alice` がテーマを予約します。右上の **参加コード** をメモします。
4. `bob`：*ロビー → テーマ → 協力プレイ参加* → コード → **参加**。

パーティーのルーム Pod は **1つだけ** です。

```bash
kubectl -n escape-rooms get pods      # Pod 1つ、プレイヤー2人
```

`alice` として錠を開けると、`bob` には約 0.3 秒以内にそれが見えます。`bob` として退室しても、Pod は `alice` のために動き続けます。`alice` として退室すると、Pod は削除されます。

*別々の* ルームをいくつも作るには、違うニックネームでプライベートウィンドウを増やし、コードなしで予約します。ルームがノード間に分散する様子を見てみましょう。

## メンテナンスのためにワーカーを外す

```bash
kubectl cordon kube-w1                 # そこには新しい Pod を置かない
kubectl label node kube-w1 escape.io/image-
# … kube-w1 で進行中のゲームが終わるのを待つ、または：
kubectl -n escape-rooms delete pod --field-selector spec.nodeName=kube-w1
# … メンテナンス …
kubectl uncordon kube-w1
kubectl label node kube-w1 escape.io/image=ready
```

ルーム Pod は `restartPolicy: Never` を使い、Deployment に管理されていないので、削除されたルーム Pod は **作り直されません** — そのゲームは終了します。これは意図どおりです：ルームは1つの予約に属するものだからです。

## ワーカーを追加する

1. 4台目の VM（`kube-w3`、例：`192.168.126.13`）を作り、すべてのノードの `cluster/01-node-prep/hosts.add` に追加します。
2. その VM で [06-1 · クラスタ構築](../../01-Cluster-Setup/README/README.ja.md) の Part 1〜3 を実行し、`kubeadm join` します。
3. `bash scripts/build-and-deploy.sh` をもう一度実行します — `kubectl get nodes` にある **すべての** ノードにイメージをコピーし、ラベルを付けます。

## ルームを片付ける

```bash
kubectl -n escape-rooms get pods
kubectl -n escape-rooms delete pod -l app=escape-room          # すべてのルーム（進行中のゲームは終了）
kubectl -n escape-rooms delete pod --field-selector=status.phase=Failed
```

これが必要になることはめったにありません：ゲームが終わるとルームは削除され、放置されたセッションはロビーの reaper が片付け、さらに最後の安全策として、すべてのルーム Pod に `activeDeadlineSeconds` = 制限時間 + 30分が設定されています。詳しくは：[07 · セッション](../../../07-Sessions/README/README.ja.md)。

---

次へ：[06-4 · Docker とスタンドアロン →](../../04-Docker-Standalone/README/README.ja.md)
