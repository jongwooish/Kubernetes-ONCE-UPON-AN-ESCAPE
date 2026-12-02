# 06-6 · 設定リファレンス

[English](../README.md) | [한국어](README.ko.md) | **日本語** | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← 06-5 · カスタムテーマ](../../05-Custom-Themes/README/README.ja.md) · 次へ：[07 · セッション →](../../../07-Sessions/README/README.ja.md)

すべての設定項目を1か所にまとめました。

## サーバーの環境変数

`k8s/escape.yaml`（ロビーの `env:`）、`docker-compose.yml`、または `python3 -m server.main` の前にシェルで設定します。

| 変数 | 既定値 | 使う側 | 意味 |
|---|---|---|---|
| `ESCAPE_MODE` | `lobby` | すべて | `lobby` = Web + ショップ + 予約。`room` = 1回のゲームだけ（ルーム Pod にはロビーが設定する） |
| `ESCAPE_LISTEN_PORT` | `8080` | すべて | HTTP ポート |
| `ESCAPE_SAVE_DIR` | `<repo>/.save`（イメージでは `/save`） | ロビー | `players/*.json` を書き込む場所 |
| `ESCAPE_SESSION_PODS` | `1` | ロビー | `1` = 予約ごとにルーム Pod。`0` = ルームはロビーの中で動く |
| `ESCAPE_MAX_ROOMS` | `12` | ロビー | 同時に動かすルーム Pod の数。これを超えると、ルームはロビーの中で動く |
| `ESCAPE_MAX_PARTY` | `4` | ロビー | 協力プレイの1部屋あたりのプレイヤー数 |
| `ESCAPE_IMAGE` | `localhost/escape:0.1.0` | ロビー | ルーム Pod に使うイメージ |
| `ESCAPE_ROOM_NS` | `escape-rooms` | ロビー | ルーム Pod の namespace |
| `ESCAPE_NODE_LABEL` | `escape.io/image` | ロビー | ルーム Pod はノードに `<label>=ready` が必要 |
| `ESCAPE_KUBECTL` | `kubectl` | ロビー | kubectl バイナリのパス |
| `ESCAPE_EXTRA_THEMES` | `/extra-themes` | ロビー | カスタムテーマ `<id>.json` を入れるフォルダー |
| `ESCAPE_ASSET_DIR` | （未設定） | ロビー | `web/assets` の代わりにこのフォルダーから `/assets/` を配信する（Windows アプリ） |
| `ESCAPE_THEME` | — | ルーム | テーマ id（ロビーが設定する） |
| `ESCAPE_THEME_INLINE` | — | ルーム | カスタムテーマの JSON 全体（ロビーが設定する） |
| `ESCAPE_PERKS` | — | ルーム | カンマ区切りのショップの永続装備：`uv,magnifier,map`（ロビーが設定する） |
| `ESCAPE_LANG` | `en` | ルーム | メッセージの言語（ブラウザーも `?lang=` を送る） |

## スクリプトとビルドのオプション

| 変数 / 引数 | 既定値 | 場所 | 意味 |
|---|---|---|---|
| `DISTRIBUTE` | `1` | `scripts/build-and-deploy.sh` | `0` = イメージをワーカーにコピーしない（ルームは kube-cp のみ） |
| `K8S_MINOR` | `1.34` | `cluster/03-kubernetes/install-kubernetes.sh` | インストールする Kubernetes のマイナーバージョン |
| `CALICO_VERSION` | `v3.31.5` | `cluster/04-calico/prepare-calico.sh` | Calico マニフェストのバージョン |
| `KUBECTL_VERSION`（build arg） | `v1.34.13` | `Dockerfile` | イメージの中の kubectl |
| `TARGETARCH`（build arg） | `amd64` | `Dockerfile` | ARM ノードなら `arm64` |
| `ASSET_RES` | マニフェストの `res`（`2k`） | `scripts/fetch_assets.py` | 壁 / 床のテクスチャと HDRI の解像度 |
| `ASSET_MODEL_RES` | マニフェストの `model_res`（`1k`） | `scripts/fetch_assets.py` | 家具モデルのテクスチャの解像度 |
| `ESCAPE_ASSET_DIR` | `web/assets` | `scripts/fetch_assets.py` | ダウンロードしたアセットの出力フォルダー |
| `PORT` | `8080` | `standalone/start.sh` | スタンドアロンサーバーのポート |

