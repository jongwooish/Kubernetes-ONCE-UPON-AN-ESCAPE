# 06-6 · Référence des paramètres

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | **Français**

[← 06-5 · Thèmes personnalisés](../../05-Custom-Themes/README/README.fr.md) · Suivant : [07 · Sessions →](../../../07-Sessions/README/README.fr.md)

Tous les réglages au même endroit.

## Variables d'environnement du serveur

Définissez-les dans `k8s/escape.yaml` (`env:` du lobby), dans `docker-compose.yml`, ou dans le shell avant `python3 -m server.main`.

| Variable | Défaut | Utilisée par | Signification |
|---|---|---|---|
| `ESCAPE_MODE` | `lobby` | tous | `lobby` = web + boutique + réservation ; `room` = une seule partie (définie par le lobby pour les Pods de salle) |
| `ESCAPE_LISTEN_PORT` | `8080` | tous | port HTTP |
| `ESCAPE_SAVE_DIR` | `<repo>/.save` (image : `/save`) | lobby | où sont écrits les `players/*.json` |
| `ESCAPE_SESSION_PODS` | `1` | lobby | `1` = un Pod de salle par réservation ; `0` = les salles tournent dans le lobby |
| `ESCAPE_MAX_ROOMS` | `12` | lobby | Pods de salle simultanés ; au-delà, les salles tournent dans le lobby |
| `ESCAPE_MAX_PARTY` | `4` | lobby | joueurs par salle en coopération |
| `ESCAPE_IMAGE` | `localhost/escape:0.1.0` | lobby | image utilisée pour les Pods de salle |
| `ESCAPE_ROOM_NS` | `escape-rooms` | lobby | namespace des Pods de salle |
| `ESCAPE_NODE_LABEL` | `escape.io/image` | lobby | les Pods de salle ont besoin de `<label>=ready` sur le nœud |
| `ESCAPE_KUBECTL` | `kubectl` | lobby | chemin du binaire kubectl |
| `ESCAPE_EXTRA_THEMES` | `/extra-themes` | lobby | dossier contenant les thèmes personnalisés `<id>.json` |
| `ESCAPE_ASSET_DIR` | (non définie) | lobby | servir `/assets/` depuis ce dossier au lieu de `web/assets` (application Windows) |
| `ESCAPE_THEME` | — | salle | id du thème (défini par le lobby) |
| `ESCAPE_THEME_INLINE` | — | salle | JSON complet d'un thème personnalisé (défini par le lobby) |
| `ESCAPE_PERKS` | — | salle | équipements de boutique séparés par des virgules : `uv,magnifier,map` (défini par le lobby) |
| `ESCAPE_LANG` | `en` | salle | langue des messages (le navigateur envoie aussi `?lang=`) |

## Options des scripts et du build

| Variable / argument | Défaut | Où | Signification |
|---|---|---|---|
| `DISTRIBUTE` | `1` | `scripts/build-and-deploy.sh` | `0` = ne pas copier l'image sur les workers (salles uniquement sur kube-cp) |
| `K8S_MINOR` | `1.34` | `cluster/03-kubernetes/install-kubernetes.sh` | version mineure de Kubernetes à installer |
| `CALICO_VERSION` | `v3.31.5` | `cluster/04-calico/prepare-calico.sh` | version du manifeste Calico |
| `KUBECTL_VERSION` (argument de build) | `v1.34.13` | `Dockerfile` | kubectl dans l'image |
| `TARGETARCH` (argument de build) | `amd64` | `Dockerfile` | `arm64` pour des nœuds ARM |
| `ASSET_RES` | `res` du manifeste (`2k`) | `scripts/fetch_assets.py` | résolution des textures de murs / sols et des HDRI |
| `ASSET_MODEL_RES` | `model_res` du manifeste (`1k`) | `scripts/fetch_assets.py` | résolution des textures des modèles de meubles |
| `ESCAPE_ASSET_DIR` | `web/assets` | `scripts/fetch_assets.py` | dossier de sortie des ressources téléchargées |
| `PORT` | `8080` | `standalone/start.sh` | port du serveur autonome |

Exemple, construire pour des nœuds ARM : `podman build --build-arg TARGETARCH=arm64 -t localhost/escape:0.1.0 .`

