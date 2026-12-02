# 06-4 · Docker et autonome

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | **Français**

[← 06-3 · Salles et mise à l'échelle](../../03-Rooms-and-Scaling/README/README.fr.md) · Suivant : [06-5 · Thèmes personnalisés →](../../05-Custom-Themes/README/README.fr.md)

Faites tourner le serveur de jeu sur **une seule machine**, sans Kubernetes. Pratique pour une démo rapide, pour développer ou pour une LAN party.

| Méthode | Image / fichiers | Salles |
|---|---|---|
| [Docker Compose (zip autonome)](#docker-compose) | `standalone/Dockerfile` — sans kubectl | dans la mémoire du conteneur |
| [L'image Kubernetes avec Docker](#limage-kubernetes-avec-docker) | `Dockerfile` à la racine — avec kubectl | en mémoire (`ESCAPE_SESSION_PODS=0`) |
| [Python seul](#python-seul) | aucune | en mémoire |

Dans les trois cas, `ESCAPE_SESSION_PODS=0` indique au lobby de ne pas demander de Pods de salle à Kubernetes ([04 · Concepts](../../../04-Concepts/README/README.fr.md#1-vue-densemble--un-café-descape-game)).

## Docker Compose

À partir du [zip autonome](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) :

```bash
cd once-upon-an-escape-standalone
docker compose up -d --build
docker compose logs -f              # [lobby] ONCE UPON AN ESCAPE 0.1.0 on :8080
# ouvrez http://localhost:8080/
```

[`docker-compose.yml`](../../../../standalone/docker-compose.yml) :

```yaml
services:
  escape:
    build: .
    image: once-upon-an-escape:0.1.0
    ports:
      - "8080:8080"                 # hôte:conteneur — changez le nombre de gauche pour un autre port
    environment:
      ESCAPE_SESSION_PODS: "0"      # chaque salle tourne dans ce seul conteneur
    volumes:
      - ./save:/save                # les profils des joueurs survivent aux reconstructions du conteneur
    restart: unless-stopped
```

| Tâche | Commande |
|---|---|
| Arrêter | `docker compose down` |
| Reconstruire après des modifications | `docker compose up -d --build` |
| Supprimer aussi l'image | `docker compose down --rmi local` |
| Utiliser le port 9000 | remplacez `"8080:8080"` par `"9000:8080"` |
| Sauvegarder les parties | copiez `./save/` |

## Podman

```bash
podman build -t once-upon-an-escape:0.1.0 .
podman run -d --name escape -p 8080:8080 -e ESCAPE_SESSION_PODS=0 -v ./save:/save:Z once-upon-an-escape:0.1.0
podman logs -f escape
```

`:Z` réétiquette le dossier pour SELinux (Fedora, RHEL, Rocky). Sur Debian/Ubuntu, c'est sans effet.

## L'image Kubernetes avec Docker

Vous avez déjà le zip Kubernetes ? La même image tourne sans cluster :

```bash
cd once-upon-an-escape
docker build -t localhost/escape:0.1.0 .
docker run -d -p 8080:8080 -e ESCAPE_SESSION_PODS=0 -v "$PWD/save:/save" localhost/escape:0.1.0
```

C'est exactement l'image que fait tourner le cluster : c'est donc un bon moyen de tester une modification avant `build-and-deploy.sh`.

## Python seul

Aucun conteneur : seulement Python 3.10+ et la bibliothèque standard :

```bash
python3 scripts/fetch_assets.py                 # une fois : télécharger les ressources 3D dans web/assets/
ESCAPE_SESSION_PODS=0 python3 -m server.main    # http://localhost:8080/
```

Ou utilisez `standalone/start.sh` / `start.bat`, qui font les deux et ouvrent le navigateur.

## Jouer ensemble

Les amis sur le même réseau ouvrent `http://<IP de cette machine>:8080/` et rejoignent la partie avec le code affiché dans votre salle. Autorisez le port 8080 dans le pare-feu :

```bash
sudo ufw allow 8080/tcp                                   # Ubuntu avec ufw
sudo firewall-cmd --add-port=8080/tcp --permanent && sudo firewall-cmd --reload   # Fedora / RHEL / Rocky
```

Windows : *Pare-feu Windows Defender → Autoriser une application* → autorisez Python (ou Docker Desktop) sur les réseaux **privés**.

## Derrière un reverse proxy

Le serveur parle du HTTP simple sur un seul port et utilise des chemins relatifs, donc n'importe quel reverse proxy fonctionne. Exemple pour nginx :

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

Il n'y a pas de mot de passe de connexion : les pseudos ne sont pas des comptes. N'exposez pas le jeu sur Internet sans votre propre contrôle d'accès.

---

Suivant : [06-5 · Thèmes personnalisés →](../../05-Custom-Themes/README/README.fr.md)
