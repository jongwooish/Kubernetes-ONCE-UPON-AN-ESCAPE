# 06-5 · Custom Themes

**English** | [한국어](README/README.ko.md) | [日本語](README/README.ja.md) | [简体中文](README/README.zh-CN.md) | [Español](README/README.es.md) | [Français](README/README.fr.md)

[← 06-4 · Docker and Standalone](../04-Docker-Standalone/README.md) · Next: [06-6 · Settings Reference →](../06-Settings-Reference/README.md)

A theme is one JSON file. Drop it into a folder (standalone) or a ConfigMap (Kubernetes) and it appears in the lobby — no code, no image rebuild.

## Contents

- [Try the example](#try-the-example)
- [Load it on Kubernetes](#load-it-on-kubernetes)
- [Load it without Kubernetes](#load-it-without-kubernetes)
- [Test it before loading](#test-it-before-loading)
- [The file, field by field](#the-file-field-by-field)
- [Objects](#objects)
- [Locks](#locks)
- [Effects](#effects)
- [Story: dialogue, choices, records, endings](#story-dialogue-choices-records-endings)
- [Limits and tips](#limits-and-tips)

## Try the example

[`examples/custom-theme/lantern.json`](../../../examples/custom-theme/lantern.json) is a ten-minute, one-room theme: a table with a note, a set of lanterns, and a door with a 4-digit lock. Use it as a starting point.

## Load it on Kubernetes

The lobby mounts an **optional** ConfigMap named `escape-custom-themes` at `/extra-themes`. Every `<id>.json` key becomes a theme.

```bash
kubectl -n escape-system create configmap escape-custom-themes \
  --from-file=examples/custom-theme/lantern.json
# add more files with more --from-file=…; to update:
kubectl -n escape-system create configmap escape-custom-themes \
  --from-file=examples/custom-theme/lantern.json --dry-run=client -o yaml | kubectl apply -f -
kubectl -n escape-system rollout restart deployment/escape-lobby
```

How a custom theme reaches a room Pod: room Pods do not mount the ConfigMap. When you book a custom theme, the lobby passes the whole theme JSON to the room Pod in the environment variable `ESCAPE_THEME_INLINE`.

> [!NOTE]
> The file name (without `.json`) must equal the theme's `"id"`. Built-in theme ids (`tower`, `rose`, `candy`, `mirror`, `midnight`) cannot be replaced this way.

## Load it without Kubernetes

Point `ESCAPE_EXTRA_THEMES` at a folder:

```bash
mkdir -p my-themes && cp examples/custom-theme/lantern.json my-themes/
ESCAPE_SESSION_PODS=0 ESCAPE_EXTRA_THEMES="$PWD/my-themes" python3 -m server.main
```

With Docker Compose add a volume `- ./my-themes:/extra-themes:ro` (the default path is `/extra-themes`).

A theme file with a JSON error is **skipped** silently, so if your theme does not appear, test it first.

## Test it before loading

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

## The file, field by field

Text fields are **language maps**: `{"en": "…", "ko": "…"}`. Missing languages fall back to English, then Korean. Give at least `en`.

| Field | Type | Example | Notes |
|---|---|---|---|
| `id` | string | `"lantern"` | same as the file name |
| `order` | number | `6` | position in the lobby (built-ins are 1–5) |
| `poster` | string | `"tower"` | reuse a poster: `tower`, `rose`, `candy`, `mirror`, `midnight` |
| `title`, `tagline`, `story`, `genre` | text | | shown on the card |
| `difficulty`, `fear`, `activity` | 0–5 | `1`, `0`, `1` | stars on the card |
| `minutes` | number | `10` | time limit |
| `unlock` | object / null | `{"clears": 1}` | `null` = open from the start |
| `ticket_price` | number | `0` | shop price for a pass |
| `zones` | list of text | `[{"en": "Lantern room"}]` | area names; index = `room.zone` |
| `palette` | object | `{"wall": "stone", "floor": "wood", "light": "#ffb46b", …}` | room colours, fog, sky, optional `hdri` |
| `rooms` | list | see below | one entry per room |
| `spawn` | object | `{"pos": [0, 2], "yaw": 0}` | start point `[x, z]` |
| `speakers` | object | `{"RAVEN": {"name": {…}, "color": "#…", "portrait": "raven"}}` | dialogue speakers |
| `intro`, `scenes` | lines / object | `[{"who": "NARR", "text": {…}}]` | opening cutscene and named scenes |
| `diaries` | object | `{"d_note": {"title": {…}, "text": {…}}}` | records for the journal |
| `items` | object | `{"rope": {"icon": "🪢", "name": {…}, "desc": {…}}}` | inventory items |
| `combos` | list | `[{"a": "rope", "b": "hook", "result": "rope_hook"}]` | A + B → C recipes |
| `objects` | list | see [Objects](#objects) | everything you can interact with |
| `hints` | object | `{"L1": [{…nudge…}, {…answer…}]}` | hint code → 2 levels |
| `endings` | list | see [Story](#story-dialogue-choices-records-endings) | the last one is the fallback |
| `solution`, `expect_ending` | list / string | | used only by tests |

A room:

```json
{"id": "main", "zone": 0, "origin": [0, 0], "size": [6, 6], "h": 3.5,
 "wall": "stone", "floor": "wood", "doors": [], "ambience": ["wind"]}
```

`origin` is the room's centre `[x, z]` in metres; put rooms far apart (the built-ins use 20 m steps) and connect them with `goto` effects.

## Objects

```json
{"id": "exit", "kind": "door", "room": "main", "pos": [0, 0, -3], "rot": 0,
 "name": {"en": "Door"},
 "inspect": {"hint_code": "L1", "text": {"en": "A door with a 4-digit lock."}},
 "lock": {"type": "digits", "length": 4, "answer": "2026",
          "on_open": [{"msg": {"en": "The door swings open!"}}, {"escape": true}]}}
```

| Field | Meaning |
|---|---|
| `kind` | how it looks. Available: `altar barrel bars bed book bookshelf cabinet cage candelabra chair chandelier chart chest cracked_mirror crumbs crystal desk display_case door drawer fireplace floor_tiles grand_door grandfather_clock jar_shelf jewel_box music_box note oven painting petals pillar puzzle_box rose_dome rot_mirror rug rune stained_window standing_mirror table tapestry telescope throne vanity wall_safe wall_text wardrobe window witch_boss witch_sleeping`. Unknown kinds draw a small gold box |
| `pos`, `rot` | `[x, y, z]` metres and degrees. Objects are snapped onto the surface below them |
| `inspect` | `{"text": {…}, "hint_code": "L1"}` |
| `back_text` | text revealed when the player turns the object over in the 3D viewer |
| `diary` | a record id from `diaries`, collected when inspected |
| `pickup` | `{"item": "item_id", "on_take": [effects]}` → the object can be taken |
| `use` | `{"item": "key_id", "on_use": [effects]}` |
| `lock` | see [Locks](#locks) |
| `talk` | dialogue nodes, see [Story](#story-dialogue-choices-records-endings) |
| `toggle` | `{"states": 4}` → a turnable object (mirrors, levers); solved through `toggle_groups` |
| `hidden` | `true` → invisible until a `reveal` effect |

## Locks

| `type` | Input | `answer` example |
|---|---|---|
| `digits` | number dials | `"0820"` |
| `letters` | A–Z dials | `"SALT"` |
| `direction` | ↑ ↓ ← → | `"UURD"` |

Multi-stage puzzle box: use `"stages": [{type, length, answer, on_stage}, …]` instead of a single answer; `on_open` runs after the last stage.
`needs: ["flag"]` and `not_yet_msg` keep a lock closed until something else happened.

## Effects

Lists of effects run when something happens (`on_open`, `on_use`, `on_stage`, a dialogue choice):

`open` · `anim` · `reveal` · `remove` · `give` · `flag` · `unflag` · `msg` · `scene` · `event` · `goto` · `fx` · `boss` · `escape`

Their meaning is listed in [05 · Architecture › The theme engine](../../05-Architecture/README.md#9-the-theme-engine). `{"escape": true}` ends the game and picks the ending.

## Story: dialogue, choices, records, endings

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

- The engine shows the **last** node whose `needs` are all met, so later nodes take over as the story moves on.
- Only choices **with effects** are remembered (and shown with 🔒 *Can't be undone*); choices without effects can be picked again.
- Give every bad choice a later node with `{"unflag": "…"}` so players can always make it right.

Endings are checked in order when the player escapes; the first whose `needs` are all met wins, and the last ending (no `needs`) is the fallback:

```json
"endings": [
  {"id": "bad",  "kind": "bad",    "needs": ["took_crown"], "title": {…}, "lines": […]},
  {"id": "true", "kind": "true",   "needs": ["freed", "d_note"], "title": {…}, "lines": […]},
  {"id": "out",  "kind": "normal", "title": {…}, "lines": […]}
]
```

A `needs` entry can be a flag, an opened object, a record id or an item.

## Limits and tips

- A ConfigMap holds at most **1 MiB** in total — plenty for several themes.
- Achievements only know the five built-in themes; custom themes still give coins, grades, records and endings.
- Big themes are easier to write in Python: see the generator in [`tools/themes/`](../../../tools/themes/) (`common.py`, `theme_*.py`), which writes the built-in JSON files.
- Check the walkthrough in the browser: walk around, make sure nothing overlaps and every clue is readable.

---

Next: [06-6 · Settings Reference →](../06-Settings-Reference/README.md)
