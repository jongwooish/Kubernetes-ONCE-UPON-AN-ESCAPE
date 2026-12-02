# 07 · Sesiones

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | **Español** | [Français](README.fr.md)

[← Documentación](../../README/README.es.md) · Anterior: [06 · Configuración](../../06-Configuration/README/README.es.md) · Siguiente: [08 · Solución de problemas →](../../08-Troubleshooting/README/README.es.md)

En esta página conviven dos tipos de "sesión":

- **Parte A — Sesiones de juego:** lo que ocurre desde que un jugador inicia sesión hasta que su Pod de sala desaparece.
- **Parte B — Sesiones de desarrollo:** cómo se construyó este proyecto, conversación a conversación, y qué cambió cada vez.

---

# Parte A — Sesiones de juego

## A1. Identidad: apodo → id de jugador

No hay contraseñas. `POST /api/login {"name": "Alice"}` convierte el apodo en un **id de jugador** (`pid`): en minúsculas, los caracteres no admitidos se sustituyen por `_`, como máximo 24 caracteres (`alice`). El perfil es `players/<pid>.json`. El navegador guarda el pid en `localStorage` (`escape.pid`) y lo envía en cada petición en la cabecera `X-Player` (codificado para URL, así que los apodos en coreano, japonés o chino funcionan).

Volver a escribir el mismo apodo continúa el mismo perfil, en cualquier dispositivo que llegue al mismo servidor.

## A2. Ciclo de vida de una sesión de juego

```mermaid
stateDiagram-v2
  [*] --> Reserva: POST /api/book
  Reserva --> SalaPod: Pod Ready (≤ 90 s)
  Reserva --> SalaLocal: Pods desactivados, límite alcanzado,<br>o el Pod falló
  SalaPod --> Jugando
  SalaLocal --> Jugando
  Jugando --> Escapado: efecto escape
  Jugando --> Fracasado: se acabó el tiempo
  Jugando --> Abandonado: rendirse / salir
  Escapado --> Registrado: POST /api/finish
  Fracasado --> Registrado
  Abandonado --> Registrado
  Registrado --> Eliminado: salió el último miembro →<br>kubectl delete pod
  Eliminado --> [*]
```

| Fase | Qué hace el vestíbulo | Dónde mirar |
|---|---|---|
| **Reservar** | comprueba que el tema está desbloqueado, termina cualquier sesión anterior de este jugador (sin registrarla) y crea un **código para unirse** de 4 letras | `sessions.book` |
| **Arrancar la sala** | si `ESCAPE_SESSION_PODS=1` y las salas < `ESCAPE_MAX_ROOMS`: `kubectl apply` de un Pod, `kubectl wait` hasta que esté Ready y lee su IP. Si no (o si algo falla), ejecuta un `Run` en la memoria del vestíbulo | `_start_pod`, `_pod_manifest` |
| **Consumibles** | aplica el reloj de arena / los pases de pista que el jugador eligió llevar | `book` → `action(…, "consumable")` |
| **Jugar** | reenvía cada `/api/run/<action>` a la sala (IP del Pod o memoria) | `sessions.action` |
| **Terminar** | pide a la sala el estado final y escribe en el perfil llaves, nota, registros, finales y logros | `end_session` → `store.finish` |
| **Limpiar** | quita al jugador del grupo; si no queda nadie, elimina el Pod en segundo plano (`--wait=false`) | `end_session` |

## A3. Tres redes de seguridad contra salas olvidadas

Un jugador puede cerrar el navegador en mitad de una partida. Tres cosas se aseguran de que la sala no viva para siempre:

| Red | Cuándo | Quién |
|---|---|---|
| Temporizador del juego | pasados los minutos del tema, el estado de la partida pasa a `failed` | `Run._tick` |
| Hilo **reaper** | cada 60 s, termina las sesiones con más de *minutos + 30 min* (+60 min para grupos cooperativos) | `sessions.reap` |
| `activeDeadlineSeconds` | Kubernetes mata el Pod tras *minutos × 60 + 1800* segundos | especificación del Pod de sala |

El reaper está protegido para que una sesión defectuosa nunca pueda detenerlo (`_reap_once` dentro de `try/except`).

## A4. Sesiones cooperativas

```mermaid
sequenceDiagram
  participant A as Alice (anfitriona)
  participant L as Vestíbulo
  participant R as Pod de sala
  participant B as Bob
  A->>L: reserva "tower" → código KQ7M
  L->>R: crear el Pod
  B->>L: POST /api/party/join {code:"KQ7M"}
  L->>L: el mismo objeto de sesión para los dos pids
  loop cada 300 ms
    A->>L: /api/run/pos
    B->>L: /api/run/pos
    L->>R: pos → players, rev
  end
  B->>L: finish (salir)
  L->>L: Bob queda registrado como "abandonado", Alice sigue jugando
  A->>L: finish (escapó)
  L->>R: kubectl delete pod (último miembro)
```

- Todos los miembros del grupo comparten una entrada de `SESSIONS`; todos apuntan a la misma sala.
- `ESCAPE_MAX_PARTY` (4 por defecto) limita los miembros; el quinto recibe *La sala está llena (máx. 4).*
- Unirse estando ya en otra sesión termina primero esa sesión.
- Un miembro que sale mientras la partida sigue en `playing` queda registrado como **abandonado**; la sala sigue en marcha para los demás.

## A5. Qué se guarda y cuándo

Los perfiles los escribe **solo el vestíbulo**, en JSON y de forma atómica (escribe en `.tmp` y luego renombra):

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

