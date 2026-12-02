# 09 · Référence

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | **Français**

[← Documentation](../../README/README.fr.md) · Précédent : [08 · Dépannage](../../08-Troubleshooting/README/README.fr.md)

Des tableaux à consulter : chaque fichier du dépôt, chaque script, l'API HTTP, les tests et les fichiers de release.

## Sommaire

- [Plan du dépôt](#plan-du-dépôt)
- [Scripts](#scripts)
- [Outils et tests](#outils-et-tests)
- [HTTP API](#http-api)
- [Données des thèmes](#données-des-thèmes)
- [Traductions](#traductions)
- [Fichiers de release](#fichiers-de-release)
- [Versions utilisées](#versions-utilisées)

## Plan du dépôt

```text
Kubernetes-ONCE-UPON-AN-ESCAPE/
├── README.md, README/            README du projet en 6 langues
├── CHANGELOG/                    journal des modifications en 6 langues
├── Dockerfile, .dockerignore     l'image du jeu (lobby + salle)
├── server/                       serveur de jeu Python (bibliothèque standard uniquement)
│   ├── main.py                   serveur HTTP, routes, fichiers statiques
│   ├── sessions.py               réservations, Pods de salle, coopération, reaper
│   ├── run.py                    moteur de règles (une partie)
│   ├── store.py                  profils des joueurs, boutique, records, classement
│   ├── achievements.py           23 succès
│   └── themes.py                 chargement des thèmes, traduction, retrait des secrets
├── web/                          client navigateur
│   ├── index.html                page, import map pour three.js
│   ├── css/style.css
│   ├── js/*.js                   15 modules ES (voir 05 · Architecture)
│   ├── i18n/*.json               textes de l'interface : en ko ja zh-CN es fr
│   └── assets/manifest.json      liste des ressources Poly Haven à télécharger
├── data/themes/<id>/theme.json   les cinq thèmes (générés)
├── k8s/escape.yaml               namespaces, RBAC, Deployment du lobby, Service
├── cluster/01…06/                scripts et fichiers de construction du cluster
├── scripts/                      build-and-deploy.sh, fetch_assets.py
├── standalone/                   start.bat, start.sh, docker-compose.yml, Dockerfile, README.md
├── desktop/launcher.py           point d'entrée du .exe Windows
├── examples/custom-theme/        lantern.json — un petit thème personnalisé
├── tools/                        build_static.py, build_release.py, themes/ (générateur + tests)
├── release/v0.1.0/               notes de version, zips, sommes de contrôle
├── docs/                         cette documentation
└── .github/                      workflows, formulaires d'issues, guide des issues, sécurité, contribution
```

## Scripts

| Script | À lancer sur | Ce qu'il fait |
|---|---|---|
| [`cluster/01-node-prep/prep-node.sh`](../../../cluster/01-node-prep/prep-node.sh) | chaque nœud | sources apt, paquets, swap désactivé, modules du noyau, sysctl, `/etc/hosts` |
| [`cluster/02-containerd/setup-containerd.sh`](../../../cluster/02-containerd/setup-containerd.sh) | chaque nœud | containerd avec `SystemdCgroup` et le `bin_dir` CNI |
| [`cluster/03-kubernetes/install-kubernetes.sh`](../../../cluster/03-kubernetes/install-kubernetes.sh) | chaque nœud | kubeadm / kubelet / kubectl (bloqués), image pause, pré-téléchargement, `/root/kubeadm-config.yaml` |
| [`cluster/04-calico/prepare-calico.sh`](../../../cluster/04-calico/prepare-calico.sh) | kube-cp | manifeste Calico avec le CIDR de Pods `10.244.0.0/16` |
| [`scripts/build-and-deploy.sh`](../../../scripts/build-and-deploy.sh) | kube-cp | construire → importer → distribuer → étiqueter → déployer → attendre |
| [`scripts/fetch_assets.py`](../../../scripts/fetch_assets.py) | n'importe où | télécharger depuis Poly Haven les modèles, textures et HDRI CC0 ; écrire `index.json` |
| [`standalone/start.sh`](../../../standalone/start.sh) / [`start.bat`](../../../standalone/start.bat) | votre PC | récupérer les ressources une fois, démarrer le serveur, ouvrir le navigateur |
| [`desktop/launcher.py`](../../../desktop/launcher.py) | Windows (en `.exe`) | dossiers utilisateur, ressources, port libre, serveur, navigateur |

## Outils et tests

| Commande | Rôle |
|---|---|
| `python3 tools/themes/gen.py data/themes` | régénérer les cinq fichiers JSON de thème à partir de `theme_*.py` |
| `python3 tools/themes/test_v2.py` | jouer la solution de chaque thème à travers le moteur ; vérifier les fins, l'intégrité des données et qu'aucune réponse ne fuit vers le navigateur — résultat attendu : `PROBLEMS: 0` |
| `python3 tools/themes/check_space.py` | vérifier que les points d'apparition et d'arrivée ne sont pas dans un meuble et que les portes ne sont pas bloquées — résultat attendu : `SPACE PROBLEMS: 0` |
| `python3 tools/build_static.py _site` | construire l'édition web (ajoutez `--no-assets` pour sauter le téléchargement) |
| `python3 tools/build_release.py dist` | construire les deux zips de release |

## HTTP API

Toutes les réponses sont en JSON. Les requêtes en mode lobby (sauf `login` et `health`) nécessitent l'en-tête `X-Player: <url-encoded player id>`. Toute requête peut ajouter `?lang=<ko|en|ja|zh-CN|es|fr>`.

### Lobby — GET

| Chemin | Renvoie |
|---|---|
| `/api/health` | `{"ok": true, "version": "0.1.0"}` |
| `/api/lobby` | profil, cartes des thèmes, boutique, succès, titres, session en cours |
| `/api/theme/<id>` | le thème **sans** réponses, indices, solution ni effets |
| `/api/session` | `{"session": {theme, mode, pod, node, code, party, …}}` ou `null` |
| `/api/leaderboard` | meilleurs records par thème et classement général |
| `/api/rooms` | le tableau des salles : Pods de salle en cours (`name, theme, player, phase, node, ip`) et salles en mémoire |

### Lobby — POST

| Chemin | Corps | Effet |
|---|---|---|
| `/api/login` | `{"name": "Alice"}` | créer ou charger un profil → `{"ok", "pid", "new", "profile"}` |
| `/api/buy` | `{"item": "uv"}` ou `{"item": "ticket_candy"}` | acheter un article de la boutique ou un pass de thème |
| `/api/look` | `{"skin": 2, "hair": 1, "outfit": "…", "title": "novice", …}` | modifier le personnage |
| `/api/tutorial_done` | `{}` | marquer le tutoriel comme vu |
| `/api/reset` | `{}` | réinitialiser ce profil |
| `/api/book` | `{"theme": "tower", "use": {"hourglass": 1}}` | lancer une partie → `{"ok", "session", "state"}` |
| `/api/party/join` | `{"code": "KQ7M"}` | rejoindre une salle en coopération |
| `/api/consume` | `{"kind": "hint_ticket"}` | utiliser un consommable pendant une partie |
| `/api/finish` | `{}` | terminer la partie → clés d'or, note, fin, succès |
| `/api/run/<action>` | voir ci-dessous | transmis à la salle |

### Actions de salle (`/api/run/<action>` → `/room/<action>`)

| Action | Corps | Renvoie |
|---|---|---|
| `state` | `{}` | l'état complet de la partie (`status, remaining, inventory, opened, revealed, flags, diaries, rev, …`) |
| `inspect` | `{"obj": "telescope"}` | texte, code d'indice, archive, et si l'objet peut être pris / s'il peut parler / être tourné |
| `take` | `{"obj": "sheet"}` | `{"ok", "item"}` |
| `use` | `{"item": "brass_key", "obj": "wardrobe"}` | effets |
| `unlock` | `{"obj": "chest", "code": "0820", "assist": false}` | effets, ou `{"ok": false, "reason": "wrong", "correct": 2}` avec l'aide |
| `combine` | `{"a": "bedsheet", "b": "silk_ribbon"}` | le nouvel objet |
| `toggle` | `{"obj": "mirror_a"}` | nouvelle direction, effets si un groupe est résolu |
| `hint` | `{"code": "T1"}` | `{"level", "total", "text"}` |
| `consumable` | `{"kind": "hourglass"}` | appliqué |
| `talk` | `{"obj": "raven"}` | lignes de dialogue et choix |
| `choose` | `{"obj": "raven", "node": "r1", "choice": "free"}` | réponse et effets |
| `boss` | `{"code": "132"}` | manche suivante ou victoire |
| `boss_timeout` | `{}` | nouvelle manche après une pénalité |
| `pos` | `{"x", "z", "yaw", "name", "look"}` | autres joueurs, `rev`, statut, temps restant |
| `abandon` | `{}` | abandonner |

Les Pods de salle répondent aussi à `GET /room/health` → `{"ok": true, "theme": "<id>"}` pour la readiness probe.

Exemple :

```bash
PID=alice
curl -s -X POST localhost:8080/api/login -d '{"name":"Alice"}'
curl -s -X POST -H "X-Player: $PID" localhost:8080/api/book -d '{"theme":"tower"}' | head -c 300
curl -s -X POST -H "X-Player: $PID" localhost:8080/api/run/inspect -d '{"obj":"telescope"}'
```

## Données des thèmes

Le format est décrit champ par champ dans [06-5 · Thèmes personnalisés](../../06-Configuration/05-Custom-Themes/README/README.fr.md). Id des thèmes intégrés : `tower`, `rose`, `candy`, `mirror`, `midnight`.

## Traductions

| Quoi | Où | Langues |
|---|---|---|
| Interface (menus, HUD, messages) | `web/i18n/*.json` — 306 clés, générées à partir de `tools/themes/ui_keys.py` | les six |
| Texte de l'histoire des thèmes | `data/themes/*/theme.json` (généré) | coréen et anglais dans la v0.1.0 ; les autres se replient sur l'anglais |
| Documentation | `README/`, `docs/**/README/`, `CHANGELOG/`, `.github/issue-guide/` | les six |

Ajouter des traductions de thèmes : quand vous lancez `gen.py`, le générateur remplit ja / zh-CN / es / fr à partir des fichiers `tools/themes/i18n/<lang>.json` (clé = les 10 premiers chiffres hexadécimaux du SHA-1 de la phrase anglaise ; aucun n'existe encore). Les pull requests sont les bienvenues : voir [CONTRIBUTING](../../../.github/CONTRIBUTING.md).

## Fichiers de release

| Release | Fichier | Contenu |
|---|---|---|
| 🎮 Play v0.1.0 (`play-v0.1.0`) | `OnceUponAnEscape-v0.1.0.exe` | application Windows (PyInstaller, un seul fichier) |
| | `ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip` | `once-upon-an-escape-standalone/` — Python ou Docker |
| | `SHA256SUMS.txt` | sommes de contrôle |
| ☸️ Kubernetes v0.1.0 (`k8s-v0.1.0`) | `ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip` | `once-upon-an-escape/` — scripts du cluster, manifeste, sources de l'image |
| | `SHA256SUMS.txt` | sommes de contrôle |

Les mêmes notes, zips et sommes de contrôle sont conservés dans [`release/v0.1.0/`](../../../release/v0.1.0/), avec une copie décompressée de chaque zip pour parcourir les fichiers un par un.

Vérifier un téléchargement :

```bash
sha256sum -c SHA256SUMS.txt --ignore-missing          # Linux / macOS
```

```powershell
Get-FileHash .\ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip -Algorithm SHA256   # Windows
```

## Versions utilisées

| Composant | Version |
|---|---|
| Debian | 13 (trixie) |
| Kubernetes (kubeadm, kubelet, kubectl) | 1.34 (testé en 1.34.13) |
| containerd | paquet Debian |
| Calico | v3.31.5 |
| MetalLB | v0.14.8 |
| Python (image) | 3.13-slim ; 3.10+ pour l'édition autonome |
| three.js | 0.170.0 |
| Ressources | Poly Haven, CC0 1.0 |

---

[↑ Documentation](../../README/README.fr.md)
