# 06-4 · Docker 与独立版

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | **简体中文** | [Español](README.es.md) | [Français](README.fr.md)

[← 06-3 · 房间与扩展](../../03-Rooms-and-Scaling/README/README.zh-CN.md) · 下一篇：[06-5 · 自定义主题 →](../../05-Custom-Themes/README/README.zh-CN.md)

不用 Kubernetes，在**一台机器**上运行游戏服务器。适合快速演示、开发，或者局域网聚会。

| 方式 | 镜像 / 文件 | 房间 |
|---|---|---|
| [Docker Compose（独立版 zip）](#docker-compose) | `standalone/Dockerfile` —— 不含 kubectl | 在容器的内存中 |
| [用 Docker 运行 Kubernetes 镜像](#用-docker-运行-kubernetes-镜像) | 根目录的 `Dockerfile` —— 包含 kubectl | 在内存中（`ESCAPE_SESSION_PODS=0`） |
| [纯 Python](#纯-python) | 无 | 在内存中 |

三种方式中，`ESCAPE_SESSION_PODS=0` 都会告诉大厅不要向 Kubernetes 申请房间 Pod（[04 · 概念](../../../04-Concepts/README/README.zh-CN.md#1-大局一家密室逃脱咖啡馆)）。

## Docker Compose

使用[独立版 zip](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip)：

```bash
cd once-upon-an-escape-standalone
docker compose up -d --build
docker compose logs -f              # [lobby] ONCE UPON AN ESCAPE 0.1.0 on :8080
# 打开 http://localhost:8080/
```

[`docker-compose.yml`](../../../../standalone/docker-compose.yml)：

```yaml
services:
  escape:
    build: .
    image: once-upon-an-escape:0.1.0
    ports:
      - "8080:8080"                 # 主机:容器 —— 想换端口就改左边的数字
    environment:
      ESCAPE_SESSION_PODS: "0"      # 所有房间都在这一个容器里运行
    volumes:
      - ./save:/save                # 重建容器后玩家档案依然保留
    restart: unless-stopped
```

| 任务 | 命令 |
|---|---|
| 停止 | `docker compose down` |
| 修改后重新构建 | `docker compose up -d --build` |
| 连镜像一起删除 | `docker compose down --rmi local` |
| 使用 9000 端口 | 把 `"8080:8080"` 改为 `"9000:8080"` |
| 备份存档 | 复制 `./save/` |

## Podman

```bash
podman build -t once-upon-an-escape:0.1.0 .
podman run -d --name escape -p 8080:8080 -e ESCAPE_SESSION_PODS=0 -v ./save:/save:Z once-upon-an-escape:0.1.0
podman logs -f escape
```

`:Z` 会为 SELinux 重新标记该文件夹（Fedora、RHEL、Rocky）。在 Debian/Ubuntu 上也无害。

## 用 Docker 运行 Kubernetes 镜像

已经有 Kubernetes zip 了？同一个镜像不需要集群也能运行：

```bash
cd once-upon-an-escape
docker build -t localhost/escape:0.1.0 .
docker run -d -p 8080:8080 -e ESCAPE_SESSION_PODS=0 -v "$PWD/save:/save" localhost/escape:0.1.0
```

这正是集群运行的那个镜像，所以在执行 `build-and-deploy.sh` 之前，用它来测试修改很合适。

## 纯 Python

完全不用容器 —— 只需 Python 3.10+ 和标准库：

```bash
python3 scripts/fetch_assets.py                 # 只需一次：把 3D 资源下载到 web/assets/
ESCAPE_SESSION_PODS=0 python3 -m server.main    # http://localhost:8080/
```

也可以用 `standalone/start.sh` / `start.bat`，它们会完成以上两步并打开浏览器。

## 一起玩

同一网络中的朋友打开 `http://<本机 IP>:8080/`，输入你房间里显示的加入码即可加入。在防火墙中放行 8080 端口：

```bash
sudo ufw allow 8080/tcp                                   # 使用 ufw 的 Ubuntu
sudo firewall-cmd --add-port=8080/tcp --permanent && sudo firewall-cmd --reload   # Fedora / RHEL / Rocky
```

Windows：*Windows Defender 防火墙 → 允许应用通过防火墙* → 在**专用**网络上允许 Python（或 Docker Desktop）。

## 放在反向代理后面

服务器在一个端口上提供纯 HTTP，并使用相对路径，所以任何反向代理都可以。nginx 示例：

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

没有登录密码 —— 昵称不是账号。没有你自己的访问控制，就不要把游戏暴露到互联网上。

---

下一篇：[06-5 · 自定义主题 →](../../05-Custom-Themes/README/README.zh-CN.md)
