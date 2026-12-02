# 06-4 · Docker とスタンドアロン

[English](../README.md) | [한국어](README.ko.md) | **日本語** | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← 06-3 · ルームとスケーリング](../../03-Rooms-and-Scaling/README/README.ja.md) · 次へ：[06-5 · カスタムテーマ →](../../05-Custom-Themes/README/README.ja.md)

Kubernetes なしで、**1台のマシン** でゲームサーバーを動かします。ちょっとしたデモや開発、LAN パーティーに便利です。

| 方法 | イメージ / ファイル | ルーム |
|---|---|---|
| [Docker Compose（スタンドアロンの zip）](#docker-compose) | `standalone/Dockerfile` — kubectl なし | コンテナのメモリ内 |
| [Kubernetes のイメージを Docker で](#kubernetes-のイメージを-docker-で) | ルートの `Dockerfile` — kubectl 入り | メモリ内（`ESCAPE_SESSION_PODS=0`） |
| [素の Python](#素の-python) | なし | メモリ内 |

3つとも、`ESCAPE_SESSION_PODS=0` によって、ロビーは Kubernetes にルーム Pod を求めません（[04 · 概念](../../../04-Concepts/README/README.ja.md#1-全体像脱出カフェ)）。

## Docker Compose

[スタンドアロンの zip](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) から：

```bash
cd once-upon-an-escape-standalone
docker compose up -d --build
docker compose logs -f              # [lobby] ONCE UPON AN ESCAPE 0.1.0 on :8080
# http://localhost:8080/ を開く
```

[`docker-compose.yml`](../../../../standalone/docker-compose.yml)：

```yaml
services:
  escape:
    build: .
    image: once-upon-an-escape:0.1.0
    ports:
      - "8080:8080"                 # ホスト:コンテナ — 別のポートにするなら左の数字を変える
    environment:
      ESCAPE_SESSION_PODS: "0"      # すべてのルームがこの1つのコンテナの中で動く
    volumes:
      - ./save:/save                # プレイヤーのプロフィールはコンテナを作り直しても残る
    restart: unless-stopped
```

| やりたいこと | コマンド |
|---|---|
| 停止 | `docker compose down` |
| 変更後に再ビルド | `docker compose up -d --build` |
| イメージも削除 | `docker compose down --rmi local` |
| ポート 9000 を使う | `"8080:8080"` を `"9000:8080"` に変える |
| セーブをバックアップ | `./save/` をコピー |

## Podman

```bash
podman build -t once-upon-an-escape:0.1.0 .
podman run -d --name escape -p 8080:8080 -e ESCAPE_SESSION_PODS=0 -v ./save:/save:Z once-upon-an-escape:0.1.0
podman logs -f escape
```

`:Z` は SELinux 用にフォルダーのラベルを付け直します（Fedora、RHEL、Rocky）。Debian/Ubuntu では何も害はありません。

## Kubernetes のイメージを Docker で

Kubernetes の zip をすでに持っている？ 同じイメージがクラスタなしでも動きます。

```bash
cd once-upon-an-escape
docker build -t localhost/escape:0.1.0 .
docker run -d -p 8080:8080 -e ESCAPE_SESSION_PODS=0 -v "$PWD/save:/save" localhost/escape:0.1.0
```

これはクラスタが動かすのとまったく同じイメージなので、`build-and-deploy.sh` の前に変更をテストするのにちょうどよい方法です。

## 素の Python

コンテナをまったく使いません — Python 3.10+ と標準ライブラリだけです。

```bash
python3 scripts/fetch_assets.py                 # 一度だけ：3D アセットを web/assets/ にダウンロード
ESCAPE_SESSION_PODS=0 python3 -m server.main    # http://localhost:8080/
```

または `standalone/start.sh` / `start.bat` を使えば、両方を行ってブラウザーも開いてくれます。

## いっしょに遊ぶ

同じネットワークにいる友達は `http://<このマシンの IP>:8080/` を開き、あなたのルームに表示されているコードで参加します。ファイアウォールでポート 8080 を許可してください。

```bash
sudo ufw allow 8080/tcp                                   # ufw を使う Ubuntu
sudo firewall-cmd --add-port=8080/tcp --permanent && sudo firewall-cmd --reload   # Fedora / RHEL / Rocky
```

Windows：*Windows Defender Firewall → Allow an app* → **プライベート** ネットワークで Python（または Docker Desktop）を許可します。

## リバースプロキシの後ろで

サーバーは1つのポートで素の HTTP を話し、相対パスを使うので、どんなリバースプロキシでも動きます。nginx の例：

```nginx
server {
    listen 80;
    server_name escape.example.lan;
    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host $host;
    }
}
```

ログインのパスワードはありません — ニックネームはアカウントではありません。独自のアクセス制御なしで、ゲームをインターネットに公開しないでください。

---

次へ：[06-5 · カスタムテーマ →](../../05-Custom-Themes/README/README.ja.md)
