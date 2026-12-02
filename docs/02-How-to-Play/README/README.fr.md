# 02 · Comment jouer

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | **Français**

[← Documentation](../../README/README.fr.md) · Précédent : [01 · Bien démarrer](../../01-Get-Started/README/README.fr.md) · Suivant : [03 · Guide du jeu →](../../03-Game-Guide/README/README.fr.md)

Tout ce qu'il faut savoir pour **jouer**, du premier clic jusqu'à l'écran de fin. Cette page ne contient aucune solution d'énigme.

## Sommaire

1. [Le but](#1-le-but)
2. [Vos cinq premières minutes](#2-vos-cinq-premières-minutes)
3. [Commandes](#3-commandes)
4. [Lire l'écran](#4-lire-lécran)
5. [Examiner les objets](#5-examiner-les-objets)
6. [Objets : prendre, tenir, utiliser](#6-objets--prendre-tenir-utiliser)
7. [Combiner des objets](#7-combiner-des-objets)
8. [Cadenas](#8-cadenas)
9. [Passer d'une zone à l'autre](#9-passer-dune-zone-à-lautre)
10. [Le téléphone à indices](#10-le-téléphone-à-indices)
11. [Journaux, lettres et carnet](#11-journaux-lettres-et-carnet)
12. [Personnages, dialogues et choix](#12-personnages-dialogues-et-choix)
13. [Fins](#13-fins)
14. [Temps, résultats et notes](#14-temps-résultats-et-notes)
15. [Coopération](#15-coopération)
16. [Le hall](#16-le-hall)
17. [Paramètres](#17-paramètres)
18. [Conseils de l'auteur](#18-conseils-de-lauteur)

---

## 1. Le but

Vous vous réveillez dans un conte de fées qui a mal tourné. Chaque thème est un bâtiment de **quatre zones** reliées par des portes verrouillées.
Fouillez les pièces, trouvez des indices, ouvrez les cadenas et atteignez la sortie **avant la fin du minuteur**.

En chemin, vous rencontrerez des personnages, lirez des journaux et ferez des choix. Ils ne vous empêchent pas de vous échapper, mais ils décident de **la fin** que vous verrez.

```mermaid
flowchart LR
  A[Zone 1] -- porte verrouillée --> B[Zone 2] -- porte verrouillée --> C[Zone 3] -- porte verrouillée --> D[Zone 4] --> E((Sortie))
```

## 2. Vos cinq premières minutes

1. Connectez-vous avec un pseudo. Les nouveaux joueurs reçoivent **200 pièces** et **1 pass indice gratuit**.
2. Ouvrez **Thèmes** et cliquez sur *The Girl in the High Tower* (La fille de la haute tour) — le thème pour débutants (40 minutes, difficulté ★★).
3. Lisez le briefing, laissez de côté les objets de boutique pour l'instant, et appuyez sur **Entrer**.
4. La première partie commence par un **tutoriel en 7 étapes**. Lisez-le une fois ; `F1` l'affiche de nouveau plus tard.
5. Cliquez une fois dans la vue du jeu pour que la souris contrôle la caméra.
6. Regardez autour de vous dans la première pièce et appuyez sur `E` sur tout ce qui est mis en évidence.

## 3. Commandes

| Touche | Action |
|---|---|
| Souris | Regarder autour (cliquez d'abord dans la vue) |
| `W` `A` `S` `D` ou flèches | Se déplacer |
| `Shift` (maintenu) | Marcher plus vite |
| `E` ou clic gauche | Examiner l'objet au centre de l'écran · parler · utiliser l'objet tenu · franchir une porte ouverte |
| `1` – `8` | Tenir l'objet de cet emplacement d'inventaire |
| `Q` | Ranger l'objet tenu |
| `Tab` | Activer / désactiver le mode combinaison |
| `H` | Téléphone à indices |
| `J` | Carnet (journaux et lettres) |
| `F1` | Aide (le tutoriel à nouveau) |
| `Esc` | Menu pause (reprendre ou abandonner) |

Pendant un dialogue : `Enter` / clic = ligne suivante · `S` = passer la scène (un court résumé s'affiche) · `A` = défilement automatique · `L` = journal des dialogues.

Dans un cadenas : tapez directement les chiffres ou les lettres, ou utilisez les flèches pour un cadenas directionnel · `Backspace` efface la dernière flèche · `Enter` essaie le code.

## 4. Lire l'écran

| Où | Ce qui s'affiche |
|---|---|
| Centre | Un petit point. Visez un objet avec ; une invite avec son nom apparaît quand vous pouvez interagir |
| Barre du haut | Nom du thème · **temps restant** · indices utilisés (`Indices 1/3`) |
| Sous la barre du haut | Zone actuelle et objectif actuel. En entrant dans une nouvelle zone, son nom s'affiche en grand |
| Côté | En coopération : les autres joueurs et le **code** pour rejoindre |
| Bas | Emplacements d'inventaire `1`–`8`, l'objet tenu et un rappel des touches sur une ligne |
| Coin (avec la Carte du thème) | Mini-carte : les pièces et les objets que vous n'avez pas encore examinés |

Vous jouez en vue subjective pure — aucune main à l'écran, seulement la lumière de votre lanterne.

## 5. Examiner les objets

Appuyez sur `E` face à un objet pour ouvrir sa fenêtre. Selon l'objet, vous pouvez :

- **Lire** une description. Les nombres, couleurs, formes et l'ordre comptent souvent.
- Le **prendre** (bouton `Prendre`) — il s'envole dans votre inventaire.
- **L'observer en 3D** — les petits objets (boîtes, livres, photos …) apparaissent dans une visionneuse à l'intérieur de la fenêtre. *Faites-le tourner. Un indice se cache peut-être derrière !*
- Le **tourner** (bouton `↻ Tourner`) — pour des mécanismes comme des miroirs pivotants. Chaque appui le tourne d'un cran.
- **Essayer le cadenas** s'il en a un.
- **Parler** si c'est un personnage (ou quelque chose qui peut parler).

De petits symboles dans le coin d'un indice — une lune, une rose, une clé — correspondent au symbole du cadenas auquel cet indice se rapporte. Un **code d'indice** comme `T1` y est aussi imprimé ; vous en aurez besoin pour le téléphone à indices.

> [!TIP]
> Avec la **Loupe** (boutique), tout ce avec quoi vous pouvez interagir brille doucement. Avec la **Lampe UV**, des écritures UV cachées apparaissent sur les murs et les papiers.

## 6. Objets : prendre, tenir, utiliser

1. Prenez un objet — il va dans le premier emplacement libre.
2. Appuyez sur son numéro (`1`–`8`) pour le **tenir**. L'emplacement s'allume.
3. Visez l'objet sur lequel vous voulez l'utiliser et appuyez sur `E`. Si ça convient, quelque chose se passe (une porte se déverrouille, une bougie s'allume, une boîte s'ouvre).
4. Appuyez sur `Q` pour ne plus le tenir.

Les objets épuisés disparaissent tout seuls de l'inventaire.

## 7. Combiner des objets

Certains objets ne servent qu'une fois assemblés — par exemple deux choses courtes qui en forment une longue.

1. Appuyez sur `Tab`. L'inventaire passe en **mode combinaison**.
2. Cliquez sur le premier objet, puis sur le second.
3. S'ils vont ensemble, vous obtenez un nouvel objet (*« Créé : … ! »*). Sinon, rien n'est perdu.
4. Appuyez de nouveau sur `Tab` pour quitter le mode combinaison.

## 8. Cadenas

Chaque fenêtre de cadenas affiche le type de cadenas et, pour les boîtes à énigmes, l'**étape** (`Étape 2/3`).

| Cadenas | Comment saisir | Exemple |
|---|---|---|
| 🔢 **Cadenas à chiffres** | Cliquez sur ▲ ▼ de chaque molette, ou tapez les chiffres | `0 8 2 0` |
| 🔤 **Cadenas à lettres** | Cliquez sur ▲ ▼ (A–Z), ou tapez les lettres | `S A L T` |
| 🧭 **Cadenas directionnel** | Cliquez sur ↑ ↓ ← →, ou utilisez les flèches. `Effacer` / `Backspace` pour recommencer | `↑ ↑ → ↓` |
| 📦 **Boîte à énigmes** | Plusieurs cadenas à la suite dans un seul objet. Chaque étape peut être d'un type différent | directionnel → chiffres → chiffres |
| 🪞 **Mécanismes** | Objets que l'on tourne ou bascule (miroirs, leviers). La bonne combinaison ouvre quelque chose à proximité | — |

Un mauvais code ne coûte rien d'autre qu'un bruit : *« Clic… ça ne s'ouvre pas. »* Les cadenas directionnels s'effacent tout seuls après un essai raté.

> [!TIP]
> Activez **Paramètres → Aide aux cadenas** si vous êtes bloqué. Après un mauvais code, elle vous indique **combien de positions sont justes** (pas lesquelles).

## 9. Passer d'une zone à l'autre

- Les portes entre les zones s'ouvrent avec un code, une clé ou un événement. Une porte ouverte laisse voir un passage ; avancez dedans ou appuyez sur `E` pour passer.
- Vous pouvez **toujours revenir** dans les zones précédentes. Certains indices pour des cadenas plus loin se trouvent dans des pièces antérieures.
- Si vous êtes poussé dans un meuble ou coincé, le jeu vous déplace automatiquement vers l'endroit libre le plus proche.

## 10. Le téléphone à indices

Appuyez sur `H`, tapez un **code d'indice** imprimé sur un indice (par exemple `T1`) et appuyez sur **Appeler**.

- Chaque thème vous donne **3 indices**. Un **pass indice** de la boutique en ajoute un.
- Chaque code a **2 niveaux** : d'abord un coup de pouce, puis la réponse. Rappeler le même code donne le niveau suivant et consomme un indice de plus.
- Une fois les deux niveaux entendus, rappeler ce code répète gratuitement la réponse.
- N'utiliser aucun indice rapporte des pièces bonus et peut valoir la **note S**.

Le téléphone permet aussi d'utiliser les consommables que vous avez emportés : **⏳ Sablier** (+5 minutes) et **📞 Pass indice** (+1 indice).

## 11. Journaux, lettres et carnet

Certains papiers sont des **archives** — journaux, lettres et notes qui racontent l'histoire en arrière-plan. Quand vous en trouvez une, vous voyez *« 📜 Nouvelle archive »*.

- Appuyez sur `J` pour lire toutes les archives trouvées pendant cette partie.
- Les archives trouvées sont **conservées même si vous échouez** l'évasion.
- La carte du thème dans le hall affiche `Archives 3/4`.
- **Les archives comptent pour la vraie fin** (voir plus bas).

## 12. Personnages, dialogues et choix

Vous pouvez parler aux personnages (un corbeau, un miroir, une demi-sœur …) avec `E`. Quand vous pouvez parler, un bouton **Parler** apparaît.

- Le **portrait de celui qui parle** apparaît au-dessus du texte : vous à gauche, l'autre personnage à droite.
- Certains dialogues se terminent par un **choix**. Les choix qui changent l'histoire sont marqués 🔒 **Irréversible** — réfléchissez avant de cliquer.
- Un choix sans conséquence (comme *« Pas encore… »*) peut être refait plus tard.

> [!IMPORTANT]
> **Vous ne pouvez jamais vous bloquer vous-même.** Si vous avez fait un mauvais choix, chaque thème propose plus tard un dialogue pour le réparer — rendre quelque chose, avouer, s'excuser. Cherchez un personnage qui a quelque chose de nouveau à dire.

## 13. Fins

Chaque thème a **trois fins**. La fin est décidée **au moment où vous vous échappez** :

| Fin | Quand | Impression |
|---|---|---|
| 💎 **Vraie fin** | Vous avez fait le choix bienveillant **et** trouvé les archives importantes | Toute l'histoire est révélée |
| 🌙 **Fin normale** | Vous vous êtes échappé, mais il manque quelque chose | Vous êtes libre — c'est tout |
| 🥀 **Mauvaise fin** | Un mauvais choix est toujours actif au moment de l'évasion | Le conte s'assombrit |

Chaque nouvelle fin vue rapporte **+100 pièces**. La carte du thème affiche `Fins 1/3`. [03 · Guide du jeu](../../03-Game-Guide/README/README.fr.md#comment-les-fins-sont-décidées) explique exactement ce qu'exige chaque vraie fin.

## 14. Temps, résultats et notes

- Chaque thème a une limite de temps (40 à 60 minutes). Quand elle atteint zéro, la partie **échoue**.
- `Esc → Abandonner` termine la partie sans record.
- Le combat final contre la boss dans *The Midnight Ball* fait perdre du temps : une phase ratée coûte **2 minutes**, une mauvaise réponse **20 secondes**.

Après l'évasion, l'**écran de résultat** affiche votre temps, vos indices, vos objets, votre note, vos pièces, la fin et les nouveaux succès.

| Note | Condition |
|---|---|
| **S** | aucun indice **et** au moins 40 % du temps restant |
| **A** | au plus 1 indice **et** au moins 25 % restant |
| **B** | au moins 10 % restant |
| **C** | évadé avec moins de 10 % restant |
| **F** | pas d'évasion |

Pièces pour une évasion : `difficulté × 60` + `4 par minute restante`, **+80** sans indice, **+150** pour la première réussite d'un thème, **+100** pour une nouvelle fin. Une partie ratée rapporte quand même **20 pièces**.

## 15. Coopération

Disponible dans l'application Windows, l'édition autonome et sur Kubernetes (pas dans l'édition web). Mise en place : [01 · Bien démarrer](../../01-Get-Started/README/README.fr.md#jouer-ensemble-sur-votre-réseau).

- L'hôte réserve un thème. Le **code** pour rejoindre est en haut à droite de l'écran de l'hôte.
- Les autres rejoignent via *Hall → Thèmes → Rejoindre un ami*. Jusqu'à **4 joueurs**.
- Tout le monde partage **un inventaire, un minuteur, un compteur d'indices et les mêmes cadenas ouverts**. Vous voyez les personnages des autres se déplacer.
- Si vous partez, seule votre partie se termine (*« Abandon »*). La salle reste ouverte jusqu'au départ du dernier joueur.

## 16. Le hall

### Thèmes

<img src="../images/lobby-themes.jpg" width="760" alt="Liste des thèmes">

Chaque carte affiche le genre, la difficulté, le niveau de peur, le niveau d'activité, la limite de temps, votre meilleur record, les archives trouvées et les fins vues.
*The Girl in the High Tower* et *The Castle of the Rose and the Beast* sont ouverts dès le départ. Les autres s'ouvrent après **1 réussite** (*Candy House*, *Mirror*) ou **3 réussites** (*Midnight Ball*) — ou avec un **pass de thème** de la boutique.

<img src="../images/theme-detail.jpg" width="760" alt="Détail d'un thème">

Cliquer sur une carte affiche l'histoire, les quatre zones, le briefing et **Objets à emporter** : cochez les consommables que vous voulez apporter.

### Boutique

<img src="../images/shop.jpg" width="760" alt="Boutique">

| Type | Objets | Prix |
|---|---|---|
| Consommables (épuisés à l'usage) | 📞 Pass indice supplémentaire · ⏳ Sablier (+5 min) | 80 · 120 |
| Équipement permanent (à chaque partie) | 🔍 Loupe · 🔦 Lampe UV · 🗺 Carte du thème | 300 · 400 · 250 |
| Pass de thème | ouvrir plus tôt un thème verrouillé | 300 – 800 |
| Cosmétiques | lanternes (couleur de la lumière), gants, tenues | 120 – 350 |

Deux cosmétiques ne s'achètent pas — ce sont des récompenses de succès : **Gants dorés** (note S) et **Tenue royale** (toutes les vraies fins).

### Personnage

<img src="../images/character.jpg" width="760" alt="Personnage">

Changez la couleur de peau, la coiffure et la couleur des cheveux, la couleur des yeux, la tenue, les gants, la lanterne et le **titre**. L'aperçu 3D tourne lentement. Votre apparence est visible des autres joueurs en coopération et dans le classement.

### Succès

<img src="../images/achievements.jpg" width="760" alt="Succès">

23 succès qui rapportent des pièces, des titres et des cosmétiques. La liste complète se trouve dans [03 · Guide du jeu](../../03-Game-Guide/README/README.fr.md#succès).

### Classement

<img src="../images/ranking.jpg" width="760" alt="Classement">

- **Général :** le plus de thèmes réussis, puis le plus de fins vues, puis le plus de succès.
- **Par thème :** la meilleure partie de chaque joueur. Les parties sans objet de boutique passent devant celles avec objets ; ensuite, le temps le plus rapide l'emporte.

## 17. Paramètres

<img src="../images/settings.jpg" width="760" alt="Paramètres">

| Paramètre | Effet |
|---|---|
| Vitesse du texte | Vitesse d'apparition des lettres des dialogues |
| Passer les scènes vues | Saute les cinématiques déjà regardées |
| Effets sonores | Oui / Non (ambiance de la salle, cadenas, portes) |
| **Aide aux cadenas** | Après un mauvais code, indique combien de positions sont justes |
| **Qualité graphique** | Basse / Moyenne / Haute. Moyenne ajoute le contour doré et le SMAA ; Haute ajoute l'occlusion ambiante et les ombres douces |
| Sensibilité de la souris | Vitesse de la caméra |
| Langue | English, 한국어, 日本語, 简体中文, Español, Français |
| Réinitialiser | Supprime les pièces, records et succès de ce pseudo |

> [!NOTE]
> Dans la v0.1.0, le texte de l'histoire des thèmes existe en coréen et en anglais. Dans les quatre autres langues, les menus sont traduits et l'histoire s'affiche en anglais.

## 18. Conseils de l'auteur

- **Examinez tout deux fois.** Un texte peut changer après un autre événement.
- **Retournez les objets.** Le dos d'une photo ou d'une boîte est une cachette classique.
- **Comptez les choses.** Étoiles, bougies, pétales, nains — les nombres sont souvent des codes.
- **Lisez attentivement les archives.** Les anniversaires et les dates sont des réponses fréquentes.
- **Revenez en arrière.** Un indice pour la zone 3 peut se trouver dans la zone 1.
- **Utilisez les indices tôt plutôt que tard.** Rester bloqué dix minutes coûte plus cher qu'un indice.

---

Suivant : [03 · Guide du jeu →](../../03-Game-Guide/README/README.fr.md)
