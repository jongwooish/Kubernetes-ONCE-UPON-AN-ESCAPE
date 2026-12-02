# 08 · トラブルシューティング

[English](../README.md) | [한국어](README.ko.md) | **日本語** | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← ドキュメント](../../README/README.ja.md) · 前へ：[07 · セッション](../../07-Sessions/README/README.ja.md) · 次へ：[09 · リファレンス →](../../09-Reference/README/README.ja.md)

このページの問題は、すべてプロジェクトを作りながら・遊びながら実際に起きたものです。どれも **症状 → 原因 → 解決** の形でまとめています。スクリーンショットの赤い枠が見るべき場所です。

> [!NOTE]
> 古いスクリーンショットには、プロジェクトの以前の名前（`orbit-…`、`KUBE-ESCAPE-v0.1.0`）や、VM コンソールが韓国語を描画できずに表示された `♦` が写っています。解決方法は同じです。

## 問題を探す

| 分野 | 問題 |
|---|---|
| 🎮 [プレイ](#-プレイ) | [真っ黒な画面](#画面が真っ黒またはページが読み込まれない) · [家具がただの箱](#家具がただの箱に見える) · [重い](#ゲームが重いまたはカクつく) · [マウスで視点が回らない](#マウスで視点が回らない) · [壁に挟まった](#挟まって動けない) · [選択で行き止まり](#選択のせいで真エンディングに行けなくなった) · [友だちが参加できない](#友だちが参加できない) · [Windows が .exe をブロック](#windows-によって-pc-が保護されました) |
| 🖥️ [VM とファイル](#️-vm-とファイル) | [韓国語が ♦ になる](#vm-コンソールで文字が--になる) · [`unzip: command not found`](#unzip-command-not-found) · [コピー後にフォルダが消えた](#コピーしたらフォルダが消えた) · [フォルダが二重](#windows-で展開したらフォルダの中にフォルダができた) · [`bad interpreter: ^M`](#bad-interpreter-m) |
| ☸️ [クラスタ構築](#️-クラスタ構築) | [apt の `cdrom://` エラー](#apt-update-が-cdrom-で失敗する) · [`Unable to locate package`](#unable-to-locate-package) · [`localhost:8080 refused`](#kubectl-the-connection-to-the-server-localhost8080-was-refused) · [Pod が `ContainerCreating` のまま](#pod-が-containercreating-のまま止まるusrlibcni-に-calico-がない) · [LoadBalancer IP が応答しない](#loadbalancer-ip-への-curl-が失敗する) · [`toomanyrequests`](#imagepullbackoff-と-toomanyrequests) · [MetalLB webhook エラー](#プールの適用時に-metallb-webhook-エラー) |
| 🚀 [ゲームのデプロイ](#-ゲームのデプロイ) | [`ValueError: … 'tcp://…'`](#ロビーが-crashloopbackofftcp-に関する-valueerror) · [`ErrImageNeverPull`](#errimageneverpull) · [`EXTERNAL-IP <pending>`](#external-ip-が-pending-のまま) · [ルーム Pod が `Pending`](#ルーム-pod-が-pending-のまま) · [部屋がいつも `(local)`](#稼働状況の部屋がすべて-local-になる) |
| 📮 [それでも解決しないときは](#-それでも解決しないときは) | 報告のしかた |

---

## 🎮 プレイ

### 画面が真っ黒、またはページが読み込まれない

**原因。** ブラウザは three.js とフォントを CDN（`cdn.jsdelivr.net`、Google Fonts）から読み込みます。**ブラウザを動かしている**コンピューターがインターネットにつながっていないと、3D エンジンが起動しません。
**解決。** ブラウザのある PC のインターネット接続を確認し、`Ctrl+F5` で再読み込みしてください。会社のネットワークでは CDN がブロックされていることがあります — 別のネットワークで試してみてください。

### 家具がただの箱に見える

**原因。** CC0 の 3D アセットがダウンロードされていません（初回起動時またはイメージのビルド時のネットワークエラー）。遊べなくならないよう、ゲームは組み込みの形で代用します。
**解決。**
- Windows アプリ：`%LOCALAPPDATA%\OnceUponAnEscape\assets` を削除して、もう一度起動します。
- スタンドアロン版：`python scripts/fetch_assets.py`。
- Kubernetes：イメージをビルドし直し（`bash scripts/build-and-deploy.sh`）、`assets in image:` の行を確認します。

### ゲームが重い、またはカクつく

**解決。** *設定 → グラフィック品質 → 低*（または *中*）。*高* はアンビエントオクルージョンとリアルタイムのソフトシャドウを加えるため、それなりの GPU が必要です。ほかの重いタブを閉じてください。Chrome なら *グラフィック アクセラレーションが使用可能な場合は使用する* がオンになっているか確認してください。

### マウスで視点が回らない

**原因。** ブラウザは、ページ内をクリックしたあとでしかマウスポインターをロックしません。
**解決。** ゲーム画面を一度クリックしてください（*クリックしてプレイ*）。`Esc` やウィンドウを閉じたあとも、もう一度クリックします。

### 挟まって動けない

**v0.1.0 より前**は、エリア2からエリア1に戻るとプレイヤーが机の中に入ってしまいました。**修正済み：** 到着地点と床の扉の位置を動かし、さらにゲームがいちばん近い空いた場所へ自動で押し出すようになりました。もしまた起きたら、`Esc` → *再開* を選び、後ろに歩いてから、テーマとエリアを添えて[報告してください](#-それでも解決しないときは)。

### 選択のせいで真エンディングに行けなくなった

**v0.1.0 より前**は、カラスに対して *あとで* を選ぶと、もう一方の答えが選べなくなりました。**修正済み：**
- 結果を伴わない選択肢は、もう一度選べます。
- 悪い選択はどれも、同じプレイの中であとから取り消せます — 祭壇、西棟への扉、ヘンゼル、ガラスの棺、義姉にもう一度話しかけてください（[03 · ゲームガイド](../../03-Game-Guide/README/README.ja.md#エンディングの決まり方)）。

### 友だちが参加できない

| 確認すること | 方法 |
|---|---|
| Web 版ではないか | 協力プレイには Windows アプリ、スタンドアロン版、または Kubernetes が必要です |
| 同じネットワークか | 全員が同じ Wi-Fi / LAN にいること |
| 正しいアドレスか | `localhost` ではなく、ホストの IPv4（`ipconfig` / `ip a`） |
| ファイアウォール | 8080 番ポートを許可（Windows：*プライベート ネットワーク*） |
| 正しいコードか | ホストの部屋画面に出ている4文字。ホストが先に部屋に入っている必要があります |
| 満員ではないか | 最大4人 |

### 「Windows によって PC が保護されました」

**原因。** `.exe` にはまだコード署名がないため、SmartScreen が知らないファイルとして扱います。
**解決。** *詳細情報 → 実行*。気になる場合は先にファイルを確認してください：`Get-FileHash .\OnceUponAnEscape-v0.1.0.exe -Algorithm SHA256` の結果を、リリースページの `SHA256SUMS.txt` と比べます。

<details>
<summary>修正前 / 修正後：一人称視点（v0.1.0 開発中）</summary>

<img src="../images/ts-bright-hands-before.jpg" width="760" alt="修正前：明るすぎる手、宙に浮いた本、光るランタン">

初期のビルドでは、手が明るすぎ、本が机の上に浮き、画面の真ん中にランタンのまぶしい光がありました。v0.1.0 は手のない完全な一人称視点で、ランタンの光は頭の上にあり、すべての物がその下の面にぴったり置かれています。

</details>

---

## 🖥️ VM とファイル

### VM コンソールで文字が `♦` になる

<img src="../images/ts-console-hangul.png" width="760" alt="VMware コンソールで韓国語がひし形で表示される">

**原因。** Linux のテキストコンソールは、ハングル（やその他の CJK 文字）を描画できません。
**解決。** **Windows から SSH** で接続してください（PowerShell や Windows ターミナルで `ssh root@192.168.126.10`）。コピー＆ペーストもでき、すべての文字が表示されます。v0.1.0 からスクリプトは英語で出力します。

### `unzip: command not found`

<img src="../images/ts-unzip-missing.png" width="620" alt="unzip command not found">

**解決。** `apt-get install -y unzip` を実行してから、もう一度展開します。

### コピーしたらフォルダが消えた

**原因。** `scp` でフォルダをコピーしたあと、同じ場所で `rm -rf once-upon-an-escape` のような後片付けのコマンドを実行し、届いたばかりのものを消してしまいました（上のスクリーンショットに写っています）。
**解決。** **zip** をコピーし、VM で展開し、そのあとでワーカーにフォルダをコピーしてください。`ls` で確認していないパスに `rm -rf` を実行してはいけません。

### Windows で展開したらフォルダの中にフォルダができた

**原因。** Windows の *すべて展開…* は zip の名前でフォルダを作ります。zip にはすでに `once-upon-an-escape/` が入っているので、`…/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s/once-upon-an-escape/` になります。
**解決。** **内側の** `once-upon-an-escape` フォルダをコピーしてください。もっと良い方法は、zip そのものを VM にコピーしてそこで展開することです。

### `bad interpreter: ^M`

**原因。** スクリプトを Windows のエディターで開いて保存したため、改行コードが `CRLF` になりました。
**解決。** `sed -i 's/\r$//' cluster/*/*.sh scripts/*.sh`。スクリプトを `bash script.sh` の形で実行すれば、実行権限が外れていても問題ありません。リポジトリの `.gitattributes` は `*.sh` を `LF` に保ちます。

---

## ☸️ クラスタ構築

### `apt update` が `cdrom://` で失敗する

<img src="../images/ts-apt-cdrom.png" width="760" alt="The repository cdrom does not have a Release file">

**原因。** Debian の ISO からインストールした VM は、`/etc/apt/sources.list` に `deb cdrom:…` が残っています。
**解決。** 今は `prep-node.sh` がこれを処理します。手作業なら：`sed -i 's/^deb cdrom:/# deb cdrom:/' /etc/apt/sources.list`。

### `Unable to locate package`

<img src="../images/ts-apt-unable-locate.png" width="620" alt="Unable to locate package conntrack, socat, ipset, iptables">

**原因。** DVD の行をコメントアウトしたら、ソースに**インターネットのミラーが1つもない**状態でした（オフラインインストール）。
**解決。** 今は、ミラーがないときに `prep-node.sh` が `deb.debian.org` と `security.debian.org` を含む `/etc/apt/sources.list.d/debian.sources` を追加します。手作業なら、そのファイルを作って `apt-get update` を実行します。

### `kubectl`: *The connection to the server localhost:8080 was refused*

<img src="../images/ts-kubectl-on-worker.png" width="760" alt="ワーカーで kubectl が localhost:8080 に接続しようとしている">

**原因。** `kubectl` を**ワーカー**（`kube-w2`）で実行しました。`~/.kube/config` があるのは `kube-cp` だけで、これがないと kubectl は `localhost:8080` に接続しようとします。
**解決。** `kubectl` は `kube-cp` で実行してください。（`kube-cp` 自体で同じエラーが出るなら、`cp /etc/kubernetes/admin.conf ~/.kube/config` を飛ばしています。）

### Pod が `ContainerCreating` のまま止まる（/usr/lib/cni に calico がない）

<img src="../images/ts-containercreating.png" width="620" alt="coredns と calico-kube-controllers が ContainerCreating のまま止まっている">

`kubectl -n kube-system describe pod -l k8s-app=kube-dns` で理由がわかります。

<img src="../images/ts-calico-cni-path.png" width="760" alt="failed to find plugin calico in path /usr/lib/cni">

**原因。** Debian の containerd は CNI プラグインを `/usr/lib/cni` で探しますが、Calico は `/opt/cni/bin` にインストールします。
**解決。** **すべての**ノードで `/etc/containerd/config.toml` に `bin_dir = "/opt/cni/bin"` を設定し、containerd を再起動して、止まっている Pod を作り直します。

```bash
sed -i -E 's#^([[:space:]]*bin_dir = )"/usr/lib/cni"#\1"/opt/cni/bin"#' /etc/containerd/config.toml
systemctl restart containerd
kubectl -n kube-system delete pod -l k8s-app=kube-dns
kubectl -n kube-system delete pod -l k8s-app=calico-kube-controllers
```

<img src="../images/ts-cni-bin-dir-fixed.png" width="760" alt="bin_dir を修正、/opt/cni/bin にプラグインがあり、ノードは Ready">

v0.1.0 からは `setup-containerd.sh`（Part 2）がこの修正を自動で行います。

### LoadBalancer IP への `curl` が失敗する

<img src="../images/ts-lb-curl-failed.png" width="760" alt="テスト用 Pod が ContainerCreating、curl が失敗">

**原因。** Service は `192.168.126.100` を受け取りましたが、その Pod がまだ `ContainerCreating`（上の CNI の問題）だったため、誰も応答しませんでした。
**解決。** まず Pod を直してください（`kubectl get pods -o wide` が `Running` になっている必要があります）。Pod が動いていても失敗する場合：その IP は VMnet8 のサブネット内ですか？ MetalLB の speaker は `Running` ですか？ ほかの機器がその IP を使っていませんか？

### `ImagePullBackOff` と `toomanyrequests`

**原因。** Docker Hub は、IP ごとに匿名でのイメージ取得回数を制限しています。VMware NAT の内側にあるものはすべて、あなたの PC のグローバル IP を共有しています。
**解決。** 数分待ってから、失敗している Pod を削除して再試行させます：`kubectl -n kube-system delete pod -l k8s-app=calico-node`。

### プールの適用時に MetalLB webhook エラー

**原因。** MetalLB の webhook の準備ができる前に `metallb-pool.yaml` を適用しました。
**解決。** `kubectl wait -n metallb-system --for=condition=Ready pod --all --timeout=180s` を実行してから、もう一度適用します。

---

## 🚀 ゲームのデプロイ

### ロビーが `CrashLoopBackOff`（`tcp://` に関する `ValueError`）

<img src="../images/ts-service-links-error.png" width="760" alt="ValueError: invalid literal for int() with base 10: tcp://10.106.133.141:80">

**原因。** Kubernetes は、Namespace 内のすべての Service について環境変数を注入します。`orbit`（現在は `escape`）という名前の Service が `ORBIT_PORT=tcp://10.106.133.141:80` を生み、サーバーがそれをポート番号として読んでしまいました。
**解決。** Pod の spec に `enableServiceLinks: false`。`k8s/escape.yaml` とすべてのルーム Pod にはすでに入っています。古いデプロイの場合：

```bash
kubectl -n escape-system patch deployment escape-lobby --type=json \
  -p='[{"op":"add","path":"/spec/template/spec/enableServiceLinks","value":false}]'
```

<img src="../images/ts-service-links-fixed.png" width="760" alt="パッチ後に rollout が成功">

### `ErrImageNeverPull`

**原因。** `imagePullPolicy: Never` なのに、そのノードの containerd にイメージがありません。
**解決。** そのノードで `ctr -n k8s.io images ls | grep escape` を確認します。`bash scripts/build-and-deploy.sh` をもう一度実行してください（ステップ2で kube-cp に、ステップ3でワーカーにインポートします）。

### `EXTERNAL-IP` が `<pending>` のまま

**原因。** `metallb.universe.tf/loadBalancerIPs` に合う空きアドレスが MetalLB にありません — テストアプリがまだ `.100` を使っているか、プールがあなたのサブネット内にないことがよくあります。
**解決。** `kubectl delete -f cluster/06-test/escape-beacon.yaml` を実行し、`kubectl get ipaddresspool -n metallb-system` を確認して、`k8s/escape.yaml` の IP をプールに合わせます。

### ルーム Pod が `Pending` のまま

```bash
kubectl -n escape-rooms describe pod <room-pod> | tail -5
```

| メッセージ | 解決 |
|---|---|
| `didn't match Pod's node affinity/selector` | `escape.io/image=ready` が付いたノードがありません — デプロイスクリプトをもう一度実行するか、`kubectl label node kube-cp escape.io/image=ready` |
| `Insufficient cpu` / `memory` | ノードがいっぱいです — `ESCAPE_MAX_ROOMS` を下げるか、ワーカーを追加します |

90秒たつと、ロビーはその Pod をあきらめてメモリ内で部屋を動かすので、プレイヤーはそのまま遊べます。

### 稼働状況の部屋がすべて `(local)` になる

**原因。** ロビーが Pod を作れなかったため、メモリ内の部屋で代用しました。よくある理由：`ESCAPE_SESSION_PODS=0`、上限 `ESCAPE_MAX_ROOMS` に達した、RBAC が足りない、イメージ内の kubectl が API に届かない。
**解決。** ロビーのログで `pod_error` を探し、次のように確認します。

```bash
kubectl auth can-i create pods -n escape-rooms --as=system:serviceaccount:escape-system:escape-game
kubectl -n escape-system get deploy escape-lobby -o jsonpath='{.spec.template.spec.containers[0].env}'
```

---

## 📮 それでも解決しないときは

1. [既存の Issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues?q=is%3Aissue) を検索してください。
2. [Issue ガイド](../../../.github/issue-guide/ISSUE_GUIDE.ja.md)を読んでください（6言語のどれでもかまいません）。
3. エディション、やったこと、期待した結果、スクリーンショットやログを添えて [Issue を開いてください](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)。

添付すると役立つ出力（共有したくないパスワードやプライベート IP は消してください）：

```bash
kubectl get nodes -o wide
kubectl -n escape-system get pods,svc -o wide
kubectl -n escape-system logs deploy/escape-lobby --tail=100
kubectl -n escape-rooms get pods -o wide
```

---

次へ：[09 · リファレンス →](../../09-Reference/README/README.ja.md)
