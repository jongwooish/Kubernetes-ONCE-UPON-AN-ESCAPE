# 06-4 · Docker e independiente

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | **Español** | [Français](README.fr.md)

[← 06-3 · Salas y escalado](../../03-Rooms-and-Scaling/README/README.es.md) · Siguiente: [06-5 · Temas propios →](../../05-Custom-Themes/README/README.es.md)

Ejecuta el servidor del juego en **una sola máquina**, sin Kubernetes. Útil para una demo rápida, para desarrollar o para una fiesta en LAN.

| Método | Imagen / archivos | Salas |
|---|---|---|
| [Docker Compose (zip independiente)](#docker-compose) | `standalone/Dockerfile`: sin kubectl | en la memoria del contenedor |
| [La imagen de Kubernetes con Docker](#la-imagen-de-kubernetes-con-docker) | `Dockerfile` de la raíz: incluye kubectl | en memoria (`ESCAPE_SESSION_PODS=0`) |
| [Python a secas](#python-a-secas) | ninguno | en memoria |

En los tres casos, `ESCAPE_SESSION_PODS=0` le dice al vestíbulo que no pida Pods de sala a Kubernetes ([04 · Conceptos](../../../04-Concepts/README/README.es.md#1-la-idea-general-un-café-de-escape)).

## Docker Compose

Desde el [zip independiente](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip):

```bash
cd once-upon-an-escape-standalone
docker compose up -d --build
docker compose logs -f              # [lobby] ONCE UPON AN ESCAPE 0.1.0 on :8080
# abre http://localhost:8080/
```

[`docker-compose.yml`](../../../../standalone/docker-compose.yml):

```yaml
services:
  escape:
    build: .
    image: once-upon-an-escape:0.1.0
    ports:
      - "8080:8080"                 # host:contenedor — cambia el número de la izquierda para usar otro puerto
    environment:
      ESCAPE_SESSION_PODS: "0"      # todas las salas se ejecutan dentro de este único contenedor
    volumes:
      - ./save:/save                # los perfiles de jugador sobreviven a la reconstrucción del contenedor
    restart: unless-stopped
```

| Tarea | Comando |
|---|---|
| Detener | `docker compose down` |
| Reconstruir tras cambios | `docker compose up -d --build` |
| Quitar también la imagen | `docker compose down --rmi local` |
| Usar el puerto 9000 | cambia `"8080:8080"` por `"9000:8080"` |
| Copia de seguridad de las partidas | copia `./save/` |

## Podman

```bash
podman build -t once-upon-an-escape:0.1.0 .
podman run -d --name escape -p 8080:8080 -e ESCAPE_SESSION_PODS=0 -v ./save:/save:Z once-upon-an-escape:0.1.0
podman logs -f escape
```

`:Z` vuelve a etiquetar la carpeta para SELinux (Fedora, RHEL, Rocky). En Debian/Ubuntu no hace ningún daño.

## La imagen de Kubernetes con Docker

¿Ya tienes el zip de Kubernetes? La misma imagen funciona sin clúster:

```bash
cd once-upon-an-escape
docker build -t localhost/escape:0.1.0 .
docker run -d -p 8080:8080 -e ESCAPE_SESSION_PODS=0 -v "$PWD/save:/save" localhost/escape:0.1.0
```

Es exactamente la imagen que ejecuta el clúster, así que es una buena forma de probar un cambio antes de `build-and-deploy.sh`.

## Python a secas

Sin ningún contenedor: Python 3.10+ y la biblioteca estándar:

```bash
python3 scripts/fetch_assets.py                 # una vez: descargar los recursos 3D en web/assets/
ESCAPE_SESSION_PODS=0 python3 -m server.main    # http://localhost:8080/
```

O usa `standalone/start.sh` / `start.bat`, que hacen las dos cosas y abren el navegador.

## Jugar juntos

Tus amigos en la misma red abren `http://<IP de esta máquina>:8080/` y se unen con el código que aparece en tu sala. Permite el puerto 8080 en el firewall:

```bash
sudo ufw allow 8080/tcp                                   # Ubuntu con ufw
sudo firewall-cmd --add-port=8080/tcp --permanent && sudo firewall-cmd --reload   # Fedora / RHEL / Rocky
```

Windows: *Firewall de Windows Defender → Permitir una aplicación* → permite Python (o Docker Desktop) en redes **Privadas**.

## Detrás de un proxy inverso

El servidor habla HTTP simple en un puerto y usa rutas relativas, así que funciona con cualquier proxy inverso. Ejemplo para nginx:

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

No hay contraseña de inicio de sesión: los apodos no son cuentas. No expongas el juego a internet sin tu propio control de acceso.

---

Siguiente: [06-5 · Temas propios →](../../05-Custom-Themes/README/README.es.md)
