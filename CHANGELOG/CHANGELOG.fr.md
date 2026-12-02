# Journal des modifications

[English](CHANGELOG.md) | [한국어](CHANGELOG.ko.md) | [日本語](CHANGELOG.ja.md) | [简体中文](CHANGELOG.zh-CN.md) | [Español](CHANGELOG.es.md) | **Français**

Toutes les modifications notables sont listées ici. Le format suit [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/) et les versions suivent le [Versionnage sémantique](https://semver.org/lang/fr/). Chaque version est publiée en deux versions distribuées : **🎮 Play** (tag `play-vX.Y.Z`) et **☸️ Kubernetes** (tag `k8s-vX.Y.Z`).

## [Unreleased]

### Prévu

- Texte des histoires des thèmes en 日本語, 简体中文, Español et Français (les menus sont déjà traduits).
- Une application Windows signée.
- Plusieurs répliques du hall avec les sessions dans un stockage externe.
- D'autres thèmes.

## [0.1.0] - 2026-12-03 — Play v0.1.0 · Kubernetes v0.1.0

Première version publique. Liens : [🎮 Play v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0) · [☸️ Kubernetes v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/k8s-v0.1.0) · [édition web](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/)

### Ajouté — le jeu

- **Cinq thèmes de contes, quatre zones chacun** : *The Girl in the High Tower* (la fille de la tour), *The Castle of the Rose and the Beast* (le château de la rose et de la bête), *The Witch of the Candy House* (la sorcière de la maison en sucre, horreur), *The Queen in the Mirror* (la reine du miroir) et *The Midnight Ball* (le bal de minuit, finale avec un boss).
- **Histoire** : cinématiques d'ouverture, changements de scène entre les zones, 21 journaux et lettres, personnages à qui parler, choix avec conséquences, **trois fins par thème** (vraie / normale / mauvaise).
- **Portraits de l'interlocuteur** au-dessus du dialogue (vous à gauche, l'autre personnage à droite), historique des dialogues, passage avec résumé, mode automatique.
- **Mécanismes d'escape game** : cadenas à chiffres, à lettres et à directions ; boîtes à plusieurs étapes ; écriture en miroir ; trois miroirs pivotants qui renvoient un rayon de lumière ; écriture UV ; combinaison d'objets (`Tab`) ; clés et outils ; un combat final à symboles.
- **Téléphone d'indices** avec des codes imprimés sur les indices (2 niveaux chacun, 3 indices par partie), option **aide aux cadenas**, symboles indice ↔ cadenas.
- **Visionneuse 3D** : faites tourner les petits objets pour trouver des indices au dos.
- **Rendu photoréaliste** : modèles photoscannés CC0, textures PBR et éclairage HDRI de Poly Haven, ombres en temps réel, occlusion ambiante, contour de surbrillance, bloom, SMAA, particules de poussière, ambiance sonore et effets créés avec WebAudio.
- **Animations** : cadenas, portes, tiroirs, boîtes, objets qui volent vers l'inventaire, zoom de mise au point, lumières qui vacillent et secousses de caméra lors des événements.
- **Progression** : profils par pseudo, pièces, notes S–F, meilleurs records, classements et **23 succès** avec titres et cosmétiques.
- **Personnalisation du personnage** : peau, coiffure et couleur des cheveux, couleur des yeux, tenue, gants, couleur de la lanterne et titre, avec un aperçu 3D qui tourne.
- **Boutique** : passes d'indice, sabliers, loupe, lampe UV, carte du thème, passes de thème et cosmétiques.
- **Tutoriel** (7 étapes) à la première partie et **aide** avec `F1`.
- **Coopération** jusqu'à quatre joueurs avec un code de 4 lettres ; inventaire, minuteur et cadenas partagés ; vos coéquipiers sont visibles dans la salle.
- **Six langues d'interface** : English, 한국어, 日本語, 简体中文, Español, Français.

### Ajouté — Kubernetes et Docker

