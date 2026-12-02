# 変更履歴

[English](CHANGELOG.md) | [한국어](CHANGELOG.ko.md) | **日本語** | [简体中文](CHANGELOG.zh-CN.md) | [Español](CHANGELOG.es.md) | [Français](CHANGELOG.fr.md)

主な変更はすべてここに記録します。形式は [Keep a Changelog](https://keepachangelog.com/ja/1.1.0/)、バージョンは [セマンティック バージョニング](https://semver.org/lang/ja/) に従います。1つのバージョンは2つのリリースとして公開されます：**🎮 Play**（タグ `play-vX.Y.Z`）と **☸️ Kubernetes**（タグ `k8s-vX.Y.Z`）。

## [Unreleased]

### 予定

- テーマのストーリー本文を日本語・简体中文・Español・Français に（メニューは翻訳済み）。
- コード署名付きの Windows アプリ。
- セッションを外部ストアに置き、ロビーを複数レプリカで動かす。
- テーマの追加。

## [0.1.0] - 2026-12-03 — Play v0.1.0 · Kubernetes v0.1.0

最初の公開リリース。リンク：[🎮 Play v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0) · [☸️ Kubernetes v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/k8s-v0.1.0) · [Web 版](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/)

### 追加 — ゲーム

- **童話テーマ5つ、各4エリア**：*The Girl in the High Tower*（高い塔の少女）、*The Castle of the Rose and the Beast*（薔薇と野獣の城）、*The Witch of the Candy House*（お菓子の家の魔女・ホラー）、*The Queen in the Mirror*（鏡の中の王妃）、*The Midnight Ball*（真夜中の舞踏会・ボス戦のあるフィナーレ）。
- **ストーリー**：オープニングのカットシーン、エリア間の場面転換、日記と手紙21通、話しかけられる登場人物、結果のある選択、**テーマごとに3つのエンディング**（真 / ノーマル / バッド）。
- 台詞の上に**話し手の肖像**（左が自分、右が相手）、台詞ログ、要約付きスキップ、オートモード。
- **脱出ゲームの仕掛け**：数字・文字・方向の錠、多段式パズルボックス、鏡文字、光線を反射させる回転鏡3枚、UV 文字、アイテムの組み合わせ（`Tab`）、鍵と道具、記号を使うボス戦。
- 手がかりに書かれたヒントコードで使う**ヒント電話**（コードごとに2段階、1ゲーム3回）、**ロック補助**オプション、手がかり ↔ 錠の記号。
- **3D オブジェクトビューア**：小物を回して裏側の手がかりを探す。
- **フォトリアルな見た目**：Poly Haven の CC0 フォトスキャンモデル、PBR テクスチャ、HDRI 照明、リアルタイムの影、アンビエントオクルージョン、輪郭ハイライト、ブルーム、SMAA、ほこりの粒子、WebAudio で作った環境音と効果音。
- **アニメーション**：錠、扉、引き出し、箱、インベントリへ飛んでくるアイテム、フォーカスズーム、イベント時の照明の明滅と画面の揺れ。
- **進行**：ニックネームのプロフィール、コイン、S–F の評価、ベスト記録、ランキング、称号と装飾がもらえる**実績23個**。
- **キャラクターのカスタマイズ**：肌、髪型と髪色、瞳の色、衣装、手袋、ランタンの色、称号 — 回転する 3D プレビュー付き。
- **ショップ**：ヒント券、砂時計、虫眼鏡、UV ライト、テーママップ、テーマパス、装飾。
- 最初のゲームの**チュートリアル**（7ステップ）と `F1` の**ヘルプ**。
- 4文字の参加コードで最大4人の**協力プレイ**。インベントリ・タイマー・錠を共有し、部屋の中で仲間が見えます。
- **UI 6言語**：English、한국어、日本語、简体中文、Español、Français。

### 追加 — Kubernetes と Docker

- **予約ごとにルーム Pod を1つ**：ロビーが Kubernetes API で `escape-rooms` に専用 Pod を作り、readiness プローブを待ち、ゲーム操作を転送し、最後のプレイヤーが退出すると削除します。
- ラベル `escape.io/image=ready` のノードに配置、Pod アンチアフィニティで分散、トレレーションでコントロールプレーンも許可。
- 最小権限の RBAC：ロビーの ServiceAccount は `escape-rooms` の Pod だけを管理できます。
- Pod をオフにした場合（`ESCAPE_SESSION_PODS=0`）、上限 `ESCAPE_MAX_ROOMS` に達した場合、Pod が失敗した場合は、自動的にメモリ内のルームで代替。
- 後片付けの安全網3つ：ゲームタイマー、リーパースレッド、`activeDeadlineSeconds`。
- ConfigMap `escape-custom-themes` のカスタムテーマをルーム Pod へそのまま渡す。サンプルテーマ `examples/custom-theme/lantern.json`。
- ロビーのルームボード：稼働中のルーム、ノード、Pod IP。
- `cluster/01–06`：VMware Workstation 上に3ノードの kubeadm クラスタを作るスクリプト（Debian 13、containerd、Kubernetes 1.34、Calico v3.31.5、MetalLB v0.14.8）とテストアプリ。
- `scripts/build-and-deploy.sh`：Podman でビルド、containerd へインポート、ワーカーへコピー（`DISTRIBUTE=0` で省略）、ノードのラベル付け、デプロイ、待機。

### 追加 — エディションと公開

- GitHub Pages の **Web 版**：ルールはブラウザで実行（`offline.js`）、進行は `localStorage` に保存。
- **Windows アプリ**：初回起動時にアセットをダウンロードしてブラウザを開く `.exe` 1つ（PyInstaller）。
- **スタンドアロン版**：`start.bat` / `start.sh` / `docker compose`。
- 6言語のドキュメント：はじめに、遊び方、ゲームガイド、概念、構成、設定、セッション、スクリーンショット付きトラブルシューティング、リファレンス。
- 6言語の Issue フォームと Issue ガイド、セキュリティポリシー、コントリビューションガイド。
- GitHub Actions：Pages へのデプロイ、チェックサム付きの2エディションのリリース、プライバシーチェック。

### 変更

- プロトタイプ *ORBIT: Escape the Loop*（テーマごとに部屋1つ）から始まり、童話テーマと各4エリアを持つ *ONCE UPON AN ESCAPE* として再設計。名前を `orbit-*` から `escape-*` に変更。
- 完全な一人称視点：手を削除し、ランタンの光を頭上へ。
- 英単語に頼っていたパズルを数字や記号に置き換え、どの言語でも解けるように。
- クラスタスクリプトの出力を英語に（VM コンソールでは韓国語を表示できないため）。

### 修正

- 悪い選択で真エンディングに行けなくなる問題 — 効果のない選択は記録しない、取り消せない選択に 🔒 を表示、すべてのテーマに悪い選択を取り消す会話を追加。
- エリア2からエリア1に戻ると机の中に閉じ込められる問題 — 到着地点と床の扉を移動し、移動中に重なりから抜け出すように（`nearestFree`）。
- 家具の上に浮いて見える物、重なった重複モデル。
- 明るすぎる手とランタンのまぶしさ。
- 閉じた錠ウィンドウのキーボードハンドラが反応し続ける問題、`Esc` ハンドラが積み重なる問題。
- 協力プレイで1人が抜けると全員のゲームが終わる問題 — 抜けたプレイヤーだけを途中放棄として記録。
- エラーの後にリーパースレッドが止まる可能性があった問題。
- 一部のステータスコードでリクエストログがクラッシュする問題。
- ASCII 以外のニックネームで Pod ラベルが拒否される問題 — プレイヤーラベルをハッシュに。
- イメージビルドの `COPY web/` がアセットの一覧を上書きする問題。
- Kubernetes のサービスリンク変数による `ValueError` — `enableServiceLinks: false`。
- Debian で Pod が `ContainerCreating` のまま止まる問題 — containerd の CNI `bin_dir` を `/opt/cni/bin` に。
- ISO からインストールした VM で `apt update` が失敗する問題 — `cdrom` ソースを無効化しミラーを追加。
- パズルボックスの `glow` 関数がローカル変数で隠れていた問題、共有の金色マテリアルの色が変わる問題。

### 既知の問題

- 日本語・简体中文・Español・Français ではテーマのストーリー本文が英語で表示されます。
- `.exe` はコード署名されていないため、SmartScreen が一度確認を求めます。
- ロビーが再起動すると進行中のゲームは失われます（セッションはメモリ上）。
- Web 版には協力プレイがありません。

[Unreleased]: https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/compare/play-v0.1.0...HEAD
[0.1.0]: https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0
