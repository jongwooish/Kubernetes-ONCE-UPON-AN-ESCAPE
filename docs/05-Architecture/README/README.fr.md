# 05 · Architecture

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | **Français**

[← Documentation](../../README/README.fr.md) · Précédent : [04 · Concepts](../../04-Concepts/README/README.fr.md) · Suivant : [06 · Configuration →](../../06-Configuration/README/README.fr.md)

Comment le jeu est assemblé : le serveur, le client navigateur, le moteur de thèmes, et comment le même code tourne dans quatre éditions.

## Sommaire

1. [Objectifs de conception](#1-objectifs-de-conception)
2. [Un seul code source, quatre éditions](#2-un-seul-code-source-quatre-éditions)
3. [L'édition Kubernetes](#3-lédition-kubernetes)
4. [Modules du serveur](#4-modules-du-serveur)
5. [Modules du client navigateur](#5-modules-du-client-navigateur)
6. [Ce qui se passe quand vous ouvrez un cadenas](#6-ce-qui-se-passe-quand-vous-ouvrez-un-cadenas)
7. [Réserver un thème](#7-réserver-un-thème)
8. [Synchronisation en coopération](#8-synchronisation-en-coopération)
9. [Le moteur de thèmes](#9-le-moteur-de-thèmes)
10. [Garder les réponses secrètes](#10-garder-les-réponses-secrètes)
11. [Pipeline graphique](#11-pipeline-graphique)
12. [Le moteur hors ligne de l'édition web](#12-le-moteur-hors-ligne-de-lédition-web)
13. [L'application Windows](#13-lapplication-windows)
14. [Pipeline de build et de publication](#14-pipeline-de-build-et-de-publication)

---

## 1. Objectifs de conception

| Objectif | Décision |
|---|---|
| Facile à lancer partout | **uniquement la bibliothèque standard** de Python : pas de `pip install`, pas de framework |
| Une vraie charge de travail Kubernetes | chaque réservation crée et supprime un **vrai Pod** via l'API Kubernetes |
| Des énigmes équitables | les réponses sont **vérifiées sur le serveur** ; le navigateur ne les reçoit jamais |
| Joli mais léger | le rendu 3D se fait **dans le navigateur** (three.js) ; le serveur ne fait que vérifier les règles |
| Le même jeu partout | un seul moteur de règles (`server/run.py`) utilisé par le lobby, les Pods de salle, l'édition autonome et l'application Windows ; un portage JavaScript fidèle pour l'édition web |
| Du contenu sans code | les thèmes sont des **données JSON** ; on peut ajouter un thème avec une ConfigMap |

## 2. Un seul code source, quatre éditions

```mermaid
flowchart TB
  subgraph CODE["Même dépôt"]
    S[server/*.py<br>règles + HTTP]
    W[web/<br>client three.js]
    D[data/themes/*.json]
  end
  CODE --> K8S["☸️ Kubernetes<br>Pod du lobby + Pods de salle"]
  CODE --> SA["🐍 Autonome<br>un seul processus Python"]
  CODE --> EXE["🪟 Application Windows<br>.exe PyInstaller"]
  CODE --> WEB["🌐 Édition web<br>GitHub Pages, sans serveur"]
```

| | Où tournent les règles | Où vivent les salles | Sauvegardes | Coopération |
|---|---|---|---|---|
| ☸️ Kubernetes | Pod du lobby + **un Pod de salle par réservation** | namespace `escape-rooms` | hostPath `/var/lib/escape` sur `kube-cp` | ✅ |
| 🐍 Autonome | un seul processus Python | en mémoire (`ESCAPE_SESSION_PODS=0`) | `.save/` ou `./save/` | ✅ |
| 🪟 Application Windows | un seul processus Python dans le `.exe` | en mémoire | `%LOCALAPPDATA%\OnceUponAnEscape\save` | ✅ |
| 🌐 Web | le navigateur (`web/js/offline.js`) | dans la page | `localStorage` | — |

Le passage entre « Pod de salle » et « en mémoire » tient à une seule variable d'environnement. Si la création d'un Pod échoue (ou si la limite `ESCAPE_MAX_ROOMS` est atteinte), le lobby **se replie automatiquement sur une salle en mémoire**, si bien qu'aucun joueur n'est jamais refusé.

## 3. L'édition Kubernetes

```mermaid
flowchart LR
  B([Navigateur]) -->|http://192.168.126.100| LB[IP MetalLB]
  LB --> SVC[Service escape :80]
  SVC --> L["Pod escape-lobby :8080<br>ESCAPE_MODE=lobby<br>web · boutique · réservation · profils"]
  L -->|kubectl apply / wait / delete| API[(API Kubernetes)]
  API --> R1["room-tower-a1b2c3<br>ESCAPE_MODE=room"]
  API --> R2["room-mirror-d4e5f6<br>ESCAPE_MODE=room"]
  L -->|POST /room/&lt;action&gt;| R1
  L -->|POST /room/&lt;action&gt;| R2
  L --- P[(/save<br>players/*.json)]
```

- Le **lobby** sert le client web, conserve les profils des joueurs, vend les articles de la boutique et détient la liste des sessions actives.
- Un **Pod de salle** fait tourner exactement un `Run` (un thème, une partie) et rien d'autre. Il n'a ni disque ni Service.
- Le navigateur ne parle jamais qu'au lobby. Le lobby transmet les actions de jeu au bon Pod de salle grâce à son IP de Pod.

## 4. Modules du serveur

Tout se trouve dans [`server/`](../../../server/) : environ 1 300 lignes de Python.

| Fichier | Rôle |
|---|---|
| `main.py` | Serveur HTTP (`ThreadingHTTPServer`). Sert `web/`, route `/api/*` en mode lobby et `/room/*` en mode salle, sert `/assets/` depuis `ESCAPE_ASSET_DIR` quand elle est définie |
| `sessions.py` | Réservations. Crée les Pods de salle (`_pod_manifest`, `_start_pod`), transmet les actions (`action` → `_room_call`), gère les codes de coopération, termine les sessions, fait tourner en arrière-plan un **reaper** qui supprime les sessions oubliées, et gère le tableau des salles (`rooms`) |
| `run.py` | **Le moteur de règles.** Un `Run` = une partie : inventaire, cadenas ouverts, flags, bascules, indices, archives, dialogues, choix, boss, fins, positions en coopération, compteur `rev`. `dispatch(action, body)` associe les actions HTTP aux méthodes |
| `store.py` | Profils des joueurs (un JSON par pseudo) : clés d'or, boutique, cosmétiques, déblocages, records, fins, archives, notes, classement |
| `achievements.py` | 23 succès : une fonction `check(profile, context)` et une récompense pour chacun |
| `themes.py` | Charge `data/themes/*/theme.json` et les thèmes personnalisés de `/extra-themes` ; `public()` retire tout ce qui est secret avant d'envoyer un thème au navigateur |

## 5. Modules du client navigateur

Tout se trouve dans [`web/js/`](../../../web/js/) : des modules ES, sans étape de build. three.js 0.170 vient d'un CDN via une import map dans `index.html`.

| Fichier | Rôle |
|---|---|
| `main.js` | Boucle de jeu et liant : connexion → lobby → salle, entrées, minuteurs, polling en coopération, application des résultats du serveur |
| `api.js` | Enveloppe de `fetch` avec l'en-tête `X-Player` ; bascule sur `offline.js` dans l'édition web |
| `offline.js` | Portage JavaScript de `run.py` + `store.py` + `achievements.py` pour l'édition web |
| `world.js` | Scène three.js : salles, lumières, HDRI, post-traitement, collisions, portes, caméra, autres joueurs |
| `props.js` | Construit chaque objet (bureau, coffre, miroir …) à partir de modèles glTF ou de formes intégrées, plus les animations |
| `assets.js` / `materials.js` | Charge les modèles Poly Haven téléchargés, les textures PBR et les HDRI ; se replie sur des matériaux procéduraux |
| `avatar.js` | Personnage 3D pour l'aperçu et pour les partenaires de coopération |
| `hud.js` | Fenêtres en jeu : examen, visionneuse d'objets 3D, cadenas, téléphone à indices, carnet, notifications |
| `screens.js` | Titre, connexion, onglets du lobby, boutique, personnage, succès, classement, paramètres, tutoriel, résultats |
| `story.js` / `portraits.js` | Cinématiques et dialogues avec portraits des personnages (SVG) |
| `posters.js` | Affiches illustrées des thèmes |
| `sfx.js` | Effets sonores et ambiance des salles créés avec WebAudio (aucun fichier audio) |
| `i18n.js` / `settings.js` | Textes en six langues issus de `web/i18n/*.json` ; paramètres dans `localStorage` |

## 6. Ce qui se passe quand vous ouvrez un cadenas

```mermaid
sequenceDiagram
  autonumber
  participant B as Navigateur (main.js)
  participant L as Lobby (sessions.action)
  participant R as Pod de salle (run.Run)
  B->>L: POST /api/run/unlock {obj:"chest", code:"0820"}<br>X-Player: <votre id>
  L->>L: trouver votre session → IP du Pod
  L->>R: POST http://10.244.1.23:8080/room/unlock
  R->>R: normaliser le code, le comparer à la réponse
  R-->>L: {ok:true, effects:[{open:"chest"}, {reveal:"letter"}], state:{…, rev:42}}
  L-->>B: même JSON
  B->>B: jouer l'animation d'ouverture, afficher le nouvel objet, mettre à jour le HUD
```

- La réponse reste dans le Pod de salle. Le navigateur apprend seulement *si* le code était juste.
- Chaque action réussie renvoie **tout le nouvel état** et incrémente `rev`.

## 7. Réserver un thème

```mermaid
sequenceDiagram
  autonumber
  participant B as Navigateur
  participant L as Lobby
  participant K as API Kubernetes
  participant R as Nouveau Pod de salle
  B->>L: POST /api/book {theme:"tower", use:{hourglass:1}}
  L->>L: thème débloqué ? salles < ESCAPE_MAX_ROOMS ?
  L->>K: kubectl apply (Pod room-tower-xxxxxx)
  K->>R: planifier sur un nœud avec escape.io/image=ready, démarrer le conteneur
  L->>K: kubectl wait --for=condition=Ready (≤ 90 s)
  R-->>K: readiness /room/health OK
  L->>K: obtenir l'IP du Pod
  L-->>B: {ok, session:{mode:"pod", pod, node, code:"KQ7M"}, state}
  Note over B,R: … partie en cours …
  B->>L: POST /api/finish
  L->>R: état final
  L->>L: store.finish → clés d'or, note, fin, succès
  L->>K: kubectl delete pod (sans attendre)
```

Le cycle de vie complet, y compris les délais dépassés, le reaper et les départs en coopération, se trouve dans [07 · Sessions](../../07-Sessions/README/README.fr.md).

## 8. Synchronisation en coopération

La coopération utilise le **polling**, et non les WebSockets, pour rester dans la bibliothèque standard.

| Minuteur | Intervalle | Requête | Rôle |
|---|---|---|---|
| `tick` | 250 ms | (local) | affichage du chrono, invites |
| `sendPos` | 300 ms | `POST /api/run/pos` | envoyer ma position, recevoir celles des partenaires, `rev`, statut, temps restant |
| `sync` | 5 s | `POST /api/run/state` | état complet, comme filet de sécurité |

Quand `pos` renvoie un **`rev` différent**, le client récupère aussitôt l'état complet. Ainsi, quand un partenaire ouvre un cadenas, tout le monde le voit en environ 0,3 seconde. Les partenaires qui n'ont pas envoyé de position depuis 6 secondes disparaissent de la vue.

Tous les membres d'un groupe partagent **un seul `Run`** (dans un seul Pod de salle). Partir n'enregistre qu'un *abandon* pour ce joueur ; le Pod est supprimé quand le dernier membre part.

## 9. Le moteur de thèmes

Un thème est un fichier JSON ([`data/themes/<id>/theme.json`](../../../data/themes/)) généré par [`tools/themes/`](../../../tools/themes/). Ses parties principales :

| Clé | Contenu |
|---|---|
| `title`, `tagline`, `story`, `genre`, `difficulty`, `fear`, `activity`, `minutes`, `unlock`, `ticket_price` | informations de la carte |
| `zones`, `rooms`, `spawn`, `palette`, `decor` | les quatre zones, leur taille et leur apparence |
| `objects` | tout ce que vous pouvez examiner : `inspect`, `take`, `lock` (ou `lock.stages`), `use`, `talk`, `toggle`, `hidden` |
| `items`, `combos` | objets d'inventaire et recettes A + B → C |
| `toggle_groups` | mécanismes résolus par une combinaison d'objets tournés |
| `speakers`, `intro`, `scenes`, `diaries`, `endings` | histoire : portraits, cinématiques, archives, fins avec `needs` |
| `hints` | code d'indice → liste de niveaux d'indice |
| `solution`, `expect_ending` | le chemin de solution complet, utilisé par les tests automatisés |

Ce qui se produit s'écrit sous forme de liste d'**effets** :

| Effet | Signification |
|---|---|
| `open` / `anim` | ouvrir un objet / jouer son animation |
| `reveal` / `remove` | faire apparaître un objet caché / en retirer un |
| `give` | mettre un objet dans l'inventaire |
| `flag` / `unflag` | poser ou retirer un flag d'histoire (choix, fins) |
| `msg` | afficher un message |
| `scene` / `event` | jouer une cinématique / enregistrer un événement pour les succès |
| `goto` | déplacer le joueur (nouvelle zone) |
| `fx` | son, lumière qui vacille, tremblement de caméra |
| `boss` | lancer un combat de boss |
| `escape` | la sortie : termine la partie et décide de la fin |

Un dialogue (`talk`) est une liste de nœuds. Le moteur choisit le nœud le plus avancé dont les `needs` sont remplis. Un choix n'est enregistré que s'il a des effets : c'est ce qui permet de répéter *"Not yet…"* et aux **dialogues de rachat** (`unflag`) d'annuler un mauvais choix.

`tools/themes/test_v2.py` joue la `solution` de chaque thème à travers le vrai moteur et vérifie que la fin attendue est atteinte ; `check_space.py` vérifie qu'aucun objet ni point d'apparition ne chevauche un meuble.

## 10. Garder les réponses secrètes

Avant qu'un thème soit envoyé au navigateur, `themes.public()` retire :

- chaque `answer` de cadenas (y compris dans `stages`) et les effets `on_stage`,
- `hints`, `solution`, les solutions de `toggle_groups`,
- les **effets** des scènes et des dialogues (le navigateur voit le texte, pas ce qu'il débloquera).

Le navigateur interroge le serveur pour tout. Dans l'édition web, les règles tournent dans le navigateur par conception, donc un joueur déterminé pourrait lire les données : cette édition est faite pour la commodité, pas pour la compétition.

## 11. Pipeline graphique

```mermaid
flowchart LR
  A[Poly Haven CC0<br>modèles · textures · HDRI] -->|scripts/fetch_assets.py| I[web/assets/ph/*<br>+ index.json]
  I --> G[GLTFLoader / RGBELoader]
  G --> S[scène three.js<br>matériaux PBR, ombres]
  S --> P[EffectComposer]
  P --> P1[GTAO<br>occlusion ambiante]
  P1 --> P2[Outline<br>surbrillance]
  P2 --> P3[UnrealBloom<br>halo lumineux]
  P3 --> P4[SMAA<br>anticrénelage]
  P4 --> O[Écran]
```

- `fetch_assets.py` lit [`web/assets/manifest.json`](../../../web/assets/manifest.json) : 61 modèles (1k), 16 textures (2k), 8 HDRI (1k). Il écrit `index.json` avec des URL **relatives**, si bien que les mêmes fichiers fonctionnent sous `/`, sous un sous-chemin GitHub Pages et depuis le `.exe`.
- Les objets sont posés sur les surfaces par lancer de rayons : les livres reposent sur les tables au lieu de flotter.
- La **Qualité graphique** active ou non les parties coûteuses : *Basse* = bloom seulement, *Moyenne* = + contour doré sur l'objet visé et SMAA, *Haute (réaliste)* = + occlusion ambiante (GTAO) et ombres douces en temps réel.
- Des ressources manquantes ne bloquent jamais le jeu : chaque accessoire a une forme de secours intégrée.

## 12. Le moteur hors ligne de l'édition web

`tools/build_static.py` copie `web/`, écrit les données des thèmes sous forme de `data/themes/<id>.json` plus `index.json`, et définit `window.ESCAPE_STATIC = true`. Dans ce mode, `api.js` envoie chaque appel à `offlineCall()` dans `offline.js`, qui implémente les mêmes règles que le serveur Python et stocke les profils dans `localStorage`.

Un test Node.js joue les cinq thèmes à travers `offline.js` et compare les clés d'or, les notes et les fins avec le serveur Python : les deux donnent les mêmes résultats.

## 13. L'application Windows

[`desktop/launcher.py`](../../../desktop/launcher.py), empaqueté par PyInstaller en un seul `.exe` :

1. Définit `ESCAPE_SAVE_DIR` et `ESCAPE_ASSET_DIR` sur `%LOCALAPPDATA%\OnceUponAnEscape\…`, et `ESCAPE_SESSION_PODS=0`.
2. Au premier démarrage, lance `fetch_assets.py` pour télécharger les ressources 3D dans ce dossier.
3. Cherche un port libre à partir de 8080 et démarre `server.main`.
4. Ouvre le navigateur par défaut.

## 14. Pipeline de build et de publication

| Workflow | Déclencheur | Ce qu'il fait |
|---|---|---|
| [`pages.yml`](../../../.github/workflows/pages.yml) | push sur `main` | `tools/build_static.py` → déploie l'édition web sur GitHub Pages |
| [`release.yml`](../../../.github/workflows/release.yml) | tag `play-v*` | construit le `.exe` sous Windows + le zip autonome → release **🎮 Play** avec `RELEASE_NOTES_PLAY.md` et `SHA256SUMS.txt` |
| [`release.yml`](../../../.github/workflows/release.yml) | tag `k8s-v*` | construit le zip Kubernetes → release **☸️ Kubernetes** avec `RELEASE_NOTES_K8S.md` et `SHA256SUMS.txt` |
| [`privacy-check.yml`](../../../.github/workflows/privacy-check.yml) | push sur `main` / PR | échoue si des clés, des jetons ou des chemins privés sont commités |

`tools/build_release.py` construit les deux zips avec un seul dossier racine chacun (`once-upon-an-escape/` et `once-upon-an-escape-standalone/`) et sans zip imbriqué.

---

Suivant : [06 · Configuration →](../../06-Configuration/README/README.fr.md)
