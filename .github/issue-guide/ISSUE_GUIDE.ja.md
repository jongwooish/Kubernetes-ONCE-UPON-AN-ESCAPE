# 📌 Issue ガイド

[English](ISSUE_GUIDE.md) | [한국어](ISSUE_GUIDE.ko.md) | **日本語** | [简体中文](ISSUE_GUIDE.zh-CN.md) | [Español](ISSUE_GUIDE.es.md) | [Français](ISSUE_GUIDE.fr.md)

こんにちは、遊んでくださってありがとうございます！👋
ONCE UPON AN ESCAPE は、プレイヤーやクラスタを作る皆さんが「何がおかしかったか」「何がほしいか」を教えてくれることで良くなります。1行だけの報告でも大歓迎です。このページでは、早く解決される Issue の書き方を説明します。**6言語のどれで書いても大丈夫です。**

### ここに投稿できるもの

- 🐞 **ゲームが壊れた**：黒い画面、フリーズ、キャラクターが挟まる、反応しないボタン
- 🧩 **パズルや物語がおかしい**：錠と合わない手がかり、行き止まり、誤字、分かりにくいヒント、翻訳の誤り
- ☸️ **インストール、Kubernetes、Docker の問題**：クラスタスクリプト、デプロイスクリプト、ルーム Pod、Windows アプリ、スタンドアロン版
- 💡 **アイデアと翻訳**：新しいテーマ、機能、より良い言い回し、ストーリー本文の翻訳
- ❓ **質問**：バグかどうか分からなくても、気軽に聞いてください。

### 投稿する前に（2分）

1. **エディションとバージョンを確認**：ダウンロードしたファイル名（`…-v0.1.0…`）、または `curl -s http://<サーバー>/api/health` → `"version": "0.1.0"`。新しい [リリース](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases) があれば、まずそちらを試してください。
2. **[トラブルシューティング](../../docs/08-Troubleshooting/README/README.ja.md) を見る**：インストールやクラスタの問題の多くがスクリーンショット付きで載っています。
3. **[既存の Issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues?q=is%3Aissue) を検索**：すでに報告されていれば、新しい Issue ではなく 👍 や詳細のコメントをお願いします。

### フォームを選ぶ

**[New issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)** を押して選んでください。

| こんなとき | 選ぶフォーム |
|---|---|
| ゲームが止まった、表示が壊れた、操作が効かない | **🐞 Game bug** |
| パズル、手がかり、ヒント、台詞、エンディング、翻訳がおかしい | **🧩 Puzzle or story problem** |
| インストール、クラスタ、デプロイ、ルーム Pod、Docker、`.exe` の問題 | **☸️ Install / Kubernetes / Docker problem** |
| アイデアがある、翻訳を手伝いたい | **💡 Idea or translation** |

迷ったら一番近いものを選んでください。必要ならこちらで移動します。

### 良い報告に含めるもの

- **エディション**：Web、Windows アプリ、スタンドアロン（Python / Docker）、Kubernetes
- **起きた場所**：テーマとエリア（例：*The Queen in the Mirror → Hall of mirrors*）、またはスクリプトと手順（`build-and-deploy.sh [3/6]`）
- **したこと、期待した結果、実際に起きたこと**
- ゲームは**スクリーンショット**、コマンドは**テキストの出力**（スクリーンショットの追加は歓迎）
- ゲームのバグならブラウザと OS、クラスタの問題ならノードの OS と Kubernetes のバージョン

パズルの報告にはネタバレが含まれることがあります。ほかの人が見ないよう折りたたんでください：

```markdown
<details><summary>ネタバレ</summary>

1234 を入れてみました。理由は …

</details>
```

Kubernetes の報告に役立つコマンド（`kube-cp` で実行）：

```bash
kubectl get nodes -o wide
kubectl -n escape-system get pods,svc -o wide
kubectl -n escape-system logs deploy/escape-lobby --tail=100
kubectl -n escape-rooms get pods -o wide
kubectl -n escape-rooms describe pod <ルーム-pod> | tail -20
```

ゲームのバグは、ブラウザの `F12 → Console` に本当のエラーが出ていることがよくあります。

### 🔒 秘密を守ってください

ログやスクリーンショットには公開したくない情報が含まれることがあります。投稿前に消すか隠してください：

- パスワード（例：VM の root パスワード）、SSH キー、トークン
- グローバル IP アドレス、本名、会社名
- ユーザー名が含まれるフォルダのパス（`~` や `%USERPROFILE%` に置き換え）

`192.168.x.x` のようなプライベートな実験用アドレスは問題ありません。
**セキュリティの問題**を見つけたら、公開せずに [SECURITY.md](../SECURITY.md) に従ってください。

### その後の流れ

- すべての Issue を読み、ラベル（`bug`、`puzzle`、`install`、`enhancement`、`translation` など）を付けます。
- 個人のオープンソースプロジェクトなので、返信に数日かかることがあります。ご了承ください。
- 追加で質問することがあります。答えていただくのが一番早い解決につながることが多いです。
- 修正は [変更履歴](../../CHANGELOG/CHANGELOG.ja.md) に記録し、[Releases](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases) でお知らせします。**Watch → Custom → Releases** で通知を受け取れます。
