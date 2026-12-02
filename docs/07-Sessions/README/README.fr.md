# 07 · Sessions

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | **Français**

[← Documentation](../../README/README.fr.md) · Précédent : [06 · Configuration](../../06-Configuration/README/README.fr.md) · Suivant : [08 · Dépannage →](../../08-Troubleshooting/README/README.fr.md)

Deux sortes de « sessions » vivent sur cette page :

- **Partie A — Sessions de jeu :** ce qui se passe entre le moment où un joueur se connecte et la disparition de son Pod de salle.
- **Partie B — Sessions de développement :** comment ce projet a été construit, conversation après conversation, et ce qui a changé à chaque fois.

---

# Partie A — Sessions de jeu

## A1. Identité : pseudo → id du joueur

Il n'y a pas de mot de passe. `POST /api/login {"name": "Alice"}` transforme le pseudo en **id de joueur** (`pid`) : en minuscules, les caractères non pris en charge remplacés par `_`, 24 caractères au plus (`alice`). Le profil est `players/<pid>.json`. Le navigateur stocke le pid dans `localStorage` (`escape.pid`) et l'envoie à chaque requête dans l'en-tête `X-Player` (encodé pour URL, si bien que les pseudos coréens, japonais ou chinois fonctionnent).

Retaper le même pseudo reprend le même profil, sur n'importe quel appareil qui atteint le même serveur.

## A2. Cycle de vie d'une session de jeu

```mermaid
stateDiagram-v2
  [*] --> Booking: POST /api/book
  Booking --> PodRoom: Pod Ready (≤ 90 s)
  Booking --> LocalRoom: Pods désactivés, limite atteinte,<br>ou échec du Pod
  PodRoom --> Playing
  LocalRoom --> Playing
  Playing --> Escaped: effet escape
  Playing --> Failed: temps écoulé
  Playing --> Abandoned: abandon / départ
  Escaped --> Recorded: POST /api/finish
  Failed --> Recorded
  Abandoned --> Recorded
  Recorded --> Deleted: dernier membre parti →<br>kubectl delete pod
  Deleted --> [*]
```