| Momento | Qué se escribe |
|---|---|
| primer inicio de sesión | un perfil nuevo con 200 llaves y 1 pase de pista |
| compra en la tienda, cambio de personaje, tutorial terminado | ese cambio |
| partida terminada (escapado, fracasado o abandonado) | llaves, partidas jugadas, estadísticas, registros encontrados, temas superados y mejores tiempos, finales, logros |
| *Ajustes → Reiniciar progreso* | un perfil nuevo con el mismo nombre |

Los Pods de sala nunca escriben archivos: si uno se cae, no se pierde nada del disco.

## A6. Cuando el vestíbulo se reinicia

Las sesiones activas viven en la memoria del vestíbulo. Si el Pod del vestíbulo se reinicia (actualización, `set env`, reinicio del nodo):

- los perfiles del disco están a salvo;
- las partidas en curso se pierden: los jugadores vuelven a la pantalla de título y reservan de nuevo;
- sus Pods de sala antiguos quedan huérfanos hasta que `activeDeadlineSeconds` los elimina. `build-and-deploy.sh` los elimina en el acto; a mano: `kubectl -n escape-rooms delete pod -l app=escape-room`.

Por eso el vestíbulo funciona con `replicas: 1` y `strategy: Recreate`. Guardar las sesiones en un almacén externo (Redis, una base de datos) permitiría varias réplicas del vestíbulo: es una idea de la hoja de ruta.

## A7. Observar las sesiones en directo

```bash
kubectl -n escape-rooms get pods -L theme,player -o wide -w
kubectl -n escape-system logs deploy/escape-lobby -f
curl -s http://192.168.126.100/api/rooms | python3 -m json.tool    # el Panel de salas
```

---

# Parte B — Sesiones de desarrollo

Cómo creció el proyecto, en el orden en que ocurrió. Cada paso indica qué notó el jugador o el operador del clúster, y qué se cambió. Los detalles de cada corrección están en [08 · Solución de problemas](../../08-Troubleshooting/README/README.es.md) y en el [registro de cambios](../../../CHANGELOG/CHANGELOG.es.md).

```mermaid
timeline
  title De un laboratorio de clúster a ONCE UPON AN ESCAPE v0.1.0
  Clúster : 3 VMs en VMware : kubeadm, Calico, MetalLB : app de prueba en .100
  Primer juego : prototipo ORBIT : una sala por tema : vestíbulo + Pods de sala
  Rediseño : temas de cuentos : 4 zonas cada uno : historia, finales, cooperativo
  Pulido : primera persona, sin manos : animaciones : retratos de personajes
  Juego limpio : las decisiones se pueden deshacer : limpieza de errores
  Ediciones : web, .exe de Windows : independiente
  Publicación : GitHub, 6 idiomas : dos lanzamientos
```

| # | Sesión | Qué pasó | Resultado |
|---|---|---|---|
| 1 | **Montar el clúster** | Tres VMs Debian 13 en el NAT de VMware. Problemas: apt apuntando al DVD, `kubectl` en un worker, la ruta CNI de Calico, Pods atascados en `ContainerCreating`, el hangul mostrado como `♦` en la consola | los scripts `cluster/01–06` y sus correcciones |
| 2 | **Primer juego en el clúster** | Un primer prototipo (*ORBIT*) demostró la idea: un vestíbulo que crea **un Pod por reserva** detrás de una IP de MetalLB. Un fallo por las variables de Service `ORBIT_*` inyectadas llevó a `enableServiceLinks: false` | la arquitectura de vestíbulo / Pods de sala |
| 3 | **"Que sea un escape room de verdad"** | Comentarios: una sala por tema se quedaba corta; más historia, personalización del personaje, un sistema de ayuda para combinar con `Tab`, logros, un 3D mucho mejor | cinco temas de cuentos × cuatro zonas, escenas, diarios, diálogos con NPCs, tres finales, tutorial, 23 logros, tienda y cosméticos, cooperativo, recursos CC0 fotoescaneados |
| 4 | **Repaso gráfico** | "Demasiadas cosas en una imagen; las manos son demasiado brillantes; los libros flotan" | primera persona pura sin manos, la luz del farol movida por encima de la cabeza, objetos ajustados a las superficies, modelos duplicados eliminados, animaciones de candados / puertas / cajas |
| 5 | **Atascado entre salas** | Volver de la zona 2 a la zona 1 dejaba al jugador sin poder moverse | punto de llegada sacado del escritorio, trampilla movida, `nearestFree()` y una salida de solapamientos en el movimiento, prueba `check_space.py` |
| 6 | **Aprender de otros juegos** | Se estudiaron juegos de escape populares: retratos de quien habla encima del texto, símbolos de pistas más claros, códigos de pista | retratos para cada personaje, símbolos pista ↔ candado, visor 3D de objetos con pistas en el reverso |
| 7 | **"Siempre debe poder resolverse"** | La opción *Later* del cuervo bloqueaba la otra opción | solo se registran las decisiones con efectos, 🔒 marca las decisiones definitivas, un **diálogo de redención** en cada tema deshace la mala decisión; limpieza completa de errores (fugas de manejadores de teclas, rendirse en cooperativo, robustez del reaper, fallo en el registro de logs, etiquetas de Pod con nombres coreanos, puzles solo en inglés sustituidos por números) |
| 8 | **Dos ediciones** | "¿Puede conseguirlo sin Kubernetes la gente que solo quiere jugar?" | edición web (reglas en el navegador), `.exe` de Windows, zip independiente; la edición Kubernetes sigue siendo el proyecto principal |
| 9 | **Publicación** | Repositorio en GitHub, documentación en seis idiomas, formularios de issues, dos lanzamientos | este repositorio |

---

Siguiente: [08 · Solución de problemas →](../../08-Troubleshooting/README/README.es.md)
