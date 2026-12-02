# 06-6 · Settings Reference

**English** | [한국어](README/README.ko.md) | [日本語](README/README.ja.md) | [简体中文](README/README.zh-CN.md) | [Español](README/README.es.md) | [Français](README/README.fr.md)

[← 06-5 · Custom Themes](../05-Custom-Themes/README.md) · Next: [07 · Sessions →](../../07-Sessions/README.md)

Every knob in one place.

## Server environment variables

Set them in `k8s/escape.yaml` (lobby `env:`), in `docker-compose.yml`, or in the shell before `python3 -m server.main`.

| Variable | Default | Used by | Meaning |
|---|---|---|---|
| `ESCAPE_MODE` | `lobby` | all | `lobby` = web + shop + booking; `room` = one game only (set by the lobby for room Pods) |
| `ESCAPE_LISTEN_PORT` | `8080` | all | HTTP port |
| `ESCAPE_SAVE_DIR` | `<repo>/.save` (image: `/save`) | lobby | where `players/*.json` are written |
| `ESCAPE_SESSION_PODS` | `1` | lobby | `1` = a room Pod per booking; `0` = rooms run inside the lobby |
| `ESCAPE_MAX_ROOMS` | `12` | lobby | room Pods at the same time; beyond this, rooms run inside the lobby |
| `ESCAPE_MAX_PARTY` | `4` | lobby | players per co-op room |
| `ESCAPE_IMAGE` | `localhost/escape:0.1.0` | lobby | image used for room Pods |
| `ESCAPE_ROOM_NS` | `escape-rooms` | lobby | namespace for room Pods |
| `ESCAPE_NODE_LABEL` | `escape.io/image` | lobby | room Pods need `<label>=ready` on the node |
| `ESCAPE_KUBECTL` | `kubectl` | lobby | path of the kubectl binary |
| `ESCAPE_EXTRA_THEMES` | `/extra-themes` | lobby | folder with custom `<id>.json` themes |
| `ESCAPE_ASSET_DIR` | (unset) | lobby | serve `/assets/` from this folder instead of `web/assets` (Windows app) |
| `ESCAPE_THEME` | — | room | theme id (set by the lobby) |
| `ESCAPE_THEME_INLINE` | — | room | full JSON of a custom theme (set by the lobby) |
| `ESCAPE_PERKS` | — | room | comma-separated shop perks: `uv,magnifier,map` (set by the lobby) |
| `ESCAPE_LANG` | `en` | room | language for messages (the browser also sends `?lang=`) |

## Script and build options

| Variable / argument | Default | Where | Meaning |
|---|---|---|---|
| `DISTRIBUTE` | `1` | `scripts/build-and-deploy.sh` | `0` = do not copy the image to workers (rooms only on kube-cp) |
| `K8S_MINOR` | `1.34` | `cluster/03-kubernetes/install-kubernetes.sh` | Kubernetes minor version to install |
| `CALICO_VERSION` | `v3.31.5` | `cluster/04-calico/prepare-calico.sh` | Calico manifest version |
| `KUBECTL_VERSION` (build arg) | `v1.34.13` | `Dockerfile` | kubectl inside the image |
| `TARGETARCH` (build arg) | `amd64` | `Dockerfile` | `arm64` for ARM nodes |
| `ASSET_RES` | manifest `res` (`2k`) | `scripts/fetch_assets.py` | wall / floor texture and HDRI resolution |
| `ASSET_MODEL_RES` | manifest `model_res` (`1k`) | `scripts/fetch_assets.py` | furniture model texture resolution |
| `ESCAPE_ASSET_DIR` | `web/assets` | `scripts/fetch_assets.py` | output folder for downloaded assets |
| `PORT` | `8080` | `standalone/start.sh` | port for the standalone server |

Example — build for ARM nodes: `podman build --build-arg TARGETARCH=arm64 -t localhost/escape:0.1.0 .`

## Kubernetes names

| Kind | Name | Notes |
|---|---|---|
| Namespace | `escape-system` | lobby |
| Namespace | `escape-rooms` | room Pods |
| ServiceAccount | `escape-game` | in `escape-system` |
| Role / RoleBinding | `escape-room-manager` | in `escape-rooms`; pods only |
| Deployment | `escape-lobby` | `replicas: 1`, `strategy: Recreate` |
| Service | `escape` | `LoadBalancer`, `80 → 8080` |
| ConfigMap (optional) | `escape-custom-themes` | mounted at `/extra-themes` |
| hostPath | `/var/lib/escape` on kube-cp | mounted at `/save` |
| Pod labels | `app=escape-lobby` · `app=escape-room`, `theme=<id>`, `player=<sha1 hash>` | the player label is hashed because labels allow only ASCII |
| Node label | `escape.io/image=ready` | set by `build-and-deploy.sh` |
| Room Pod name | `room-<theme>-<6 hex>` | e.g. `room-tower-3fa9c1` |

## Room Pod spec (generated)

| Field | Value |
|---|---|
| `restartPolicy` | `Never` |
| `activeDeadlineSeconds` | theme minutes × 60 + 1800 |
| `imagePullPolicy` | `Never` |
| `enableServiceLinks` | `false` |
| `readinessProbe` | `GET /room/health :8080`, every 1 s |
| resources | requests `cpu 20m`, `memory 32Mi`; limit `memory 128Mi` |
| affinity | required `escape.io/image In [ready]`; preferred anti-affinity per host (weight 50) |
| toleration | `node-role.kubernetes.io/control-plane:NoSchedule` |

## Lobby Pod spec

| Field | Value |
|---|---|
| `nodeSelector` | `kubernetes.io/hostname: kube-cp` |
| probes | readiness `GET /api/health` every 3 s; liveness every 20 s after 10 s |
| resources | requests `cpu 100m`, `memory 96Mi`; limit `memory 384Mi` |

## Network and addresses (author's lab)

| What | Value |
|---|---|
| VM subnet (VMnet8) | `192.168.126.0/24`, gateway / DNS `192.168.126.2` |
| Nodes | `kube-cp .10`, `kube-w1 .11`, `kube-w2 .12` |
| API server | `kube-cp:6443` |
| Pod CIDR | `10.244.0.0/16` |
| Service CIDR | `10.96.0.0/12` |
| MetalLB pool | `192.168.126.100–120` |
| Game URL | `http://192.168.126.100/` |

## Files and folders

| Path | Edition | Contents |
|---|---|---|
| `/var/lib/escape/players/*.json` | Kubernetes (kube-cp) | player profiles |
| `.save/players/*.json` | standalone (Python) | player profiles |
| `./save/players/*.json` | standalone (Docker) | player profiles |
| `%LOCALAPPDATA%\OnceUponAnEscape\save` | Windows app | player profiles |
| `%LOCALAPPDATA%\OnceUponAnEscape\assets` | Windows app | downloaded 3D assets |
| `web/assets/ph/`, `web/assets/index.json` | all server editions | downloaded 3D assets and their index |

## Browser storage

| Key | Contents |
|---|---|
| `escape.pid` | the player id of this browser (after login) |
| `escape.settings` | settings: language, text speed, auto-skip, mouse sensitivity, sound, graphics quality (default `high`), lock assist, seen scenes and tips |
| `escape.offline.players` | web edition only: all profiles |

## HTTP endpoints

The full list with request and response examples is in [09 · Reference › HTTP API](../../09-Reference/README.md#http-api).

---

Next: [07 · Sessions →](../../07-Sessions/README.md)
