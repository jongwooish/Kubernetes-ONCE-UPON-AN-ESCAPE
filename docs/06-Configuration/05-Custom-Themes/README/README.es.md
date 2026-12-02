# 06-5 · Temas propios

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | **Español** | [Français](README.fr.md)

[← 06-4 · Docker e independiente](../../04-Docker-Standalone/README/README.es.md) · Siguiente: [06-6 · Referencia de ajustes →](../../06-Settings-Reference/README/README.es.md)

Un tema es un archivo JSON. Ponlo en una carpeta (edición independiente) o en un ConfigMap (Kubernetes) y aparecerá en el vestíbulo: sin código y sin reconstruir la imagen.

## Contenido

- [Prueba el ejemplo](#prueba-el-ejemplo)
- [Cárgalo en Kubernetes](#cárgalo-en-kubernetes)
- [Cárgalo sin Kubernetes](#cárgalo-sin-kubernetes)
- [Pruébalo antes de cargarlo](#pruébalo-antes-de-cargarlo)
- [El archivo, campo por campo](#el-archivo-campo-por-campo)
- [Objetos](#objetos)
- [Candados](#candados)
- [Efectos](#efectos)
- [Historia: diálogos, decisiones, registros, finales](#historia-diálogos-decisiones-registros-finales)
- [Límites y consejos](#límites-y-consejos)

## Prueba el ejemplo

[`examples/custom-theme/lantern.json`](../../../../examples/custom-theme/lantern.json) es un tema de diez minutos y una sola sala: una mesa con una nota, un juego de faroles y una puerta con un candado de 4 cifras. Úsalo como punto de partida.

## Cárgalo en Kubernetes

El vestíbulo monta un ConfigMap **opcional** llamado `escape-custom-themes` en `/extra-themes`. Cada clave `<id>.json` se convierte en un tema.

```bash
kubectl -n escape-system create configmap escape-custom-themes \
  --from-file=examples/custom-theme/lantern.json
# añade más archivos con más --from-file=…; para actualizar:
kubectl -n escape-system create configmap escape-custom-themes \
  --from-file=examples/custom-theme/lantern.json --dry-run=client -o yaml | kubectl apply -f -
kubectl -n escape-system rollout restart deployment/escape-lobby
```

Cómo llega un tema propio a un Pod de sala: los Pods de sala no montan el ConfigMap. Cuando reservas un tema propio, el vestíbulo pasa el JSON completo del tema al Pod de sala en la variable de entorno `ESCAPE_THEME_INLINE`.

> [!NOTE]
> El nombre del archivo (sin `.json`) debe ser igual al `"id"` del tema. Los ids de los temas integrados (`tower`, `rose`, `candy`, `mirror`, `midnight`) no se pueden sustituir de esta forma.

## Cárgalo sin Kubernetes

Apunta `ESCAPE_EXTRA_THEMES` a una carpeta:

```bash
mkdir -p my-themes && cp examples/custom-theme/lantern.json my-themes/
ESCAPE_SESSION_PODS=0 ESCAPE_EXTRA_THEMES="$PWD/my-themes" python3 -m server.main
```

Con Docker Compose, añade un volumen `- ./my-themes:/extra-themes:ro` (la ruta por defecto es `/extra-themes`).

Un archivo de tema con un error de JSON se **omite** sin avisar, así que si tu tema no aparece, pruébalo primero.

## Pruébalo antes de cargarlo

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

## El archivo, campo por campo

Los campos de texto son **mapas de idiomas**: `{"en": "…", "ko": "…"}`. Los idiomas que falten recurren al inglés y luego al coreano. Pon al menos `en`.

| Campo | Tipo | Ejemplo | Notas |
|---|---|---|---|
| `id` | cadena | `"lantern"` | igual que el nombre del archivo |
| `order` | número | `6` | posición en el vestíbulo (los integrados son 1–5) |
| `poster` | cadena | `"tower"` | reutiliza un cartel: `tower`, `rose`, `candy`, `mirror`, `midnight` |
| `title`, `tagline`, `story`, `genre` | texto | | se muestran en la tarjeta |
| `difficulty`, `fear`, `activity` | 0–5 | `1`, `0`, `1` | estrellas en la tarjeta |
| `minutes` | número | `10` | tiempo límite |
| `unlock` | objeto / null | `{"clears": 1}` | `null` = abierto desde el principio |
| `ticket_price` | número | `0` | precio del pase en la tienda |
| `zones` | lista de textos | `[{"en": "Lantern room"}]` | nombres de las zonas; índice = `room.zone` |
| `palette` | objeto | `{"wall": "stone", "floor": "wood", "light": "#ffb46b", …}` | colores de la sala, niebla, cielo, `hdri` opcional |
| `rooms` | lista | ver abajo | una entrada por sala |
| `spawn` | objeto | `{"pos": [0, 2], "yaw": 0}` | punto de inicio `[x, z]` |
| `speakers` | objeto | `{"RAVEN": {"name": {…}, "color": "#…", "portrait": "raven"}}` | personajes que hablan en los diálogos |
| `intro`, `scenes` | líneas / objeto | `[{"who": "NARR", "text": {…}}]` | escena de apertura y escenas con nombre |
| `diaries` | objeto | `{"d_note": {"title": {…}, "text": {…}}}` | registros para el diario |
| `items` | objeto | `{"rope": {"icon": "🪢", "name": {…}, "desc": {…}}}` | objetos del inventario |
| `combos` | lista | `[{"a": "rope", "b": "hook", "result": "rope_hook"}]` | recetas A + B → C |
| `objects` | lista | ver [Objetos](#objetos) | todo aquello con lo que puedes interactuar |
| `hints` | objeto | `{"L1": [{…nudge…}, {…answer…}]}` | código de pista → 2 niveles |
| `endings` | lista | ver [Historia](#historia-diálogos-decisiones-registros-finales) | el último es el de respaldo |
| `solution`, `expect_ending` | lista / cadena | | solo los usan las pruebas |

Una sala:

```json
{"id": "main", "zone": 0, "origin": [0, 0], "size": [6, 6], "h": 3.5,
 "wall": "stone", "floor": "wood", "doors": [], "ambience": ["wind"]}
```

`origin` es el centro de la sala `[x, z]` en metros; separa mucho las salas (las integradas usan pasos de 20 m) y conéctalas con efectos `goto`.

## Objetos

```json
{"id": "exit", "kind": "door", "room": "main", "pos": [0, 0, -3], "rot": 0,
 "name": {"en": "Door"},
 "inspect": {"hint_code": "L1", "text": {"en": "A door with a 4-digit lock."}},
 "lock": {"type": "digits", "length": 4, "answer": "2026",
          "on_open": [{"msg": {"en": "The door swings open!"}}, {"escape": true}]}}
```

| Campo | Significado |
|---|---|
| `kind` | qué aspecto tiene. Disponibles: `altar barrel bars bed book bookshelf cabinet cage candelabra chair chandelier chart chest cracked_mirror crumbs crystal desk display_case door drawer fireplace floor_tiles grand_door grandfather_clock jar_shelf jewel_box music_box note oven painting petals pillar puzzle_box rose_dome rot_mirror rug rune stained_window standing_mirror table tapestry telescope throne vanity wall_safe wall_text wardrobe window witch_boss witch_sleeping`. Los tipos desconocidos dibujan una cajita dorada |
| `pos`, `rot` | `[x, y, z]` en metros y grados. Los objetos se ajustan a la superficie que tienen debajo |
| `inspect` | `{"text": {…}, "hint_code": "L1"}` |
| `back_text` | texto que aparece cuando el jugador da la vuelta al objeto en el visor 3D |
| `diary` | un id de registro de `diaries`, que se recoge al inspeccionar |
| `pickup` | `{"item": "item_id", "on_take": [effects]}` → el objeto se puede coger |
| `use` | `{"item": "key_id", "on_use": [effects]}` |
| `lock` | ver [Candados](#candados) |
| `talk` | nodos de diálogo, ver [Historia](#historia-diálogos-decisiones-registros-finales) |
| `toggle` | `{"states": 4}` → un objeto que se puede girar (espejos, palancas); se resuelve con `toggle_groups` |
| `hidden` | `true` → invisible hasta un efecto `reveal` |

## Candados

| `type` | Entrada | Ejemplo de `answer` |
|---|---|---|
| `digits` | ruedas de números | `"0820"` |
| `letters` | ruedas A–Z | `"SALT"` |
| `direction` | ↑ ↓ ← → | `"UURD"` |

Caja de puzle de varias fases: usa `"stages": [{type, length, answer, on_stage}, …]` en vez de una sola respuesta; `on_open` se ejecuta después de la última fase.
`needs: ["flag"]` y `not_yet_msg` mantienen un candado cerrado hasta que ocurra otra cosa.

## Efectos

Listas de efectos que se ejecutan cuando ocurre algo (`on_open`, `on_use`, `on_stage`, una decisión en un diálogo):

`open` · `anim` · `reveal` · `remove` · `give` · `flag` · `unflag` · `msg` · `scene` · `event` · `goto` · `fx` · `boss` · `escape`

Su significado está en [05 · Arquitectura › El motor de temas](../../../05-Architecture/README/README.es.md#9-el-motor-de-temas). `{"escape": true}` termina la partida y elige el final.

## Historia: diálogos, decisiones, registros, finales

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

- El motor muestra el **último** nodo cuyas `needs` se cumplen todas, así que los nodos posteriores toman el relevo a medida que avanza la historia.
- Solo se recuerdan las decisiones **con efectos** (y se muestran con 🔒 *Irreversible*); las decisiones sin efectos se pueden volver a elegir.
- Dale a cada mala decisión un nodo posterior con `{"unflag": "…"}` para que los jugadores siempre puedan arreglarla.

Los finales se comprueban en orden cuando el jugador escapa; gana el primero cuyas `needs` se cumplen todas, y el último final (sin `needs`) es el de respaldo:

```json
"endings": [
  {"id": "bad",  "kind": "bad",    "needs": ["took_crown"], "title": {…}, "lines": […]},
  {"id": "true", "kind": "true",   "needs": ["freed", "d_note"], "title": {…}, "lines": […]},
  {"id": "out",  "kind": "normal", "title": {…}, "lines": […]}
]
```

Una entrada de `needs` puede ser una flag, un objeto abierto, un id de registro o un objeto del inventario.

## Límites y consejos

- Un ConfigMap admite como máximo **1 MiB** en total: de sobra para varios temas.
- Los logros solo conocen los cinco temas integrados; los temas propios siguen dando llaves, notas, registros y finales.
- Los temas grandes son más fáciles de escribir en Python: mira el generador en [`tools/themes/`](../../../../tools/themes/) (`common.py`, `theme_*.py`), que escribe los archivos JSON integrados.
- Revisa el recorrido en el navegador: camina por la sala, asegúrate de que nada se solapa y de que cada pista se puede leer.

---

Siguiente: [06-6 · Referencia de ajustes →](../../06-Settings-Reference/README/README.es.md)