例 — ARM ノード向けにビルド：`podman build --build-arg TARGETARCH=arm64 -t localhost/escape:0.1.0 .`

## Kubernetes の名前

| 種類 | 名前 | 補足 |
|---|---|---|
| Namespace | `escape-system` | ロビー |
| Namespace | `escape-rooms` | ルーム Pod |
| ServiceAccount | `escape-game` | `escape-system` 内 |
| Role / RoleBinding | `escape-room-manager` | `escape-rooms` 内。pods のみ |
| Deployment | `escape-lobby` | `replicas: 1`、`strategy: Recreate` |
| Service | `escape` | `LoadBalancer`、`80 → 8080` |
| ConfigMap（任意） | `escape-custom-themes` | `/extra-themes` にマウント |
| hostPath | kube-cp の `/var/lib/escape` | `/save` にマウント |
| Pod のラベル | `app=escape-lobby` · `app=escape-room`、`theme=<id>`、`player=<sha1 hash>` | ラベルには ASCII しか使えないので、player ラベルはハッシュ化している |
| ノードのラベル | `escape.io/image=ready` | `build-and-deploy.sh` が設定する |
| ルーム Pod の名前 | `room-<theme>-<6 hex>` | 例：`room-tower-3fa9c1` |

## ルーム Pod の spec（自動生成）

| フィールド | 値 |
|---|---|
| `restartPolicy` | `Never` |
| `activeDeadlineSeconds` | テーマの分数 × 60 + 1800 |
| `imagePullPolicy` | `Never` |
| `enableServiceLinks` | `false` |
| `readinessProbe` | `GET /room/health :8080`、1秒ごと |
| resources | requests `cpu 20m`、`memory 32Mi`。limit `memory 128Mi` |
| affinity | required `escape.io/image In [ready]`。ホストごとの preferred anti-affinity（weight 50） |
| toleration | `node-role.kubernetes.io/control-plane:NoSchedule` |

## ロビー Pod の spec

| フィールド | 値 |
|---|---|
| `nodeSelector` | `kubernetes.io/hostname: kube-cp` |
| probes | readiness は `GET /api/health` を3秒ごと。liveness は10秒後から20秒ごと |
| resources | requests `cpu 100m`、`memory 96Mi`。limit `memory 384Mi` |

## ネットワークとアドレス（作者の環境）

| 項目 | 値 |
|---|---|
| VM のサブネット（VMnet8） | `192.168.126.0/24`、ゲートウェイ / DNS `192.168.126.2` |
| ノード | `kube-cp .10`、`kube-w1 .11`、`kube-w2 .12` |
| API サーバー | `kube-cp:6443` |
| Pod CIDR | `10.244.0.0/16` |
| Service CIDR | `10.96.0.0/12` |
| MetalLB のプール | `192.168.126.100–120` |
| ゲームの URL | `http://192.168.126.100/` |

## ファイルとフォルダー

| パス | エディション | 中身 |
|---|---|---|
| `/var/lib/escape/players/*.json` | Kubernetes（kube-cp） | プレイヤーのプロフィール |
| `.save/players/*.json` | スタンドアロン（Python） | プレイヤーのプロフィール |
| `./save/players/*.json` | スタンドアロン（Docker） | プレイヤーのプロフィール |
| `%LOCALAPPDATA%\OnceUponAnEscape\save` | Windows アプリ | プレイヤーのプロフィール |
| `%LOCALAPPDATA%\OnceUponAnEscape\assets` | Windows アプリ | ダウンロードした 3D アセット |
| `web/assets/ph/`、`web/assets/index.json` | サーバーを使うすべてのエディション | ダウンロードした 3D アセットとその索引 |

## ブラウザーのストレージ

| キー | 中身 |
|---|---|
| `escape.pid` | このブラウザーのプレイヤー id（ログイン後） |
| `escape.settings` | 設定：言語、テキスト速度、既読シーンを自動スキップ、マウス感度、効果音、グラフィック品質（既定 `high`）、錠アシスト、既読のシーンとヒント表示 |
| `escape.offline.players` | Web 版のみ：すべてのプロフィール |

## HTTP エンドポイント

リクエストとレスポンスの例を含む完全な一覧は [09 · リファレンス › HTTP API](../../../09-Reference/README/README.ja.md#http-api) にあります。

---

次へ：[07 · セッション →](../../../07-Sessions/README/README.ja.md)
