<div align="center">

# Kubernetes: ONCE UPON AN ESCAPE

**Cinq contes. Cinq salles verrouillées. Un Pod Kubernetes privé pour chaque joueur.**

Un escape game 3D à la première personne dans votre navigateur, avec un vrai projet Kubernetes à explorer derrière.

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | **Français**

![Release](https://img.shields.io/github/v/release/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE?style=for-the-badge&color=e8c77a) ![Kubernetes](https://img.shields.io/badge/Kubernetes-1.34-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white) ![Docker](https://img.shields.io/badge/Docker%20%2F%20Podman-2496ED?style=for-the-badge&logo=docker&logoColor=white) ![three.js](https://img.shields.io/badge/three.js-r170-000000?style=for-the-badge&logo=threedotjs&logoColor=white) ![Python](https://img.shields.io/badge/Python-stdlib%20only-3776AB?style=for-the-badge&logo=python&logoColor=white) ![Languages](https://img.shields.io/badge/UI-6%20languages-8A2BE2?style=for-the-badge) [![License: MIT](https://img.shields.io/badge/License-MIT-2ea44f?style=for-the-badge)](../LICENSE)

[▶ Jouer dans le navigateur](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/) · [Téléchargements](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases) · [Documentation](../docs/README/README.fr.md) · [Modifications](../CHANGELOG/CHANGELOG.fr.md) · [Signaler un problème](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)

[![Play in browser](https://img.shields.io/badge/▶_Jouer_dans_le_navigateur-sans_installation-e8c77a?style=for-the-badge)](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/) [![Download for Windows](https://img.shields.io/badge/⬇_Windows_.exe-Play_v0.1.0-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe) [![Kubernetes edition](https://img.shields.io/badge/☸_Kubernetes_zip-k8s_v0.1.0-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white)](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip)

<img src="../docs/images/title.jpg" width="880" alt="Écran titre">

</div>

> 💬 **Un bug, un blocage ou une idée ?** [Ouvrez une issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose) — dans n'importe laquelle des 6 langues. Voir [Signaler un problème](#signaler-un-problème).

## Sommaire

- [Choisir comment jouer](#choisir-comment-jouer)
- [🎮 Juste jouer](#-juste-jouer)
- [☸️ Le lancer sur Kubernetes / Docker](#️-le-lancer-sur-kubernetes--docker)
- [Au programme](#au-programme)
- [Architecture](#architecture)
- [Captures d'écran](#captures-décran)
- [Documentation](#documentation)
- [Structure du projet](#structure-du-projet)
- [Signaler un problème](#signaler-un-problème)
- [Feuille de route](#feuille-de-route)
- [Crédits et licence](#crédits-et-licence)
- [Auteur](#auteur)

---

## Choisir comment jouer

| Je veux… | Utiliser | Prérequis |
|---|---|---|
| **Jouer tout de suite** | [▶ Édition web](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/) | Un navigateur. Rien à installer |
| Jouer sous Windows en double-cliquant | [⬇ `OnceUponAnEscape-v0.1.0.exe`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe) | Windows 10/11 (64 bits) |
| Jouer avec des amis sur le même Wi-Fi | l'application Windows, ou [⬇ `…-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) | application Windows, Python 3.10+ **ou** Docker |
| Apprendre Kubernetes avec une vraie charge | [⬇ `…-k8s.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip) | Un cluster kubeadm (guide inclus) |

L'histoire, les énigmes, les fins et les succès sont les mêmes partout. Seul change *l'endroit où tournent les salles*. Dans toutes les éditions, le navigateur a besoin d'internet (three.js et les polices viennent d'un CDN).

Tous les fichiers et sommes de contrôle : [🎮 Play v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0) · [☸️ Kubernetes v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/k8s-v0.1.0)

## 🎮 Juste jouer

**1. Édition web (recommandée)** — ouvrez **https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/** et cliquez sur *Entrer*.
Votre progression est enregistrée dans ce navigateur. L'édition web n'a pas de coop.

**2. Application Windows** — [téléchargez `OnceUponAnEscape-v0.1.0.exe`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe) et double-cliquez. Pas de Python, pas de Docker, pas d'installation : un seul fichier.
Le premier lancement télécharge les ressources 3D (quelques minutes), puis votre navigateur s'ouvre tout seul. Windows peut afficher *« Windows a protégé votre ordinateur »* car le fichier n'est pas signé : cliquez sur **Informations complémentaires → Exécuter quand même**.

**3. Autonome (Linux / macOS / Docker)** — décompressez [`ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip), puis :

```bash
start.bat                         # Windows (double-clic)
./start.sh                        # Linux / macOS
docker compose up -d --build      # ou avec Docker / Podman
```

Vos amis ouvrent `http://<IP-de-votre-PC>:8080/` et saisissent le **code à 4 lettres** affiché en haut à droite de votre salle.

Commandes : `WASD` se déplacer · `Shift` courir · `E`/clic examiner · `1–8` tenir un objet · `Tab` combiner · `H` téléphone à indices · `J` carnet · `F1` aide · `Esc` pause.
Guide complet : [docs/02-How-to-Play](../docs/02-How-to-Play/README/README.fr.md) · Indices sans spoiler : [docs/03-Game-Guide](../docs/03-Game-Guide/README/README.fr.md)

## ☸️ Le lancer sur Kubernetes / Docker

Chaque fois qu'un joueur réserve un thème, le hall demande à Kubernetes un **Pod de salle privé** pour ce joueur (ou ce groupe) et le supprime à la fin de la partie.

```bash
# sur le nœud du plan de contrôle (kube-cp), en root
unzip ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip && cd once-upon-an-escape     # téléchargement : version k8s-v0.1.0
sed -i 's/\r$//' scripts/*.sh                 # seulement si les fichiers sont passés par Windows
./scripts/build-and-deploy.sh                  # DISTRIBUTE=0 garde toutes les salles sur kube-cp
# → ouvrez http://192.168.126.100/
```

| Étape | Guide |
|---|---|
| 0. Nouveau avec les conteneurs ou Kubernetes ? Commencez par la théorie simple | [04 · Concepts](../docs/04-Concepts/README/README.fr.md) · [05 · Architecture](../docs/05-Architecture/README/README.fr.md) |
| 1. Monter un cluster kubeadm à 3 nœuds sur VMware (Debian 13, Calico, MetalLB) | [01-Cluster-Setup](../docs/06-Configuration/01-Cluster-Setup/README/README.fr.md) |
| 2. Construire l'image et déployer le jeu | [02-Deploy-Game](../docs/06-Configuration/02-Deploy-Game/README/README.fr.md) |
| 3. Pods de salle sur les workers, coop, limites, thèmes personnalisés | [03-Rooms-and-Scaling](../docs/06-Configuration/03-Rooms-and-Scaling/README/README.fr.md) |
| Fonctionnement des sessions et des Pods de salle | [07-Sessions](../docs/07-Sessions/README/README.fr.md) |

> [!IMPORTANT]
> `192.168.126.0/24` (et `192.168.126.100` pour le jeu) est **le sous-réseau NAT VMware de l'auteur**. Le vôtre est sans doute différent : lisez d'abord [01-Cluster-Setup](../docs/06-Configuration/01-Cluster-Setup/README/README.fr.md#vérifiez-dabord-votre-sous-réseau).

## Au programme

- **5 thèmes × 4 zones** — The Girl in the High Tower · The Castle of the Rose and the Beast · The Witch of the Candy House (horreur) · The Queen in the Mirror · The Midnight Ball (combat final)
- **Histoire** — portraits de l'interlocuteur dans chaque dialogue, journaux et lettres à collectionner, choix avec conséquences, **3 fins par thème** (vraie / normale / mauvaise). Un mauvais choix peut toujours être réparé
- **Vrais mécanismes d'escape game** — cadenas à chiffres, à lettres et à directions, boîtes à plusieurs étapes, écriture UV, miroirs pivotants, combinaison d'objets, téléphone d'indices à codes, symboles indice ↔ cadenas
- **Rendu et ambiance** — meubles photoscannés CC0, matériaux PBR et éclairage HDRI de Poly Haven, ombres en temps réel, occlusion ambiante, poussière, ambiance sonore et effets
- **Progression** — profils par pseudo, 23 succès et titres, personnalisation avec aperçu 3D, boutique, classements
- **Coop** — jusqu'à 4 joueurs dans le même Pod de salle grâce à un code
- **6 langues** — English, 한국어, 日本語, 简体中文, Español, Français (texte des thèmes en v0.1.0 : coréen et anglais)

## Architecture

```mermaid
flowchart LR
  B([Navigateur]) -->|192.168.126.100| LB[MetalLB<br>LoadBalancer]
  LB --> L[escape-lobby Pod<br>escape-system]
  L -->|kubectl apply / delete| K[(API Kubernetes)]
  K --> R1[room-tower-xxxx Pod<br>escape-rooms]
  K --> R2[room-rose-yyyy Pod<br>escape-rooms]
  L -->|proxy /room/*| R1
  L -->|proxy /room/*| R2
  L --- S[(hostPath<br>/var/lib/escape)]
```

- **Une image, deux rôles** — `ESCAPE_MODE=lobby` (web, boutique, réservation) ou `ESCAPE_MODE=room` (un thème, une partie).
- **Les réponses n'atteignent jamais le navigateur** — cadenas, indices et fins sont vérifiés sur le serveur.
- **Pas de Kubernetes ? Aucun problème** — avec `ESCAPE_SESSION_PODS=0`, les salles tournent dans le même processus (éditions autonome et Windows) ; l'édition web exécute les mêmes règles dans le navigateur.

## Captures d'écran

| Hall | Histoire |
|---|---|
| <img src="../docs/images/lobby-themes.jpg" width="430"> | <img src="../docs/images/intro-portraits.jpg" width="430"> |

D'autres dans [docs/02-How-to-Play](../docs/02-How-to-Play/README/README.fr.md).

## Documentation

| | |
|---|---|
| [01 · Démarrage](../docs/01-Get-Started/README/README.fr.md) | Choisir une édition, installer, coop en LAN, sauvegardes |
| [02 · Comment jouer](../docs/02-How-to-Play/README/README.fr.md) | Commandes, objets, cadenas, indices, dialogues, fins, coop, hall |
| [03 · Guide du jeu](../docs/03-Game-Guide/README/README.fr.md) | Thèmes, personnages, fins, succès, indices, solutions |
| [04 · Concepts](../docs/04-Concepts/README/README.fr.md) | Théorie simple : conteneurs, images, objets Kubernetes, CNI, LoadBalancer |
| [05 · Architecture](../docs/05-Architecture/README/README.fr.md) | Hall et Pods de salle, flux des requêtes, synchro coop, moteur hors ligne |
| [06 · Configuration](../docs/06-Configuration/README/README.fr.md) | Cluster → déploiement → montée en charge → Docker → thèmes perso → réglages |
| [07 · Sessions](../docs/07-Sessions/README/README.fr.md) | Une session de jeu de la réservation au nettoyage, et le journal de développement |
| [08 · Dépannage](../docs/08-Troubleshooting/README/README.fr.md) | Vrais problèmes rencontrés en le construisant, avec captures |
| [09 · Référence](../docs/09-Reference/README/README.fr.md) | Scripts et fichiers, API HTTP, JSON des thèmes, fichiers de version |

## Structure du projet

```text
Kubernetes-ONCE-UPON-AN-ESCAPE/
├── server/        ← serveur du jeu (bibliothèque standard Python uniquement) : hall, salles, sessions, boutique, succès
├── web/           ← client navigateur : moteur three.js, interface, textes en 6 langues, moteur hors ligne de l'édition web
├── data/themes/   ← les 5 thèmes (générés par tools/themes)
├── k8s/           ← escape.yaml : espaces de noms, RBAC, Deployment du hall, Service LoadBalancer
├── cluster/       ← scripts 01–06 pour monter le cluster kubeadm
├── scripts/       ← build-and-deploy.sh, fetch_assets.py (ressources CC0 de Poly Haven)
├── standalone/    ← start.bat / start.sh / docker-compose.yml de l'édition autonome
├── desktop/       ← lanceur .exe Windows (PyInstaller)
├── examples/      ← un thème personnalisé d'exemple
├── tools/         ← constructeurs web et version, générateur de thèmes et tests
├── release/       ← zips v0.1.0, fichiers décompressés et sommes de contrôle
├── docs/          ← documentation en 6 langues
├── CHANGELOG/     ← journal des modifications en 6 langues
└── .github/       ← formulaires et guide des issues, workflows Pages / version / confidentialité
```

## Signaler un problème

1. Lisez le [guide des issues](../.github/issue-guide/ISSUE_GUIDE.fr.md) (2 minutes, 6 langues).
2. Consultez [08-Troubleshooting](../docs/08-Troubleshooting/README/README.fr.md) et les [issues existantes](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues).
3. Cliquez sur **[New issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)** et choisissez un formulaire :

| Si… | Formulaire |
|---|---|
| Quelque chose ne marche plus en jouant (écran, commandes, sauvegarde) | 🐞 Game bug |
| Une énigme est impossible, ou l'histoire / la fin semble fausse | 🧩 Puzzle or story problem |
| Construction, déploiement, Pods de salle, cluster, Docker ou application Windows | ☸️ Install / Kubernetes / Docker problem |
| Une idée, un nouveau thème, une traduction | 💡 Idea or translation |

Indiquez l'édition (Web / Windows / Autonome / Kubernetes), la version, ce que vous avez fait, ce que vous attendiez et ce qui s'est passé. **Retirez mots de passe, jetons et IP privées** avant de publier.

## Feuille de route

- Texte des thèmes en 日本語 / 简体中文 / Español / Français
- D'autres thèmes (le Petit Chaperon rouge, la Reine des neiges…)
- Un éditeur de thèmes dans le navigateur (les thèmes se chargent déjà depuis une ConfigMap)
- Chart Helm et HorizontalPodAutoscaler pour le hall

## Crédits et licence

- **Code et documentation : [licence MIT](../LICENSE)** © 2026 Jongwoo Yun. Les ressources tierces gardent leurs propres licences (ci-dessous).
- Histoires : contes de Grimm, Perrault et Beaumont (domaine public). Toutes les énigmes, dialogues et créations sont originaux.
- Ressources 3D : [Poly Haven](https://polyhaven.com) — CC0 1.0, téléchargées à la construction.
- Moteur : [three.js](https://threejs.org) — MIT. Polices : Cinzel, Cormorant Garamond (SIL OFL) via Google Fonts.

## Auteur

**Jongwoo Yun** — [@jongwooish](https://github.com/jongwooish)
Ingénierie réseau et systèmes · Voir aussi [SteamOS-Unattended](https://github.com/jongwooish/SteamOS-Unattended) et [Claude-Squeeze](https://github.com/jongwooish/Claude-Squeeze).