| Phase | Ce que fait le lobby | Où regarder |
|---|---|---|
| **Réserver** | vérifie que le thème est débloqué, termine toute session plus ancienne de ce joueur (sans l'enregistrer), crée un **code** de 4 lettres pour rejoindre | `sessions.book` |
| **Démarrer la salle** | si `ESCAPE_SESSION_PODS=1` et salles < `ESCAPE_MAX_ROOMS` : `kubectl apply` d'un Pod, `kubectl wait` jusqu'à Ready, lecture de son IP. Sinon, ou si quoi que ce soit échoue, lance un `Run` dans la mémoire du lobby | `_start_pod`, `_pod_manifest` |
| **Consommables** | applique les sabliers / pass indice que le joueur a choisi d'emporter | `book` → `action(…, "consumable")` |
| **Jouer** | transmet chaque `/api/run/<action>` à la salle (IP du Pod ou mémoire) | `sessions.action` |
| **Terminer** | demande l'état final à la salle, écrit clés d'or, note, records, fins et succès dans le profil | `end_session` → `store.finish` |
| **Nettoyer** | retire le joueur du groupe ; s'il ne reste personne, supprime le Pod en arrière-plan (`--wait=false`) | `end_session` |

## A3. Trois filets de sécurité contre les salles oubliées

Un joueur peut fermer son navigateur au milieu d'une partie. Trois mécanismes garantissent que la salle ne vit pas éternellement :

| Filet | Quand | Qui |
|---|---|---|
| Chrono du jeu | après les minutes du thème, le statut de la partie devient `failed` | `Run._tick` |
| Thread **reaper** | toutes les 60 s, termine les sessions plus vieilles que *minutes + 30 min* (+60 min pour les groupes en coopération) | `sessions.reap` |
| `activeDeadlineSeconds` | Kubernetes tue le Pod après *minutes × 60 + 1800* secondes | spec du Pod de salle |

Le reaper est protégé de sorte qu'une session défectueuse ne puisse jamais l'arrêter (`_reap_once` dans un `try/except`).

## A4. Sessions en coopération

```mermaid
sequenceDiagram
  participant A as Alice (hôte)
  participant L as Lobby
  participant R as Pod de salle
  participant B as Bob
  A->>L: réserve "tower" → code KQ7M
  L->>R: crée le Pod
  B->>L: POST /api/party/join {code:"KQ7M"}
  L->>L: même objet session pour les deux pid
  loop toutes les 300 ms
    A->>L: /api/run/pos
    B->>L: /api/run/pos
    L->>R: pos → players, rev
  end
  B->>L: finish (départ)
  L->>L: Bob enregistré "abandoned", Alice continue de jouer
  A->>L: finish (évadée)
  L->>R: kubectl delete pod (dernier membre)
```

- Une seule entrée `SESSIONS` est partagée par tous les membres du groupe ; ils pointent tous vers la même salle.
- `ESCAPE_MAX_PARTY` (4 par défaut) limite le nombre de membres ; le cinquième reçoit *La salle est pleine (4 max).*
- Rejoindre une salle alors qu'on est déjà dans une autre session termine d'abord celle-ci.
- Un membre qui part alors que la partie est encore `playing` est enregistré comme **abandon** ; la salle continue de tourner pour les autres.

## A5. Ce qui est enregistré, et quand

Les profils sont écrits **uniquement par le lobby**, en JSON, de façon atomique (écriture dans `.tmp`, puis renommage) :

```json
{
 "name": "Alice", "coins": 640, "perks": ["uv"], "consumables": {"hint_ticket": 1, "hourglass": 0},
 "tickets": [], "cosmetics": ["lantern_rose"], "look": {"skin": 2, "hair": 1, "…": "…"},
 "title": "novice", "titles": ["novice"],
 "clears": {"tower": 1}, "records": {"tower": [{"time": 1712, "hints": 1, "items": 0, "grade": "A", "date": "2026-12-01", "ending": "true"}]},
 "plays": 2, "achievements": {"first_escape": "2026-12-01"}, "diaries": {"tower": ["d_birthday", "d_witch"]},
 "endings": {"tower": ["princess"]}, "ending_kinds": {"tower": ["true"]},
 "stats": {"combos": 2, "boss_wins": 0, "fails": 1, "hints": 1, "escapes": 1},
 "tutorial_done": true, "created": "2026-12-01 21:04"
}
```

| Moment | Ce qui est écrit |
|---|---|
| première connexion | un nouveau profil avec 200 clés d'or et 1 pass indice |
| achat en boutique, modification du personnage, tutoriel terminé | ce changement |
| partie terminée (évadé, échec ou abandon) | clés d'or, parties jouées, statistiques, archives trouvées, réussites et meilleurs temps, fins, succès |
| *Paramètres → Réinitialiser* | un profil neuf avec le même nom |

Les Pods de salle n'écrivent jamais de fichiers : si l'un d'eux plante, rien n'est perdu sur le disque.

## A6. Quand le lobby redémarre

Les sessions actives vivent dans la mémoire du lobby. Si le Pod du lobby redémarre (mise à jour, `set env`, redémarrage du nœud) :

- les profils sur disque sont en sécurité ;
- les parties en cours sont perdues : les joueurs reviennent à l'écran titre et réservent à nouveau ;
- leurs anciens Pods de salle restent orphelins jusqu'à ce que `activeDeadlineSeconds` les supprime. `build-and-deploy.sh` les supprime immédiatement ; à la main : `kubectl -n escape-rooms delete pod -l app=escape-room`.

C'est pourquoi le lobby tourne avec `replicas: 1` et `strategy: Recreate`. Conserver les sessions dans un stockage externe (Redis, une base de données) permettrait plusieurs replicas du lobby : c'est une idée de la feuille de route.

## A7. Observer les sessions en direct

```bash
kubectl -n escape-rooms get pods -L theme,player -o wide -w
kubectl -n escape-system logs deploy/escape-lobby -f
curl -s http://192.168.126.100/api/rooms | python3 -m json.tool    # le tableau des salles
```

---

# Partie B — Sessions de développement

Comment le projet a grandi, dans l'ordre où c'est arrivé. Chaque étape indique ce que le joueur ou l'opérateur du cluster a remarqué, et ce qui a été modifié. Le détail de chaque correction se trouve dans [08 · Dépannage](../../08-Troubleshooting/README/README.fr.md) et dans le [journal des modifications](../../../CHANGELOG/CHANGELOG.fr.md).

```mermaid
timeline
  title D'un labo de cluster à ONCE UPON AN ESCAPE v0.1.0
  Cluster : 3 VM sur VMware : kubeadm, Calico, MetalLB : application de test sur .100
  Premier jeu : prototype ORBIT : une salle par thème : lobby + Pods de salle
  Refonte : thèmes de contes de fées : 4 zones chacun : histoire, fins, coopération
  Finitions : première personne, sans mains : animations : portraits des personnages
  Jeu équitable : les choix peuvent être annulés : chasse aux bugs
  Éditions : web, .exe Windows : autonome
  Publication : GitHub, 6 langues : deux releases
```

| # | Session | Ce qui s'est passé | Résultat |
|---|---|---|---|
| 1 | **Construire le cluster** | Trois VM Debian 13 sur le NAT de VMware. Obstacles rencontrés : apt pointant vers le DVD, `kubectl` sur un worker, le chemin CNI de Calico, des Pods bloqués en `ContainerCreating`, le hangeul affiché comme `♦` dans la console | les scripts `cluster/01–06` et leurs corrections |
| 2 | **Premier jeu sur le cluster** | Un premier prototype (*ORBIT*) a validé l'idée : un lobby qui crée **un Pod par réservation** derrière une IP MetalLB. Un plantage dû aux variables de service `ORBIT_*` injectées a conduit à `enableServiceLinks: false` | l'architecture lobby / Pods de salle |
| 3 | **« Faites-en un vrai escape game »** | Retour : une seule salle par thème paraissait plate ; plus d'histoire, la personnalisation du personnage, une aide pour la combinaison avec `Tab`, des succès, une 3D bien meilleure | cinq thèmes de contes de fées × quatre zones, cinématiques, archives, dialogues avec des PNJ, trois fins, tutoriel, 23 succès, boutique et cosmétiques, coopération, ressources CC0 issues de photogrammétrie |
| 4 | **Passe graphique** | « Trop de choses dans une seule image ; les mains sont trop lumineuses ; les livres flottent » | vraie vue à la première personne sans mains, lumière de la lanterne déplacée au-dessus de la tête, objets posés sur les surfaces, modèles en double supprimés, animations de cadenas / porte / boîte |
| 5 | **Bloqué entre deux salles** | Revenir de la zone 2 à la zone 1 laissait le joueur incapable de bouger | point d'arrivée sorti du bureau, trappe déplacée, `nearestFree()` et une sortie de chevauchement dans le déplacement, test `check_space.py` |
| 6 | **Apprendre des autres jeux** | Étude des escape games populaires : portraits des personnages au-dessus du texte, symboles d'indices plus clairs, codes d'indice | portraits pour chaque personnage, symboles indice ↔ cadenas, visionneuse d'objets 3D avec des indices au dos |
| 7 | **« Ça doit toujours pouvoir se résoudre »** | Le choix *Later* du corbeau bloquait l'autre choix | seuls les choix avec effets sont enregistrés, 🔒 marque les choix définitifs, un **dialogue de rachat** dans chaque thème annule le mauvais choix ; chasse complète aux bugs (fuites de gestionnaires de touches, abandon en coopération, robustesse du reaper, plantage de la journalisation, labels de Pod avec des noms coréens, énigmes en anglais seulement remplacées par des chiffres) |
| 8 | **Deux éditions** | « Ceux qui veulent juste jouer peuvent-ils l'avoir sans Kubernetes ? » | édition web (règles dans le navigateur), `.exe` Windows, zip autonome ; l'édition Kubernetes reste le projet principal |
| 9 | **Publication** | Dépôt GitHub, documentation en six langues, formulaires d'issues, deux releases | ce dépôt |

---

Suivant : [08 · Dépannage →](../../08-Troubleshooting/README/README.fr.md)
