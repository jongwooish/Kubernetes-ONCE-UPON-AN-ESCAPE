# 06-5 · Thèmes personnalisés

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | **Français**

[← 06-4 · Docker et autonome](../../04-Docker-Standalone/README/README.fr.md) · Suivant : [06-6 · Référence des paramètres →](../../06-Settings-Reference/README/README.fr.md)

Un thème, c'est un seul fichier JSON. Déposez-le dans un dossier (édition autonome) ou dans une ConfigMap (Kubernetes) et il apparaît dans le lobby : pas de code, pas de reconstruction d'image.

## Sommaire

- [Essayer l'exemple](#essayer-lexemple)
- [Le charger sur Kubernetes](#le-charger-sur-kubernetes)
- [Le charger sans Kubernetes](#le-charger-sans-kubernetes)
- [Le tester avant de le charger](#le-tester-avant-de-le-charger)
- [Le fichier, champ par champ](#le-fichier-champ-par-champ)
- [Objets](#objets)
- [Cadenas](#cadenas)
- [Effets](#effets)
- [Histoire : dialogues, choix, archives, fins](#histoire--dialogues-choix-archives-fins)
- [Limites et astuces](#limites-et-astuces)

## Essayer l'exemple

[`examples/custom-theme/lantern.json`](../../../../examples/custom-theme/lantern.json) est un thème de dix minutes à une seule salle : une table avec un mot, un ensemble de lanternes et une porte avec un cadenas à 4 chiffres. Servez-vous-en comme point de départ.

## Le charger sur Kubernetes

Le lobby monte une ConfigMap **facultative** nommée `escape-custom-themes` sur `/extra-themes`. Chaque clé `<id>.json` devient un thème.

```bash
kubectl -n escape-system create configmap escape-custom-themes \
  --from-file=examples/custom-theme/lantern.json
# ajoutez d'autres fichiers avec d'autres --from-file=… ; pour mettre à jour :
kubectl -n escape-system create configmap escape-custom-themes \
  --from-file=examples/custom-theme/lantern.json --dry-run=client -o yaml | kubectl apply -f -
kubectl -n escape-system rollout restart deployment/escape-lobby
```

Comment un thème personnalisé arrive jusqu'à un Pod de salle : les Pods de salle ne montent pas la ConfigMap. Quand vous réservez un thème personnalisé, le lobby transmet tout le JSON du thème au Pod de salle dans la variable d'environnement `ESCAPE_THEME_INLINE`.

> [!NOTE]
> Le nom du fichier (sans `.json`) doit être égal à l'`"id"` du thème. Les id des thèmes intégrés (`tower`, `rose`, `candy`, `mirror`, `midnight`) ne peuvent pas être remplacés de cette façon.

## Le charger sans Kubernetes

Faites pointer `ESCAPE_EXTRA_THEMES` vers un dossier :

```bash
mkdir -p my-themes && cp examples/custom-theme/lantern.json my-themes/
ESCAPE_SESSION_PODS=0 ESCAPE_EXTRA_THEMES="$PWD/my-themes" python3 -m server.main
```

Avec Docker Compose, ajoutez un volume `- ./my-themes:/extra-themes:ro` (le chemin par défaut est `/extra-themes`).

Un fichier de thème contenant une erreur JSON est **ignoré** sans message : si votre thème n'apparaît pas, testez-le d'abord.

## Le tester avant de le charger

```bash
ESCAPE_EXTRA_THEMES=my-themes python3 - <<'EOF'
import json, sys; sys.path.insert(0, ".")
from server import themes, run
tid = "lantern"
print(themes.card(tid, "en")["title"])
t = themes.load(tid); r = run.Run(tid, [], "en")
for step in t["solution"]:
    a = step[0]
    body = {"inspect": {"obj": step[1]}, "take": {"obj": step[1]},
            "unlock": {"obj": step[1], "code": step[-1]},
            "use": {"item": step[1], "obj": step[-1]}}.get(a, {})
    print(a, step[1:], r.dispatch(a, body).get("ok"))
print("status:", r.status, "ending:", r.ending, "(expected", t.get("expect_ending"), ")")
EOF
```

## Le fichier, champ par champ

Les champs de texte sont des **tables de langues** : `{"en": "…", "ko": "…"}`. Les langues manquantes se replient sur l'anglais, puis sur le coréen. Fournissez au moins `en`.

| Champ | Type | Exemple | Remarques |
|---|---|---|---|
| `id` | chaîne | `"lantern"` | identique au nom du fichier |
| `order` | nombre | `6` | position dans le lobby (les thèmes intégrés vont de 1 à 5) |
| `poster` | chaîne | `"tower"` | réutiliser une affiche : `tower`, `rose`, `candy`, `mirror`, `midnight` |
| `title`, `tagline`, `story`, `genre` | texte | | affichés sur la carte |
| `difficulty`, `fear`, `activity` | 0–5 | `1`, `0`, `1` | étoiles sur la carte |
| `minutes` | nombre | `10` | limite de temps |
| `unlock` | objet / null | `{"clears": 1}` | `null` = ouvert dès le départ |
| `ticket_price` | nombre | `0` | prix d'un pass en boutique |
| `zones` | liste de textes | `[{"en": "Lantern room"}]` | noms des zones ; index = `room.zone` |
| `palette` | objet | `{"wall": "stone", "floor": "wood", "light": "#ffb46b", …}` | couleurs de la salle, brouillard, ciel, `hdri` facultatif |
| `rooms` | liste | voir ci-dessous | une entrée par salle |
| `spawn` | objet | `{"pos": [0, 2], "yaw": 0}` | point de départ `[x, z]` |
| `speakers` | objet | `{"RAVEN": {"name": {…}, "color": "#…", "portrait": "raven"}}` | personnages qui parlent dans les dialogues |
| `intro`, `scenes` | lignes / objet | `[{"who": "NARR", "text": {…}}]` | cinématique d'ouverture et scènes nommées |
| `diaries` | objet | `{"d_note": {"title": {…}, "text": {…}}}` | archives pour le carnet |
| `items` | objet | `{"rope": {"icon": "🪢", "name": {…}, "desc": {…}}}` | objets d'inventaire |
| `combos` | liste | `[{"a": "rope", "b": "hook", "result": "rope_hook"}]` | recettes A + B → C |
| `objects` | liste | voir [Objets](#objets) | tout ce avec quoi on peut interagir |
| `hints` | objet | `{"L1": [{…nudge…}, {…answer…}]}` | code d'indice → 2 niveaux |
| `endings` | liste | voir [Histoire](#histoire--dialogues-choix-archives-fins) | la dernière sert de fin par défaut |
| `solution`, `expect_ending` | liste / chaîne | | utilisés uniquement par les tests |

Une salle :

```json
{"id": "main", "zone": 0, "origin": [0, 0], "size": [6, 6], "h": 3.5,
 "wall": "stone", "floor": "wood", "doors": [], "ambience": ["wind"]}
```

`origin` est le centre de la salle `[x, z]` en mètres ; placez les salles loin les unes des autres (les thèmes intégrés utilisent des pas de 20 m) et reliez-les avec des effets `goto`.

## Objets

```json
{"id": "exit", "kind": "door", "room": "main", "pos": [0, 0, -3], "rot": 0,
 "name": {"en": "Door"},
 "inspect": {"hint_code": "L1", "text": {"en": "A door with a 4-digit lock."}},
 "lock": {"type": "digits", "length": 4, "answer": "2026",
          "on_open": [{"msg": {"en": "The door swings open!"}}, {"escape": true}]}}
```

| Champ | Signification |
|---|---|
| `kind` | son apparence. Disponibles : `altar barrel bars bed book bookshelf cabinet cage candelabra chair chandelier chart chest cracked_mirror crumbs crystal desk display_case door drawer fireplace floor_tiles grand_door grandfather_clock jar_shelf jewel_box music_box note oven painting petals pillar puzzle_box rose_dome rot_mirror rug rune stained_window standing_mirror table tapestry telescope throne vanity wall_safe wall_text wardrobe window witch_boss witch_sleeping`. Un type inconnu dessine une petite boîte dorée |
| `pos`, `rot` | `[x, y, z]` en mètres et degrés. Les objets sont posés sur la surface située sous eux |
| `inspect` | `{"text": {…}, "hint_code": "L1"}` |
| `back_text` | texte révélé quand le joueur retourne l'objet dans la visionneuse 3D |
| `diary` | un id d'archive tiré de `diaries`, récupéré lors de l'examen |
| `pickup` | `{"item": "item_id", "on_take": [effects]}` → l'objet peut être pris |
| `use` | `{"item": "key_id", "on_use": [effects]}` |
| `lock` | voir [Cadenas](#cadenas) |
| `talk` | nœuds de dialogue, voir [Histoire](#histoire--dialogues-choix-archives-fins) |
| `toggle` | `{"states": 4}` → un objet qu'on peut tourner (miroirs, leviers) ; résolu via `toggle_groups` |
| `hidden` | `true` → invisible jusqu'à un effet `reveal` |

## Cadenas

| `type` | Saisie | Exemple de `answer` |
|---|---|---|
| `digits` | molettes de chiffres | `"0820"` |
| `letters` | molettes A–Z | `"SALT"` |
| `direction` | ↑ ↓ ← → | `"UURD"` |

Boîte à énigmes en plusieurs étapes : utilisez `"stages": [{type, length, answer, on_stage}, …]` au lieu d'une réponse unique ; `on_open` s'exécute après la dernière étape.
`needs: ["flag"]` et `not_yet_msg` gardent un cadenas fermé tant qu'autre chose ne s'est pas produit.

## Effets

Des listes d'effets s'exécutent quand quelque chose se produit (`on_open`, `on_use`, `on_stage`, un choix de dialogue) :

`open` · `anim` · `reveal` · `remove` · `give` · `flag` · `unflag` · `msg` · `scene` · `event` · `goto` · `fx` · `boss` · `escape`

Leur signification est donnée dans [05 · Architecture › Le moteur de thèmes](../../../05-Architecture/README/README.fr.md#9-le-moteur-de-thèmes). `{"escape": true}` termine la partie et choisit la fin.

## Histoire : dialogues, choix, archives, fins

```json
"talk": [
  {"id": "r1", "who": "RAVEN",
   "lines": [{"who": "RAVEN", "text": {"en": "Open my cage?"}}],
   "choices": [
     {"id": "free", "label": {"en": "Open it"}, "effects": [{"flag": "freed"}],
      "reply": [{"who": "RAVEN", "text": {"en": "Thank you!"}}]},
     {"id": "later", "label": {"en": "Not yet…"}}
   ]}
]
```

- Le moteur affiche le **dernier** nœud dont tous les `needs` sont remplis : les nœuds suivants prennent donc le relais à mesure que l'histoire avance.
- Seuls les choix **qui ont des effets** sont mémorisés (et affichés avec 🔒 *Irréversible*) ; les choix sans effets peuvent être refaits.
- Donnez à chaque mauvais choix un nœud ultérieur avec `{"unflag": "…"}`, pour que les joueurs puissent toujours se rattraper.

Les fins sont vérifiées dans l'ordre quand le joueur s'échappe ; la première dont tous les `needs` sont remplis l'emporte, et la dernière fin (sans `needs`) sert de fin par défaut :

```json
"endings": [
  {"id": "bad",  "kind": "bad",    "needs": ["took_crown"], "title": {…}, "lines": […]},
  {"id": "true", "kind": "true",   "needs": ["freed", "d_note"], "title": {…}, "lines": […]},
  {"id": "out",  "kind": "normal", "title": {…}, "lines": […]}
]
```

Une entrée de `needs` peut être un flag, un objet ouvert, un id d'archive ou un objet d'inventaire.

## Limites et astuces

- Une ConfigMap contient au plus **1 MiB** au total : largement assez pour plusieurs thèmes.
- Les succès ne connaissent que les cinq thèmes intégrés ; les thèmes personnalisés donnent quand même des clés d'or, des notes, des records et des fins.
- Les gros thèmes sont plus faciles à écrire en Python : voyez le générateur dans [`tools/themes/`](../../../../tools/themes/) (`common.py`, `theme_*.py`), qui écrit les fichiers JSON intégrés.
- Vérifiez le parcours dans le navigateur : promenez-vous, assurez-vous que rien ne se chevauche et que chaque indice est lisible.

---

Suivant : [06-6 · Référence des paramètres →](../../06-Settings-Reference/README/README.fr.md)