- **Un Pod de salle par réservation** : le hall crée un Pod privé dans `escape-rooms` via l'API Kubernetes, attend sa sonde de disponibilité, lui transmet les actions de jeu et le supprime quand le dernier joueur part.
- Placement sur les nœuds étiquetés `escape.io/image=ready`, réparti par anti-affinité de Pods, autorisé sur le plan de contrôle par tolérance.
- RBAC au moindre privilège : la ServiceAccount du hall ne peut gérer que les Pods de `escape-rooms`.
- Bascule automatique vers des salles en mémoire quand les Pods sont désactivés (`ESCAPE_SESSION_PODS=0`), quand la limite `ESCAPE_MAX_ROOMS` est atteinte ou quand un Pod échoue.
- Trois filets de sécurité pour le nettoyage : minuteur du jeu, thread de nettoyage, `activeDeadlineSeconds`.
- Thèmes personnalisés depuis la ConfigMap `escape-custom-themes`, transmis entiers aux Pods de salle ; thème d'exemple `examples/custom-theme/lantern.json`.
- Tableau des salles dans le hall : salles en cours avec leur nœud et leur IP de Pod.
- `cluster/01–06` : scripts pour monter un cluster kubeadm à trois nœuds sur VMware Workstation (Debian 13, containerd, Kubernetes 1.34, Calico v3.31.5, MetalLB v0.14.8) et une application de test.
- `scripts/build-and-deploy.sh` : construire avec Podman, importer dans containerd, copier sur les workers (`DISTRIBUTE=0` pour passer), étiqueter les nœuds, déployer, attendre.

### Ajouté — éditions et publication

- **Édition web** sur GitHub Pages : les règles tournent dans le navigateur (`offline.js`), la progression dans `localStorage`.
- **Application Windows** : un seul `.exe` (PyInstaller) qui télécharge les ressources au premier lancement et ouvre le navigateur.
- **Édition autonome** : `start.bat` / `start.sh` / `docker compose`.
- Documentation en six langues : démarrage, comment jouer, guide du jeu, concepts, architecture, configuration, sessions, dépannage avec captures d'écran, référence.
- Formulaires et guide des issues en six langues, politique de sécurité, guide de contribution.
- GitHub Actions : déploiement Pages, publication des deux éditions avec sommes de contrôle, contrôle de confidentialité.

### Modifié

- Le projet a commencé comme le prototype *ORBIT: Escape the Loop* (une salle par thème) et a été repensé en *ONCE UPON AN ESCAPE* avec des thèmes de contes et quatre zones chacun. Les noms sont passés de `orbit-*` à `escape-*`.
- Première personne pure : les mains ont été retirées et la lumière de la lanterne placée au-dessus de la tête.
- Les énigmes qui dépendaient de mots anglais utilisent désormais des chiffres ou des symboles, pour être résolues dans toutes les langues.
- Les scripts du cluster affichent de l'anglais (la console de la VM ne peut pas afficher le coréen).

### Corrigé

- Un mauvais choix pouvait bloquer l'accès à la vraie fin : les choix sans effet ne sont plus enregistrés, les choix définitifs portent 🔒 et chaque thème propose un dialogue qui annule le mauvais choix.
- Revenir de la zone 2 à la zone 1 laissait le joueur coincé dans le bureau : les points d'arrivée et la trappe ont été déplacés, et le déplacement sort désormais des chevauchements (`nearestFree`).
- Objets flottant au-dessus des meubles ; modèles dupliqués qui se chevauchaient.
- Mains et éblouissement de la lanterne beaucoup trop lumineux.
- Les gestionnaires clavier des fenêtres de cadenas fermées réagissaient encore ; les gestionnaires `Esc` s'empilaient.
- Quitter une partie coopérative la terminait pour tout le monde : seul le joueur qui part est désormais noté comme ayant abandonné.
- Le thread de nettoyage pouvait s'arrêter après une erreur.
- La journalisation des requêtes plantait avec certains codes de statut.
- Les étiquettes de Pod avec des pseudos non ASCII étaient refusées : l'étiquette du joueur est désormais un hachage.
- `COPY web/` écrasait l'index des ressources lors de la construction de l'image.
- `ValueError` causée par les variables de liens de services Kubernetes : `enableServiceLinks: false`.
- Pods bloqués en `ContainerCreating` sous Debian : `bin_dir` CNI de containerd réglé sur `/opt/cni/bin`.
- `apt update` échouait sur les VMs installées depuis l'ISO : sources `cdrom` désactivées et miroir ajouté.
- La fonction `glow` de la boîte à énigmes était masquée par une variable locale ; le matériau doré partagé ne change plus de couleur.

### Problèmes connus

- En 日本語, 简体中文, Español et Français, le texte des histoires des thèmes s'affiche en anglais.
- Le `.exe` n'est pas signé ; SmartScreen demande une confirmation une fois.
- Les parties en cours sont perdues si le hall redémarre (les sessions sont en mémoire).
- L'édition web n'a pas de mode coopératif.

[Unreleased]: https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/compare/play-v0.1.0...HEAD
[0.1.0]: https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0
