# Documentation

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | **Français**

[← Retour au README du projet](../../README/README.fr.md)

La documentation suit deux parcours. Choisissez le vôtre : inutile de lire les deux.

```mermaid
flowchart LR
  S([Commencez ici]) --> P{Que voulez-vous faire ?}
  P -- "Juste jouer" --> G1[01 Démarrage] --> G2[02 Comment jouer] --> G3[03 Guide du jeu]
  P -- "Le lancer sur Kubernetes / Docker" --> K1[04 Concepts] --> K2[05 Architecture] --> K3[06 Configuration] --> K4[07 Sessions]
  G3 -.-> T[08 Dépannage]
  K4 -.-> T
  T -.-> R[09 Référence]
```

## 🎮 Parcours A — Juste jouer

| | Section | Contenu |
|---|---|---|
| 1 | [01 · Démarrage](../01-Get-Started/README/README.fr.md) | Quelle édition choisir (web, `.exe` Windows, autonome), prérequis, installation, coop en LAN, emplacement des sauvegardes, mise à jour et désinstallation |
| 2 | [02 · Comment jouer](../02-How-to-Play/README/README.fr.md) | Commandes, l'écran, examiner, objets et combinaisons, tous les cadenas, téléphone d'indices, carnet, dialogues et choix, fins et notes, coop, le hall (boutique, personnage, succès, classement, paramètres) |
| 3 | [03 · Guide du jeu](../03-Game-Guide/README/README.fr.md) | L'univers et les cinq thèmes, leurs zones et personnages, comment la fin est décidée, les 23 succès, des indices sans spoiler et les solutions complètes (repliées) |

## ☸️ Parcours B — Kubernetes / Docker

| | Section | Contenu |
|---|---|---|
| 4 | [04 · Concepts](../04-Concepts/README/README.fr.md) | Théorie simple : conteneurs et VMs, images, Docker / Podman / containerd, les éléments de Kubernetes, Pod, Deployment, Service, Namespace, RBAC, CNI, LoadBalancer, étiquettes et affinité, sondes — et où le jeu utilise chacun |
| 5 | [05 · Architecture](../05-Architecture/README/README.fr.md) | Comment le jeu est construit : une image à deux rôles, hall et Pods de salle, flux des requêtes, synchro coop, moteur hors ligne de l'édition web, application Windows |
| 6 | [06 · Configuration](../06-Configuration/README/README.fr.md) | Pas à pas : monter le cluster → déployer le jeu → Pods de salle sur les workers → Docker / autonome → thèmes personnalisés → tous les réglages |
| 7 | [07 · Sessions](../07-Sessions/README/README.fr.md) | Une session de jeu de la réservation au nettoyage, le cycle de vie du Pod de salle, la coop, les sauvegardes — et le journal de développement du projet |

## 🧰 Pour tous

| | Section | Contenu |
|---|---|---|
| 8 | [08 · Dépannage](../08-Troubleshooting/README/README.fr.md) | Les vrais problèmes rencontrés en construisant et en jouant, avec captures et solutions |
| 9 | [09 · Référence](../09-Reference/README/README.fr.md) | Tous les scripts et fichiers du dépôt, l'API HTTP, le JSON des thèmes, les fichiers de version et sommes de contrôle |

## Téléchargements

| Version | Fichiers |
|---|---|
| [🎮 Play v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0) | [`OnceUponAnEscape-v0.1.0.exe`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe) · [`ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) · `SHA256SUMS.txt` |
| [☸️ Kubernetes v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/k8s-v0.1.0) | [`ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip) · `SHA256SUMS.txt` |
| 🌐 Édition web | https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/ |

Les mêmes fichiers sont aussi dans le dépôt, sous [`release/v0.1.0/`](../../release/v0.1.0/).

## Conventions

- Les commandes Kubernetes s'exécutent **en root sur `kube-cp`** sauf indication contraire.
- Les **cadres rouges** des captures montrent ce qu'il faut regarder.
- Les adresses `192.168.126.x` sont le sous-réseau NAT VMware de l'auteur. Remplacez-les par les vôtres — [comment vérifier](../06-Configuration/01-Cluster-Setup/README/README.fr.md#vérifiez-dabord-votre-sous-réseau).
- Lisez les encadrés **NOTE / TIP / IMPORTANT / WARNING** avant d'exécuter la commande qui les suit.
