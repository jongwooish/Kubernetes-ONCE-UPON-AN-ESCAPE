# 06-4 · Docker and Standalone

**English** | [한국어](README/README.ko.md) | [日本語](README/README.ja.md) | [简体中文](README/README.zh-CN.md) | [Español](README/README.es.md) | [Français](README/README.fr.md)

[← 06-3 · Rooms and Scaling](../03-Rooms-and-Scaling/README.md) · Next: [06-5 · Custom Themes →](../05-Custom-Themes/README.md)

Run the game server on **one machine** without Kubernetes. Useful for a quick demo, for developing, or for a LAN party.

| Method | Image / files | Rooms |
|---|---|---|
| [Docker Compose (standalone zip)](#docker-compose) | `standalone/Dockerfile` — no kubectl | in the container's memory |
| [The Kubernetes image with Docker](#the-kubernetes-image-with-docker) | root `Dockerfile` — includes kubectl | in memory (`ESCAPE_SESSION_PODS=0`) |
| [Plain Python](#plain-python) | none | in memory |

In all three, `ESCAPE_SESSION_PODS=0` tells the lobby not to ask Kubernetes for room Pods ([04 · Concepts](../../04-Concepts/README.md#1-the-big-picture-an-escape-room-café)).

## Docker Compose

From the [standalone zip](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip):

```bash
cd once-upon-an-escape-standalone
docker compose up -d --build
docker compose logs -f              # [lobby] ONCE UPON AN ESCAPE 0.1.0 on :8080
# open http://localhost:8080/
```

[`docker-compose.yml`](../../../standalone/docker-compose.yml):

```yaml
services:
  escape:
    build: .
    image: once-upon-an-escape:0.1.0
    ports:
      - "8080:8080"                 # host:container — change the left number for another port
    environment:
      ESCAPE_SESSION_PODS: "0"      # every room runs inside this one container
    volumes:
      - ./save:/save                # player profiles survive container rebuilds
    restart: unless-stopped
```

| Task | Command |
|---|---|
| Stop | `docker compose down` |
| Rebuild after changes | `docker compose up -d --build` |
| Remove image too | `docker compose down --rmi local` |
| Use port 9000 | change `"8080:8080"` to `"9000:8080"` |
| Back up saves | copy `./save/` |

## Podman

```bash
podman build -t once-upon-an-escape:0.1.0 .
podman run -d --name escape -p 8080:8080 -e ESCAPE_SESSION_PODS=0 -v ./save:/save:Z once-upon-an-escape:0.1.0
podman logs -f escape
```

`:Z` relabels the folder for SELinux (Fedora, RHEL, Rocky). On Debian/Ubuntu it is harmless.

## The Kubernetes image with Docker

Already have the Kubernetes zip? The same image runs without a cluster:

```bash
cd once-upon-an-escape
docker build -t localhost/escape:0.1.0 .
docker run -d -p 8080:8080 -e ESCAPE_SESSION_PODS=0 -v "$PWD/save:/save" localhost/escape:0.1.0
```

This is the exact image the cluster runs, so it is a good way to test a change before `build-and-deploy.sh`.

## Plain Python

No container at all — Python 3.10+ and the standard library:

```bash
python3 scripts/fetch_assets.py                 # once: download the 3D assets into web/assets/
ESCAPE_SESSION_PODS=0 python3 -m server.main    # http://localhost:8080/
```

Or use `standalone/start.sh` / `start.bat`, which do both and open the browser.

## Play together

Friends on the same network open `http://<this machine's IP>:8080/` and join with the code shown in your room. Allow port 8080 in the firewall:

```bash
sudo ufw allow 8080/tcp                                   # Ubuntu with ufw
sudo firewall-cmd --add-port=8080/tcp --permanent && sudo firewall-cmd --reload   # Fedora / RHEL / Rocky
```

Windows: *Windows Defender Firewall → Allow an app* → allow Python (or Docker Desktop) on **Private** networks.

## Behind a reverse proxy

The server speaks plain HTTP on one port and uses relative paths, so any reverse proxy works. Example for nginx:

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

There is no login password — nicknames are not accounts. Do not expose the game to the internet without your own access control.

---

Next: [06-5 · Custom Themes →](../05-Custom-Themes/README.md)
