# 09 · Referencia

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | **Español** | [Français](README.fr.md)

[← Documentación](../../README/README.es.md) · Anterior: [08 · Solución de problemas](../../08-Troubleshooting/README/README.es.md)

Tablas de consulta: cada archivo del repositorio, cada script, la API HTTP, las pruebas y los archivos de lanzamiento.

## Contenido

- [Mapa del repositorio](#mapa-del-repositorio)
- [Scripts](#scripts)
- [Herramientas y pruebas](#herramientas-y-pruebas)
- [HTTP API](#http-api)
- [Datos de los temas](#datos-de-los-temas)
- [Traducciones](#traducciones)
- [Archivos de lanzamiento](#archivos-de-lanzamiento)
- [Versiones usadas](#versiones-usadas)

## Mapa del repositorio

```text
Kubernetes-ONCE-UPON-AN-ESCAPE/
├── README.md, README/            README del proyecto en 6 idiomas
├── CHANGELOG/                    registro de cambios en 6 idiomas
├── Dockerfile, .dockerignore     la imagen del juego (vestíbulo + sala)
├── server/                       servidor del juego en Python (solo biblioteca estándar)
│   ├── main.py                   servidor HTTP, rutas, archivos estáticos
│   ├── sessions.py               reservas, Pods de sala, cooperativo, reaper
│   ├── run.py                    motor de reglas (una partida)
│   ├── store.py                  perfiles de jugador, tienda, marcas, clasificación
│   ├── achievements.py           23 logros
│   └── themes.py                 carga de temas, traducción, eliminación de secretos
├── web/                          cliente del navegador
│   ├── index.html                página, import map para three.js
│   ├── css/style.css
│   ├── js/*.js                   15 módulos ES (ver 05 · Arquitectura)
│   ├── i18n/*.json               textos de la interfaz: en ko ja zh-CN es fr
│   └── assets/manifest.json      lista de recursos de Poly Haven que se descargan
├── data/themes/<id>/theme.json   los cinco temas (generados)
├── k8s/escape.yaml               namespaces, RBAC, Deployment del vestíbulo, Service
├── cluster/01…06/                scripts y archivos para montar el clúster
├── scripts/                      build-and-deploy.sh, fetch_assets.py
├── standalone/                   start.bat, start.sh, docker-compose.yml, Dockerfile, README.md
├── desktop/launcher.py           punto de entrada del .exe de Windows
├── examples/custom-theme/        lantern.json — un tema propio pequeño
├── tools/                        build_static.py, build_release.py, themes/ (generador + pruebas)
├── release/v0.1.0/               notas de lanzamiento, zips, sumas de comprobación
├── docs/                         esta documentación
└── .github/                      workflows, formularios de issues, guía de issues, seguridad, cómo contribuir
```

## Scripts

| Script | Se ejecuta en | Qué hace |
|---|---|---|
| [`cluster/01-node-prep/prep-node.sh`](../../../cluster/01-node-prep/prep-node.sh) | cada nodo | fuentes de apt, paquetes, swap desactivado, módulos del kernel, sysctl, `/etc/hosts` |
| [`cluster/02-containerd/setup-containerd.sh`](../../../cluster/02-containerd/setup-containerd.sh) | cada nodo | containerd con `SystemdCgroup` y el `bin_dir` de CNI |
| [`cluster/03-kubernetes/install-kubernetes.sh`](../../../cluster/03-kubernetes/install-kubernetes.sh) | cada nodo | kubeadm / kubelet / kubectl (retenidos), imagen pause, descarga previa, `/root/kubeadm-config.yaml` |
| [`cluster/04-calico/prepare-calico.sh`](../../../cluster/04-calico/prepare-calico.sh) | kube-cp | manifiesto de Calico con el CIDR de Pods `10.244.0.0/16` |
| [`scripts/build-and-deploy.sh`](../../../scripts/build-and-deploy.sh) | kube-cp | construir → importar → distribuir → etiquetar → desplegar → esperar |
| [`scripts/fetch_assets.py`](../../../scripts/fetch_assets.py) | en cualquier sitio | descarga modelos, texturas y HDRIs CC0 de Poly Haven; escribe `index.json` |
| [`standalone/start.sh`](../../../standalone/start.sh) / [`start.bat`](../../../standalone/start.bat) | tu PC | descarga los recursos una vez, arranca el servidor, abre el navegador |
| [`desktop/launcher.py`](../../../desktop/launcher.py) | Windows (como `.exe`) | carpetas de usuario, recursos, puerto libre, servidor, navegador |

## Herramientas y pruebas

| Comando | Propósito |
|---|---|
| `python3 tools/themes/gen.py data/themes` | regenerar los cinco archivos JSON de temas a partir de `theme_*.py` |
| `python3 tools/themes/test_v2.py` | jugar la solución de cada tema con el motor; comprobar finales, integridad de los datos y que ninguna respuesta llega al navegador. Resultado esperado: `PROBLEMS: 0` |
| `python3 tools/themes/check_space.py` | comprobar que los puntos de aparición y de llegada no están dentro de muebles y que las puertas no están bloqueadas. Resultado esperado: `SPACE PROBLEMS: 0` |
| `python3 tools/build_static.py _site` | construir la edición web (añade `--no-assets` para saltarte la descarga) |
| `python3 tools/build_release.py dist` | construir los dos zips de lanzamiento |

## HTTP API

Todas las respuestas son JSON. Las peticiones en modo vestíbulo (salvo `login` y `health`) necesitan la cabecera `X-Player: <url-encoded player id>`. Cualquier petición puede añadir `?lang=<ko|en|ja|zh-CN|es|fr>`.

### Vestíbulo — GET

| Ruta | Devuelve |
|---|---|
| `/api/health` | `{"ok": true, "version": "0.1.0"}` |
| `/api/lobby` | perfil, tarjetas de temas, tienda, logros, títulos, sesión actual |
| `/api/theme/<id>` | el tema **sin** respuestas, pistas, solución ni efectos |
| `/api/session` | `{"session": {theme, mode, pod, node, code, party, …}}` o `null` |
| `/api/leaderboard` | mejores marcas por tema y la clasificación general |
| `/api/rooms` | el Panel de salas: Pods de sala en marcha (`name, theme, player, phase, node, ip`) y salas en memoria |

### Vestíbulo — POST

| Ruta | Cuerpo | Hace |
|---|---|---|
| `/api/login` | `{"name": "Alice"}` | crear o cargar un perfil → `{"ok", "pid", "new", "profile"}` |
| `/api/buy` | `{"item": "uv"}` o `{"item": "ticket_candy"}` | comprar un objeto de la tienda o un pase de tema |
| `/api/look` | `{"skin": 2, "hair": 1, "outfit": "…", "title": "novice", …}` | cambiar el personaje |
| `/api/tutorial_done` | `{}` | marcar el tutorial como visto |
| `/api/reset` | `{}` | reiniciar este perfil |
| `/api/book` | `{"theme": "tower", "use": {"hourglass": 1}}` | empezar una partida → `{"ok", "session", "state"}` |
| `/api/party/join` | `{"code": "KQ7M"}` | unirse a una sala cooperativa |
| `/api/consume` | `{"kind": "hint_ticket"}` | usar un consumible durante una partida |
| `/api/finish` | `{}` | terminar la partida → llaves, nota, final, logros |
| `/api/run/<action>` | ver abajo | se reenvía a la sala |

### Acciones de sala (`/api/run/<action>` → `/room/<action>`)

| Acción | Cuerpo | Devuelve |
|---|---|---|
| `state` | `{}` | el estado completo de la partida (`status, remaining, inventory, opened, revealed, flags, diaries, rev, …`) |
| `inspect` | `{"obj": "telescope"}` | texto, código de pista, diario, si se puede coger / hablar con él / girar |
| `take` | `{"obj": "sheet"}` | `{"ok", "item"}` |
| `use` | `{"item": "brass_key", "obj": "wardrobe"}` | efectos |
| `unlock` | `{"obj": "chest", "code": "0820", "assist": false}` | efectos, o `{"ok": false, "reason": "wrong", "correct": 2}` con la ayuda activada |
| `combine` | `{"a": "bedsheet", "b": "silk_ribbon"}` | el objeto nuevo |
| `toggle` | `{"obj": "mirror_a"}` | nueva dirección, y efectos si se resuelve un grupo |
| `hint` | `{"code": "T1"}` | `{"level", "total", "text"}` |
| `consumable` | `{"kind": "hourglass"}` | aplicado |
| `talk` | `{"obj": "raven"}` | líneas de diálogo y opciones |
| `choose` | `{"obj": "raven", "node": "r1", "choice": "free"}` | respuesta y efectos |
| `boss` | `{"code": "132"}` | siguiente ronda o victoria |
| `boss_timeout` | `{}` | nueva ronda tras una penalización |
| `pos` | `{"x", "z", "yaw", "name", "look"}` | otros jugadores, `rev`, estado, tiempo restante |
| `abandon` | `{}` | rendirse |

Los Pods de sala también responden a `GET /room/health` → `{"ok": true, "theme": "<id>"}` para la readiness probe.

Ejemplo:

```bash
PID=alice
curl -s -X POST localhost:8080/api/login -d '{"name":"Alice"}'
curl -s -X POST -H "X-Player: $PID" localhost:8080/api/book -d '{"theme":"tower"}' | head -c 300
curl -s -X POST -H "X-Player: $PID" localhost:8080/api/run/inspect -d '{"obj":"telescope"}'
```

## Datos de los temas

El formato se describe campo por campo en [06-5 · Temas propios](../../06-Configuration/05-Custom-Themes/README/README.es.md). Ids de los temas integrados: `tower`, `rose`, `candy`, `mirror`, `midnight`.

## Traducciones

| Qué | Dónde | Idiomas |
|---|---|---|
| Interfaz (menús, HUD, mensajes) | `web/i18n/*.json`: 306 claves, generadas desde `tools/themes/ui_keys.py` | los seis |
| Texto de la historia de los temas | `data/themes/*/theme.json` (generado) | coreano e inglés en v0.1.0; los demás recurren al inglés |
| Documentación | `README/`, `docs/**/README/`, `CHANGELOG/`, `.github/issue-guide/` | los seis |

Añadir traducciones de temas: al ejecutar `gen.py`, el generador rellena ja / zh-CN / es / fr a partir de archivos `tools/themes/i18n/<lang>.json` (clave = los 10 primeros dígitos hexadecimales del SHA-1 de la frase en inglés; todavía no existe ninguno). Los pull requests son bienvenidos: mira [CONTRIBUTING](../../../.github/CONTRIBUTING.md).

## Archivos de lanzamiento

| Lanzamiento | Archivo | Contenido |
|---|---|---|
| 🎮 Play v0.1.0 (`play-v0.1.0`) | `OnceUponAnEscape-v0.1.0.exe` | app de Windows (PyInstaller, un solo archivo) |
| | `ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip` | `once-upon-an-escape-standalone/`: Python o Docker |
| | `SHA256SUMS.txt` | sumas de comprobación |
| ☸️ Kubernetes v0.1.0 (`k8s-v0.1.0`) | `ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip` | `once-upon-an-escape/`: scripts del clúster, manifiesto, fuentes de la imagen |
| | `SHA256SUMS.txt` | sumas de comprobación |

Las mismas notas, zips y sumas de comprobación están en [`release/v0.1.0/`](../../../release/v0.1.0/), junto con una copia descomprimida de cada zip para revisarla archivo por archivo.

Verifica una descarga:

```bash
sha256sum -c SHA256SUMS.txt --ignore-missing          # Linux / macOS
```

```powershell
Get-FileHash .\ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip -Algorithm SHA256   # Windows
```

## Versiones usadas

| Componente | Versión |
|---|---|
| Debian | 13 (trixie) |
| Kubernetes (kubeadm, kubelet, kubectl) | 1.34 (probado con 1.34.13) |
| containerd | paquete de Debian |
| Calico | v3.31.5 |
| MetalLB | v0.14.8 |
| Python (imagen) | 3.13-slim; 3.10+ para la edición independiente |
| three.js | 0.170.0 |
| Recursos | Poly Haven, CC0 1.0 |

---

[↑ Documentación](../../README/README.es.md)
