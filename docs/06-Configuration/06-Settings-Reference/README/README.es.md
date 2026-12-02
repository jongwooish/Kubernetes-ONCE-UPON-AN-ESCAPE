# 06-6 · Referencia de ajustes

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | **Español** | [Français](README.fr.md)

[← 06-5 · Temas propios](../../05-Custom-Themes/README/README.es.md) · Siguiente: [07 · Sesiones →](../../../07-Sessions/README/README.es.md)

Todos los mandos en un solo lugar.

## Variables de entorno del servidor

Defínelas en `k8s/escape.yaml` (el `env:` del vestíbulo), en `docker-compose.yml` o en la shell antes de `python3 -m server.main`.

| Variable | Por defecto | La usa | Significado |
|---|---|---|---|
| `ESCAPE_MODE` | `lobby` | todos | `lobby` = web + tienda + reservas; `room` = una sola partida (la fija el vestíbulo para los Pods de sala) |
| `ESCAPE_LISTEN_PORT` | `8080` | todos | puerto HTTP |
| `ESCAPE_SAVE_DIR` | `<repo>/.save` (imagen: `/save`) | vestíbulo | dónde se escriben los `players/*.json` |
| `ESCAPE_SESSION_PODS` | `1` | vestíbulo | `1` = un Pod de sala por reserva; `0` = las salas se ejecutan dentro del vestíbulo |
| `ESCAPE_MAX_ROOMS` | `12` | vestíbulo | Pods de sala a la vez; por encima de este número, las salas se ejecutan dentro del vestíbulo |
| `ESCAPE_MAX_PARTY` | `4` | vestíbulo | jugadores por sala cooperativa |
| `ESCAPE_IMAGE` | `localhost/escape:0.1.0` | vestíbulo | imagen usada para los Pods de sala |
| `ESCAPE_ROOM_NS` | `escape-rooms` | vestíbulo | namespace de los Pods de sala |
| `ESCAPE_NODE_LABEL` | `escape.io/image` | vestíbulo | los Pods de sala necesitan `<label>=ready` en el nodo |
| `ESCAPE_KUBECTL` | `kubectl` | vestíbulo | ruta del binario de kubectl |
| `ESCAPE_EXTRA_THEMES` | `/extra-themes` | vestíbulo | carpeta con temas propios `<id>.json` |
| `ESCAPE_ASSET_DIR` | (sin definir) | vestíbulo | servir `/assets/` desde esta carpeta en lugar de `web/assets` (app de Windows) |
| `ESCAPE_THEME` | — | sala | id del tema (lo fija el vestíbulo) |
| `ESCAPE_THEME_INLINE` | — | sala | JSON completo de un tema propio (lo fija el vestíbulo) |
| `ESCAPE_PERKS` | — | sala | ventajas de la tienda separadas por comas: `uv,magnifier,map` (lo fija el vestíbulo) |
| `ESCAPE_LANG` | `en` | sala | idioma de los mensajes (el navegador también envía `?lang=`) |

## Opciones de scripts y de construcción

| Variable / argumento | Por defecto | Dónde | Significado |
|---|---|---|---|
| `DISTRIBUTE` | `1` | `scripts/build-and-deploy.sh` | `0` = no copiar la imagen a los workers (salas solo en kube-cp) |
| `K8S_MINOR` | `1.34` | `cluster/03-kubernetes/install-kubernetes.sh` | versión menor de Kubernetes que se instala |
| `CALICO_VERSION` | `v3.31.5` | `cluster/04-calico/prepare-calico.sh` | versión del manifiesto de Calico |
| `KUBECTL_VERSION` (build arg) | `v1.34.13` | `Dockerfile` | kubectl dentro de la imagen |
| `TARGETARCH` (build arg) | `amd64` | `Dockerfile` | `arm64` para nodos ARM |
| `ASSET_RES` | `res` del manifiesto (`2k`) | `scripts/fetch_assets.py` | resolución de las texturas de paredes / suelos y de los HDRI |
| `ASSET_MODEL_RES` | `model_res` del manifiesto (`1k`) | `scripts/fetch_assets.py` | resolución de las texturas de los modelos de muebles |
| `ESCAPE_ASSET_DIR` | `web/assets` | `scripts/fetch_assets.py` | carpeta de salida de los recursos descargados |
| `PORT` | `8080` | `standalone/start.sh` | puerto del servidor independiente |

