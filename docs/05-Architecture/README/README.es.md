# 05 · Arquitectura

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | **Español** | [Français](README.fr.md)

[← Documentación](../../README/README.es.md) · Anterior: [04 · Conceptos](../../04-Concepts/README/README.es.md) · Siguiente: [06 · Configuración →](../../06-Configuration/README/README.es.md)

Cómo está hecho el juego: el servidor, el cliente del navegador, el motor de temas, y cómo el mismo código funciona en cuatro ediciones.

## Contenido

1. [Objetivos de diseño](#1-objetivos-de-diseño)
2. [Un solo código, cuatro ediciones](#2-un-solo-código-cuatro-ediciones)
3. [La edición Kubernetes](#3-la-edición-kubernetes)
4. [Módulos del servidor](#4-módulos-del-servidor)
5. [Módulos del cliente del navegador](#5-módulos-del-cliente-del-navegador)
6. [Qué pasa cuando abres un candado](#6-qué-pasa-cuando-abres-un-candado)
7. [Reservar un tema](#7-reservar-un-tema)
8. [Sincronización cooperativa](#8-sincronización-cooperativa)
9. [El motor de temas](#9-el-motor-de-temas)
10. [Mantener las respuestas en secreto](#10-mantener-las-respuestas-en-secreto)
11. [Pipeline gráfico](#11-pipeline-gráfico)
12. [El motor sin conexión de la edición web](#12-el-motor-sin-conexión-de-la-edición-web)
13. [La app de Windows](#13-la-app-de-windows)
14. [Pipeline de construcción y lanzamiento](#14-pipeline-de-construcción-y-lanzamiento)

---

## 1. Objetivos de diseño

| Objetivo | Decisión |
|---|---|
| Fácil de ejecutar en cualquier sitio | **Solo la biblioteca estándar** de Python: sin `pip install`, sin framework |
| Una carga de trabajo real de Kubernetes | cada reserva crea y elimina un **Pod real** a través de la API de Kubernetes |
| Puzles justos | las respuestas se **comprueban en el servidor**; el navegador nunca las recibe |
| Bonito pero ligero | el dibujo 3D ocurre **en el navegador** (three.js); el servidor solo comprueba reglas |
| El mismo juego en todas partes | un solo motor de reglas (`server/run.py`) que usan el vestíbulo, los Pods de sala, la edición independiente y la app de Windows; una adaptación fiel a JavaScript para la edición web |
| Contenido sin código | los temas son **datos JSON**; un tema se puede añadir con un ConfigMap |

## 2. Un solo código, cuatro ediciones

```mermaid
flowchart TB
  subgraph CODE["El mismo repositorio"]
    S[server/*.py<br>reglas + HTTP]
    W[web/<br>cliente three.js]
    D[data/themes/*.json]
  end
  CODE --> K8S["☸️ Kubernetes<br>Pod del vestíbulo + Pods de sala"]
  CODE --> SA["🐍 Independiente<br>un proceso de Python"]
  CODE --> EXE["🪟 App de Windows<br>.exe de PyInstaller"]
  CODE --> WEB["🌐 Edición web<br>GitHub Pages, sin servidor"]
```

| | Dónde se ejecutan las reglas | Dónde viven las salas | Partidas guardadas | Cooperativo |
|---|---|---|---|---|
| ☸️ Kubernetes | Pod del vestíbulo + **un Pod de sala por reserva** | namespace `escape-rooms` | hostPath `/var/lib/escape` en `kube-cp` | ✅ |
| 🐍 Independiente | un proceso de Python | en memoria (`ESCAPE_SESSION_PODS=0`) | `.save/` o `./save/` | ✅ |
| 🪟 App de Windows | un proceso de Python dentro del `.exe` | en memoria | `%LOCALAPPDATA%\OnceUponAnEscape\save` | ✅ |
| 🌐 Web | el navegador (`web/js/offline.js`) | en la página | `localStorage` | — |

El cambio entre "Pod de sala" y "en memoria" es una sola variable de entorno. Si crear un Pod falla (o se alcanza el límite `ESCAPE_MAX_ROOMS`), el vestíbulo **recurre automáticamente a una sala en memoria**, así que nunca se rechaza a un jugador.

## 3. La edición Kubernetes

```mermaid
flowchart LR
  B([Navegador]) -->|http://192.168.126.100| LB[IP de MetalLB]
  LB --> SVC[Service escape :80]
  SVC --> L["Pod escape-lobby :8080<br>ESCAPE_MODE=lobby<br>web · tienda · reservas · perfiles"]
  L -->|kubectl apply / wait / delete| API[(API de Kubernetes)]
  API --> R1["room-tower-a1b2c3<br>ESCAPE_MODE=room"]
  API --> R2["room-mirror-d4e5f6<br>ESCAPE_MODE=room"]
  L -->|POST /room/&lt;action&gt;| R1
  L -->|POST /room/&lt;action&gt;| R2
  L --- P[(/save<br>players/*.json)]
```

- El **vestíbulo** sirve el cliente web, guarda los perfiles de jugador, vende los objetos de la tienda y es dueño de la lista de sesiones activas.
- Un **Pod de sala** ejecuta exactamente un `Run` (un tema, una partida) y nada más. No tiene disco ni Service.
- El navegador solo habla con el vestíbulo. El vestíbulo reenvía las acciones de juego al Pod de sala correcto por su IP de Pod.

## 4. Módulos del servidor

Todo en [`server/`](../../../server/): unas 1.300 líneas de Python.

| Archivo | Función |
|---|---|
| `main.py` | Servidor HTTP (`ThreadingHTTPServer`). Sirve `web/`, enruta `/api/*` en modo vestíbulo y `/room/*` en modo sala, y sirve `/assets/` desde `ESCAPE_ASSET_DIR` cuando está definido |
| `sessions.py` | Reservas. Crea Pods de sala (`_pod_manifest`, `_start_pod`), reenvía acciones (`action` → `_room_call`), códigos para unirse en cooperativo, termina sesiones, un **reaper** en segundo plano que elimina sesiones olvidadas, y el panel de salas (`rooms`) |
| `run.py` | **El motor de reglas.** Un `Run` = una partida: inventario, candados abiertos, flags, interruptores, pistas, diarios, diálogos, decisiones, jefe, finales, posiciones cooperativas, contador `rev`. `dispatch(action, body)` asigna las acciones HTTP a métodos |
| `store.py` | Perfiles de jugador (un JSON por apodo): llaves, tienda, cosméticos, desbloqueos, marcas, finales, diarios, notas, clasificación |
| `achievements.py` | 23 logros: una función `check(profile, context)` y una recompensa para cada uno |
| `themes.py` | Carga `data/themes/*/theme.json` y los temas propios de `/extra-themes`; `public()` quita todo lo secreto antes de enviar un tema al navegador |

## 5. Módulos del cliente del navegador

Todo en [`web/js/`](../../../web/js/): módulos ES, sin paso de compilación. three.js 0.170 llega desde un CDN mediante un import map en `index.html`.

| Archivo | Función |
|---|---|
| `main.js` | Bucle del juego y pegamento: inicio de sesión → vestíbulo → sala, entrada, temporizadores, consultas cooperativas, aplicar los resultados del servidor |
| `api.js` | Envoltorio de `fetch` con la cabecera `X-Player`; cambia a `offline.js` en la edición web |
| `offline.js` | Adaptación a JavaScript de `run.py` + `store.py` + `achievements.py` para la edición web |
| `world.js` | Escena de three.js: salas, luces, HDRI, posprocesado, colisiones, puertas, cámara, otros jugadores |
| `props.js` | Construye cada objeto (escritorio, cofre, espejo …) a partir de modelos glTF o formas integradas, más las animaciones |
| `assets.js` / `materials.js` | Carga los modelos, texturas PBR y HDRIs descargados de Poly Haven; si faltan, usa materiales procedurales |
| `avatar.js` | Personaje 3D para la vista previa y para los compañeros en cooperativo |
| `hud.js` | Ventanas del juego: inspeccionar, visor 3D de objetos, candados, teléfono de pistas, diario, avisos |
| `screens.js` | Título, inicio de sesión, pestañas del vestíbulo, tienda, personaje, logros, clasificación, ajustes, tutorial, resultados |
| `story.js` / `portraits.js` | Escenas y diálogos con retratos de los personajes (SVG) |
| `posters.js` | Ilustraciones de los carteles de los temas |
| `sfx.js` | Efectos de sonido y ambiente de las salas hechos con WebAudio (sin archivos de audio) |
| `i18n.js` / `settings.js` | Textos en seis idiomas desde `web/i18n/*.json`; ajustes en `localStorage` |

## 6. Qué pasa cuando abres un candado

```mermaid
sequenceDiagram
  autonumber
  participant B as Navegador (main.js)
  participant L as Vestíbulo (sessions.action)
  participant R as Pod de sala (run.Run)
  B->>L: POST /api/run/unlock {obj:"chest", code:"0820"}<br>X-Player: <tu id>
  L->>L: buscar tu sesión → IP del Pod
  L->>R: POST http://10.244.1.23:8080/room/unlock
  R->>R: normalizar el código, compararlo con la respuesta
  R-->>L: {ok:true, effects:[{open:"chest"}, {reveal:"letter"}], state:{…, rev:42}}
  L-->>B: el mismo JSON
  B->>B: reproducir la animación de apertura, mostrar el objeto nuevo, actualizar el HUD
```

- La respuesta se queda dentro del Pod de sala. El navegador solo sabe *si* el código era correcto.
- Cada acción con éxito devuelve el **estado nuevo completo** y aumenta `rev`.

## 7. Reservar un tema

```mermaid
sequenceDiagram
  autonumber
  participant B as Navegador
  participant L as Vestíbulo
  participant K as API de Kubernetes
  participant R as Nuevo Pod de sala
  B->>L: POST /api/book {theme:"tower", use:{hourglass:1}}
  L->>L: ¿tema desbloqueado? ¿salas < ESCAPE_MAX_ROOMS?
  L->>K: kubectl apply (Pod room-tower-xxxxxx)
  K->>R: programar en un nodo con escape.io/image=ready, arrancar el contenedor
  L->>K: kubectl wait --for=condition=Ready (≤ 90 s)
  R-->>K: readiness /room/health OK
  L->>K: obtener la IP del Pod
  L-->>B: {ok, session:{mode:"pod", pod, node, code:"KQ7M"}, state}
  Note over B,R: … jugando …
  B->>L: POST /api/finish
  L->>R: estado final
  L->>L: store.finish → llaves, nota, final, logros
  L->>K: kubectl delete pod (sin esperar)
```

El ciclo de vida completo, con los tiempos agotados, el reaper y la salida del cooperativo, está en [07 · Sesiones](../../07-Sessions/README/README.es.md).

## 8. Sincronización cooperativa

El cooperativo usa **consultas periódicas** (polling), no WebSockets, para no salir de la biblioteca estándar.

| Temporizador | Intervalo | Petición | Propósito |
|---|---|---|---|
| `tick` | 250 ms | (local) | mostrar el tiempo, avisos |
| `sendPos` | 300 ms | `POST /api/run/pos` | enviar mi posición, recibir las de los compañeros, `rev`, estado, tiempo restante |
| `sync` | 5 s | `POST /api/run/state` | estado completo como red de seguridad |

Cuando `pos` devuelve un **`rev` distinto**, el cliente pide el estado completo de inmediato. Así, cuando un compañero abre un candado, todos lo ven en unos 0,3 segundos. Los compañeros que no han enviado su posición en 6 segundos desaparecen de la vista.

Todos los miembros de un grupo comparten **un solo `Run`** (en un Pod de sala). Salir solo registra *abandonado* para ese jugador; el Pod se elimina cuando sale el último miembro.

## 9. El motor de temas

Un tema es un archivo JSON ([`data/themes/<id>/theme.json`](../../../data/themes/)) generado por [`tools/themes/`](../../../tools/themes/). Partes principales:

| Clave | Contenido |
|---|---|
| `title`, `tagline`, `story`, `genre`, `difficulty`, `fear`, `activity`, `minutes`, `unlock`, `ticket_price` | información de la tarjeta |
| `zones`, `rooms`, `spawn`, `palette`, `decor` | las cuatro zonas, su tamaño y aspecto |
| `objects` | todo lo que puedes inspeccionar: `inspect`, `take`, `lock` (o `lock.stages`), `use`, `talk`, `toggle`, `hidden` |
| `items`, `combos` | objetos del inventario y recetas A + B → C |
| `toggle_groups` | mecanismos que se resuelven con una combinación de objetos girados |
| `speakers`, `intro`, `scenes`, `diaries`, `endings` | historia: retratos, escenas, registros, finales con `needs` |
| `hints` | código de pista → lista de niveles de pista |
| `solution`, `expect_ending` | el camino completo de la solución, usado por las pruebas automáticas |

Lo que ocurre se escribe como una lista de **efectos**:

| Efecto | Significado |
|---|---|
| `open` / `anim` | abrir un objeto / reproducir su animación |
| `reveal` / `remove` | mostrar un objeto oculto / quitar uno |
| `give` | poner un objeto en el inventario |
| `flag` / `unflag` | activar o borrar una flag de la historia (decisiones, finales) |
| `msg` | mostrar un mensaje |
| `scene` / `event` | reproducir una escena / registrar un evento para los logros |
| `goto` | mover al jugador (zona nueva) |
| `fx` | sonido, parpadeo de luz, sacudida de cámara |
| `boss` | empezar una pelea contra un jefe |
| `escape` | la salida: termina la partida y decide el final |

Un diálogo (`talk`) es una lista de nodos. El motor elige el nodo más avanzado cuyas `needs` se cumplen. Una decisión solo se registra cuando tiene efectos; eso es lo que permite repetir *"Not yet…"* y que los **diálogos de redención** (`unflag`) deshagan una mala decisión.

`tools/themes/test_v2.py` juega la `solution` de cada tema con el motor real y comprueba que se alcanza el final esperado; `check_space.py` comprueba que ningún objeto ni punto de aparición se solapa con los muebles.

## 10. Mantener las respuestas en secreto

Antes de enviar un tema al navegador, `themes.public()` quita:

- cada `answer` de los candados (también dentro de `stages`) y los efectos `on_stage`,
- `hints`, `solution`, las soluciones de `toggle_groups`,
- los **efectos** de escenas y diálogos (el navegador ve el texto, no lo que va a desbloquear).

El navegador le pregunta todo al servidor. En la edición web las reglas se ejecutan en el navegador por diseño, así que un jugador decidido podría leer los datos: esa edición es por comodidad, no para competir.

## 11. Pipeline gráfico

```mermaid
flowchart LR
  A[Poly Haven CC0<br>modelos · texturas · HDRIs] -->|scripts/fetch_assets.py| I[web/assets/ph/*<br>+ index.json]
  I --> G[GLTFLoader / RGBELoader]
  G --> S[Escena three.js<br>materiales PBR, sombras]
  S --> P[EffectComposer]
  P --> P1[GTAO<br>oclusión ambiental]
  P1 --> P2[Outline<br>resaltado]
  P2 --> P3[UnrealBloom<br>resplandor]
  P3 --> P4[SMAA<br>antialiasing]
  P4 --> O[Pantalla]
```

- `fetch_assets.py` lee [`web/assets/manifest.json`](../../../web/assets/manifest.json): 61 modelos (1k), 16 texturas (2k), 8 HDRIs (1k). Escribe `index.json` con URLs **relativas**, así que los mismos archivos funcionan bajo `/`, bajo una subruta de GitHub Pages y desde el `.exe`.
- Los objetos se ajustan a las superficies con ray casting, así que los libros quedan sobre las mesas en vez de flotar.
- **Calidad gráfica** activa o desactiva las partes costosas: *Baja* = solo bloom, *Media* = + contorno dorado en el objeto apuntado y SMAA, *Alta (realista)* = + oclusión ambiental (GTAO) y sombras suaves en tiempo real.
- Que falten recursos nunca bloquea el juego: cada objeto tiene una forma de respaldo integrada.

## 12. El motor sin conexión de la edición web

`tools/build_static.py` copia `web/`, escribe los datos de los temas como `data/themes/<id>.json` más `index.json`, y fija `window.ESCAPE_STATIC = true`. En ese modo, `api.js` envía cada llamada a `offlineCall()` en `offline.js`, que implementa las mismas reglas que el servidor de Python y guarda los perfiles en `localStorage`.

Una prueba en Node.js juega los cinco temas con `offline.js` y compara llaves, notas y finales con el servidor de Python: los dos dan los mismos resultados.

## 13. La app de Windows

[`desktop/launcher.py`](../../../desktop/launcher.py), empaquetado por PyInstaller en un solo `.exe`:

1. Fija `ESCAPE_SAVE_DIR` y `ESCAPE_ASSET_DIR` en `%LOCALAPPDATA%\OnceUponAnEscape\…` y `ESCAPE_SESSION_PODS=0`.
2. En el primer arranque, ejecuta `fetch_assets.py` para descargar los recursos 3D en esa carpeta.
3. Busca un puerto libre desde el 8080 hacia arriba y arranca `server.main`.
4. Abre el navegador predeterminado.

## 14. Pipeline de construcción y lanzamiento

| Workflow | Disparador | Qué hace |
|---|---|---|
| [`pages.yml`](../../../.github/workflows/pages.yml) | push a `main` | `tools/build_static.py` → despliega la edición web en GitHub Pages |
| [`release.yml`](../../../.github/workflows/release.yml) | etiqueta `play-v*` | construye el `.exe` en Windows + el zip independiente → lanzamiento **🎮 Play** con `RELEASE_NOTES_PLAY.md` y `SHA256SUMS.txt` |
| [`release.yml`](../../../.github/workflows/release.yml) | etiqueta `k8s-v*` | construye el zip de Kubernetes → lanzamiento **☸️ Kubernetes** con `RELEASE_NOTES_K8S.md` y `SHA256SUMS.txt` |
| [`privacy-check.yml`](../../../.github/workflows/privacy-check.yml) | push a `main` / PR | falla si se suben claves, tokens o rutas privadas |

`tools/build_release.py` construye los dos zips, cada uno con una sola carpeta de primer nivel (`once-upon-an-escape/` y `once-upon-an-escape-standalone/`) y sin zips anidados.

---

Siguiente: [06 · Configuración →](../../06-Configuration/README/README.es.md)
