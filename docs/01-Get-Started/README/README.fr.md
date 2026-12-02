# 01 · Bien démarrer

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | **Français**

[← Documentation](../../README/README.fr.md) · Suivant : [02 · Comment jouer →](../../02-How-to-Play/README/README.fr.md)

Cette page s'adresse à ceux qui **veulent simplement jouer**. Aucune connaissance de Kubernetes, de Docker ou des serveurs n'est nécessaire.
Si vous voulez faire tourner le jeu sur un cluster Kubernetes, rendez-vous plutôt sur [06 · Configuration](../../06-Configuration/README/README.fr.md).

## Sommaire

- [Quelle édition choisir ?](#quelle-édition-choisir-)
- [Ce dont vous avez besoin](#ce-dont-vous-avez-besoin)
- [Édition web](#édition-web)
- [Application Windows](#application-windows)
- [Édition autonome (Python ou Docker)](#édition-autonome-python-ou-docker)
- [Jouer ensemble sur votre réseau](#jouer-ensemble-sur-votre-réseau)
- [Où votre progression est enregistrée](#où-votre-progression-est-enregistrée)
- [Mettre à jour et désinstaller](#mettre-à-jour-et-désinstaller)
- [En cas de problème](#en-cas-de-problème)

## Quelle édition choisir ?

Toutes les éditions contiennent le même jeu : 5 thèmes, 4 zones par thème, la même histoire, les mêmes fins, succès et boutique.
Les seules différences sont **l'endroit où les règles sont vérifiées** et **la possibilité de jouer avec des amis**.

```mermaid
flowchart TD
  A[Je veux jouer] --> B{Installer quelque chose ?}
  B -- Non --> W[🌐 Édition web<br>ouvrir un lien]
  B -- Oui --> C{Quel ordinateur ?}
  C -- Windows --> E[🪟 Application Windows<br>un seul .exe]
  C -- Linux / macOS --> S[🐍 Autonome<br>Python ou Docker]
  E --> F{Jouer avec des amis ?}
  S --> F
  F -- Oui --> L[Vos amis ouvrent http://votre-IP:8080]
```

| | 🌐 Web | 🪟 Application Windows | 🐍 Autonome |
|---|---|---|---|
| Installation | rien | télécharger un `.exe` | décompresser + Python 3.10+ ou Docker |
| Fonctionne sur | tout navigateur récent | Windows 10 / 11 (64 bits) | Windows, Linux, macOS |
| Règles vérifiées par | votre navigateur | un petit serveur sur votre PC | un petit serveur sur votre PC |
| Coopération avec des amis | — | ✅ même réseau | ✅ même réseau |
| Meubles 3D scannés en photo | ✅ | ✅ (téléchargés au premier lancement) | ✅ (téléchargés au premier lancement) |
| Progression | ce navigateur uniquement | votre dossier utilisateur Windows | le dossier du jeu |

> [!TIP]
> Vous hésitez ? Commencez par l'**édition web**. Si elle vous plaît et que vous voulez jouer avec des amis, passez à l'application Windows ou à l'édition autonome. Dans la v0.1.0, la progression ne passe pas d'une édition à l'autre.

## Ce dont vous avez besoin

- Un **ordinateur de bureau ou portable** avec clavier et souris. Les écrans tactiles et les manettes ne sont pas pris en charge dans la v0.1.0.
- Un **Chrome, Edge, Firefox ou Safari** récent avec WebGL 2. La plupart des ordinateurs de moins de 8 ans conviennent.
- Une **connexion Internet dans le navigateur**. Le moteur 3D (three.js) et les polices sont chargés depuis un CDN, même dans l'application Windows et l'édition autonome.
- Environ **1 Go d'espace disque libre** pour l'application Windows ou l'édition autonome (le jeu plus les ressources 3D téléchargées).

## Édition web

1. Ouvrez **https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/**
2. Choisissez une langue sur l'écran titre.
3. Tapez un pseudo (2 à 16 lettres ou chiffres) et appuyez sur **Entrer**.

C'est tout. Les règles du jeu s'exécutent dans votre navigateur (`web/js/offline.js`) : il n'y a pas de serveur et rien n'est envoyé nulle part.

À savoir :

- Votre progression est enregistrée dans le stockage de ce navigateur. Un autre navigateur, une fenêtre privée ou l'effacement des données du site repart de zéro.
- Retaper **le même pseudo** plus tard reprend le même profil dans le même navigateur.
- **La coopération n'est pas disponible** dans l'édition web, car aucun serveur ne peut partager une salle. Le cadre *Rejoindre un ami* l'explique.

## Application Windows

1. Ouvrez la page [Releases](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases) et choisissez **🎮 Play v0.1.0**.
   (Lien direct : [`OnceUponAnEscape-v0.1.0.exe`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe))
2. Téléchargez `OnceUponAnEscape-v0.1.0.exe`.
3. Double-cliquez dessus. Une fenêtre de console noire s'ouvre et affiche :
   ```text
   [1/2] Downloading CC0 3D assets from Poly Haven (first run only, a few minutes)...
   [2/2] Game server: http://localhost:8080/
         Friends on the same network can join with http://<this PC's IP>:8080/
         Close this window to quit.
   ```
4. Votre navigateur ouvre le jeu tout seul. Sinon, ouvrez l'adresse affichée après `Game server:`.
5. **Laissez la fenêtre de console ouverte** pendant que vous jouez. La fermer arrête le jeu.

> [!NOTE]
> Le `.exe` n'est pas encore signé, donc Windows SmartScreen peut afficher *« Windows a protégé votre ordinateur »*.
> Cliquez sur **Informations complémentaires → Exécuter quand même**. Vous pouvez vérifier le fichier avec `SHA256SUMS.txt` sur la page de la release :
> ```powershell
> Get-FileHash .\OnceUponAnEscape-v0.1.0.exe -Algorithm SHA256
> ```

Bon à savoir :

- Le premier lancement télécharge 61 modèles, 16 textures et 8 éclairages de ciel (HDRI) depuis Poly Haven. Les lancements suivants sautent cette étape.
- Si le téléchargement échoue, le jeu fonctionne quand même avec des formes simples intégrées. Supprimez `%LOCALAPPDATA%\OnceUponAnEscape\assets` et relancez pour réessayer.
- Si le port 8080 est déjà utilisé par un autre programme, l'application essaie 8081, 8082 … et affiche le port choisi.
- Quand le pare-feu Windows le demande, autorisez les **réseaux privés** si vous voulez que vos amis vous rejoignent.

## Édition autonome (Python ou Docker)

Téléchargez [`ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) depuis **🎮 Play v0.1.0** et décompressez-le. Vous obtenez un seul dossier, `once-upon-an-escape-standalone/`.

### Avec Python

Le serveur n'utilise que la bibliothèque standard de Python : `pip install` n'est pas nécessaire.

| OS | Étapes |
|---|---|
| Windows | Installez [Python 3.10+](https://www.python.org/downloads/) en cochant **Add python.exe to PATH** dans l'installateur. Puis double-cliquez sur `start.bat`. |
| Linux / macOS | `cd once-upon-an-escape-standalone && ./start.sh` |

Le navigateur ouvre `http://localhost:8080/`. Fermez la fenêtre du terminal pour quitter.

Pour utiliser un autre port : `PORT=8090 ./start.sh` sous Linux/macOS, ou modifiez `8080` dans `start.bat` sous Windows.

### Avec Docker ou Podman

```bash
cd once-upon-an-escape-standalone
docker compose up -d --build       # la première construction télécharge les ressources 3D dans l'image
# ouvrez http://localhost:8080/
docker compose down                # arrêter
```

Podman sans compose :

```bash
podman build -t once-upon-an-escape:0.1.0 .
podman run -d -p 8080:8080 -e ESCAPE_SESSION_PODS=0 -v ./save:/save once-upon-an-escape:0.1.0
```

`ESCAPE_SESSION_PODS=0` indique au serveur de faire tourner les salles de jeu **dans le même processus** au lieu de demander un Pod de salle à Kubernetes. [04 · Concepts](../../04-Concepts/README/README.fr.md) explique ce que cela signifie.

## Jouer ensemble sur votre réseau

Jusqu'à **4 joueurs** peuvent partager une salle : les mêmes objets, le même inventaire et le même minuteur. Chacun voit les autres se déplacer.

```mermaid
sequenceDiagram
  participant H as PC hôte - application Windows ou autonome
  participant F as Navigateur de l'ami
  H->>H: Réserver un thème → la salle s'ouvre, code ex. KQ7M
  F->>H: Ouvrir http://192.168.0.10:8080/ et se connecter
  F->>H: Hall → Thèmes → Rejoindre un ami → KQ7M
  H-->>F: Même salle, même minuteur
```

1. **Hôte :** lancez l'application Windows ou l'édition autonome.
2. **Hôte :** trouvez l'adresse IP de votre PC.
   - Windows : `ipconfig` → *Adresse IPv4* (par exemple `192.168.0.10`)
   - Linux / macOS : `ip a` ou `ifconfig`
3. **Hôte :** autorisez le port 8080 dans votre pare-feu (Windows : autorisez les *réseaux privés* quand c'est demandé).
4. **Amis :** ouvrez `http://<IP-de-l-hôte>:8080/` dans un navigateur et choisissez votre propre pseudo.
5. **Hôte :** réservez un thème et entrez dans la salle. Le **code** pour rejoindre (4 caractères) se trouve en haut à droite.
6. **Amis :** *Hall → Thèmes → Rejoindre un ami*, tapez le code, appuyez sur **Rejoindre**.

Si quelqu'un part, seule cette personne arrête de jouer. La salle reste ouverte pour les autres jusqu'au départ du dernier joueur.

> [!IMPORTANT]
> Tous les joueurs doivent être sur le **même réseau** (même Wi-Fi ou même LAN). Jouer via Internet demande une redirection de port ou un VPN, ce que ce guide ne couvre pas.

## Où votre progression est enregistrée

| Édition | Emplacement | Contenu |
|---|---|---|
| Web | `localStorage` du navigateur (clé `escape.offline.players`) | profils, pièces, records |
| Application Windows | `%LOCALAPPDATA%\OnceUponAnEscape\save\players\*.json` | un fichier par pseudo |
| Autonome (Python) | `once-upon-an-escape-standalone/.save/players/*.json` | un fichier par pseudo |
| Autonome (Docker) | `once-upon-an-escape-standalone/save/players/*.json` | un fichier par pseudo |

Pour tout recommencer, utilisez **Paramètres → Réinitialiser** dans le hall, ou supprimez le fichier `.json` de ce pseudo.

## Mettre à jour et désinstaller

- **Mettre à jour :** téléchargez la nouvelle release et lancez-la. Les profils sont conservés, car ils sont stockés hors des fichiers du jeu (application Windows) ou dans le dossier `save`, que vous pouvez copier dans le nouveau dossier (édition autonome).
- **Désinstaller l'application Windows :** supprimez le `.exe` et le dossier `%LOCALAPPDATA%\OnceUponAnEscape`.
- **Désinstaller l'édition autonome :** supprimez le dossier. Avec Docker, lancez aussi `docker compose down --rmi local`.

## En cas de problème

| Problème | À essayer |
|---|---|
| Écran noir, rien ne se charge | Le navigateur a besoin d'Internet pour three.js. Vérifiez la connexion et rechargez avec `Ctrl+F5`. |
| Les meubles ressemblent à de simples boîtes | Le téléchargement des ressources 3D a échoué. Windows : supprimez `%LOCALAPPDATA%\OnceUponAnEscape\assets` et relancez. Autonome : `python scripts/fetch_assets.py`. |
| Très lent / saccadé | **Paramètres → Qualité graphique → Basse**. Fermez les autres onglets lourds. |
| `Python 3.10+ is required` | Installez Python depuis python.org en cochant **Add python.exe to PATH**. |
| Les amis ne peuvent pas se connecter | Même réseau ? Le pare-feu autorise-t-il 8080 ? Utilisez-vous l'adresse IPv4 de l'hôte, et non `localhost` ? |
| La souris ne tourne pas la vue | Cliquez une fois dans le jeu. Le navigateur ne verrouille le pointeur qu'après un clic. |

Plus de cas avec captures d'écran : [08 · Dépannage](../../08-Troubleshooting/README/README.fr.md). Toujours bloqué ? [Ouvrez une issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose).

---

Suivant : [02 · Comment jouer →](../../02-How-to-Play/README/README.fr.md)