Ejemplo, construir para nodos ARM: `podman build --build-arg TARGETARCH=arm64 -t localhost/escape:0.1.0 .`

## Nombres de Kubernetes

| Tipo | Nombre | Notas |
|---|---|---|
| Namespace | `escape-system` | vestíbulo |
| Namespace | `escape-rooms` | Pods de sala |
| ServiceAccount | `escape-game` | en `escape-system` |
| Role / RoleBinding | `escape-room-manager` | en `escape-rooms`; solo pods |
| Deployment | `escape-lobby` | `replicas: 1`, `strategy: Recreate` |
| Service | `escape` | `LoadBalancer`, `80 → 8080` |
| ConfigMap (opcional) | `escape-custom-themes` | montado en `/extra-themes` |
| hostPath | `/var/lib/escape` en kube-cp | montado en `/save` |
| Etiquetas de Pod | `app=escape-lobby` · `app=escape-room`, `theme=<id>`, `player=<sha1 hash>` | la etiqueta del jugador va con hash porque las etiquetas solo admiten ASCII |
| Etiqueta de nodo | `escape.io/image=ready` | la pone `build-and-deploy.sh` |
| Nombre del Pod de sala | `room-<theme>-<6 hex>` | p. ej. `room-tower-3fa9c1` |

## Especificación del Pod de sala (generada)

| Campo | Valor |
|---|---|
| `restartPolicy` | `Never` |
| `activeDeadlineSeconds` | minutos del tema × 60 + 1800 |
| `imagePullPolicy` | `Never` |
| `enableServiceLinks` | `false` |
| `readinessProbe` | `GET /room/health :8080`, cada 1 s |
| resources | requests `cpu 20m`, `memory 32Mi`; limit `memory 128Mi` |
| affinity | required `escape.io/image In [ready]`; antiafinidad preferred por host (weight 50) |
| toleration | `node-role.kubernetes.io/control-plane:NoSchedule` |

## Especificación del Pod del vestíbulo

| Campo | Valor |
|---|---|
| `nodeSelector` | `kubernetes.io/hostname: kube-cp` |
| sondas | readiness `GET /api/health` cada 3 s; liveness cada 20 s tras 10 s |
| resources | requests `cpu 100m`, `memory 96Mi`; limit `memory 384Mi` |

## Red y direcciones (laboratorio del autor)

| Qué | Valor |
|---|---|
| Subred de las VMs (VMnet8) | `192.168.126.0/24`, puerta de enlace / DNS `192.168.126.2` |
| Nodos | `kube-cp .10`, `kube-w1 .11`, `kube-w2 .12` |
| Servidor de API | `kube-cp:6443` |
| CIDR de Pods | `10.244.0.0/16` |
| CIDR de Services | `10.96.0.0/12` |
| Pool de MetalLB | `192.168.126.100–120` |
| URL del juego | `http://192.168.126.100/` |

## Archivos y carpetas

| Ruta | Edición | Contenido |
|---|---|---|
| `/var/lib/escape/players/*.json` | Kubernetes (kube-cp) | perfiles de jugador |
| `.save/players/*.json` | independiente (Python) | perfiles de jugador |
| `./save/players/*.json` | independiente (Docker) | perfiles de jugador |
| `%LOCALAPPDATA%\OnceUponAnEscape\save` | app de Windows | perfiles de jugador |
| `%LOCALAPPDATA%\OnceUponAnEscape\assets` | app de Windows | recursos 3D descargados |
| `web/assets/ph/`, `web/assets/index.json` | todas las ediciones con servidor | recursos 3D descargados y su índice |

## Almacenamiento del navegador

| Clave | Contenido |
|---|---|
| `escape.pid` | el id de jugador de este navegador (tras iniciar sesión) |
| `escape.settings` | ajustes: idioma, velocidad del texto, saltar escenas vistas, sensibilidad del ratón, sonido, calidad gráfica (por defecto `high`), ayuda de candado, escenas y consejos ya vistos |
| `escape.offline.players` | solo edición web: todos los perfiles |

## Endpoints HTTP

La lista completa, con ejemplos de petición y respuesta, está en [09 · Referencia › HTTP API](../../../09-Reference/README/README.es.md#http-api).

---

Siguiente: [07 · Sesiones →](../../../07-Sessions/README/README.es.md)