## Noms Kubernetes

| Type | Nom | Remarques |
|---|---|---|
| Namespace | `escape-system` | lobby |
| Namespace | `escape-rooms` | Pods de salle |
| ServiceAccount | `escape-game` | dans `escape-system` |
| Role / RoleBinding | `escape-room-manager` | dans `escape-rooms` ; pods uniquement |
| Deployment | `escape-lobby` | `replicas: 1`, `strategy: Recreate` |
| Service | `escape` | `LoadBalancer`, `80 → 8080` |
| ConfigMap (facultative) | `escape-custom-themes` | montée sur `/extra-themes` |
| hostPath | `/var/lib/escape` sur kube-cp | monté sur `/save` |
| Labels des Pods | `app=escape-lobby` · `app=escape-room`, `theme=<id>`, `player=<sha1 hash>` | le label du joueur est haché car les labels n'acceptent que l'ASCII |
| Label de nœud | `escape.io/image=ready` | posé par `build-and-deploy.sh` |
| Nom d'un Pod de salle | `room-<theme>-<6 hex>` | par ex. `room-tower-3fa9c1` |

## Spec du Pod de salle (générée)

| Champ | Valeur |
|---|---|
| `restartPolicy` | `Never` |
| `activeDeadlineSeconds` | minutes du thème × 60 + 1800 |
| `imagePullPolicy` | `Never` |
| `enableServiceLinks` | `false` |
| `readinessProbe` | `GET /room/health :8080`, toutes les 1 s |
| ressources | requests `cpu 20m`, `memory 32Mi` ; limit `memory 128Mi` |
| affinité | obligatoire `escape.io/image In [ready]` ; anti-affinité préférée par hôte (poids 50) |
| toleration | `node-role.kubernetes.io/control-plane:NoSchedule` |

## Spec du Pod du lobby

| Champ | Valeur |
|---|---|
| `nodeSelector` | `kubernetes.io/hostname: kube-cp` |
| sondes | readiness `GET /api/health` toutes les 3 s ; liveness toutes les 20 s après 10 s |
| ressources | requests `cpu 100m`, `memory 96Mi` ; limit `memory 384Mi` |

## Réseau et adresses (labo de l'auteur)

| Quoi | Valeur |
|---|---|
| Sous-réseau des VM (VMnet8) | `192.168.126.0/24`, passerelle / DNS `192.168.126.2` |
| Nœuds | `kube-cp .10`, `kube-w1 .11`, `kube-w2 .12` |
| Serveur d'API | `kube-cp:6443` |
| CIDR des Pods | `10.244.0.0/16` |
| CIDR des Services | `10.96.0.0/12` |
| Pool MetalLB | `192.168.126.100–120` |
| URL du jeu | `http://192.168.126.100/` |

## Fichiers et dossiers

| Chemin | Édition | Contenu |
|---|---|---|
| `/var/lib/escape/players/*.json` | Kubernetes (kube-cp) | profils des joueurs |
| `.save/players/*.json` | autonome (Python) | profils des joueurs |
| `./save/players/*.json` | autonome (Docker) | profils des joueurs |
| `%LOCALAPPDATA%\OnceUponAnEscape\save` | application Windows | profils des joueurs |
| `%LOCALAPPDATA%\OnceUponAnEscape\assets` | application Windows | ressources 3D téléchargées |
| `web/assets/ph/`, `web/assets/index.json` | toutes les éditions avec serveur | ressources 3D téléchargées et leur index |

## Stockage du navigateur

| Clé | Contenu |
|---|---|
| `escape.pid` | l'id du joueur de ce navigateur (après connexion) |
| `escape.settings` | paramètres : Langue, Vitesse du texte, Passer les scènes vues, Sensibilité de la souris, Effets sonores, Qualité graphique (par défaut `high`), Aide aux cadenas, scènes et astuces déjà vues |
| `escape.offline.players` | édition web uniquement : tous les profils |

## Points de terminaison HTTP

La liste complète, avec des exemples de requêtes et de réponses, se trouve dans [09 · Référence › HTTP API](../../../09-Reference/README/README.fr.md#http-api).

---

Suivant : [07 · Sessions →](../../../07-Sessions/README/README.fr.md)
