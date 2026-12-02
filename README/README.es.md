<div align="center">

# Kubernetes: ONCE UPON AN ESCAPE

**Cinco cuentos. Cinco salas cerradas. Un Pod de Kubernetes privado para cada jugador.**

Un escape room 3D en primera persona en tu navegador, con un proyecto práctico de Kubernetes detrás.

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | **Español** | [Français](README.fr.md)

![Release](https://img.shields.io/github/v/release/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE?style=for-the-badge&color=e8c77a) ![Kubernetes](https://img.shields.io/badge/Kubernetes-1.34-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white) ![Docker](https://img.shields.io/badge/Docker%20%2F%20Podman-2496ED?style=for-the-badge&logo=docker&logoColor=white) ![three.js](https://img.shields.io/badge/three.js-r170-000000?style=for-the-badge&logo=threedotjs&logoColor=white) ![Python](https://img.shields.io/badge/Python-stdlib%20only-3776AB?style=for-the-badge&logo=python&logoColor=white) ![Languages](https://img.shields.io/badge/UI-6%20languages-8A2BE2?style=for-the-badge) [![License: MIT](https://img.shields.io/badge/License-MIT-2ea44f?style=for-the-badge)](../LICENSE)

[▶ Jugar en el navegador](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/) · [Descargas](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases) · [Documentación](../docs/README/README.es.md) · [Cambios](../CHANGELOG/CHANGELOG.es.md) · [Informar de un problema](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)

[![Play in browser](https://img.shields.io/badge/▶_Jugar_en_el_navegador-sin_instalar-e8c77a?style=for-the-badge)](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/) [![Download for Windows](https://img.shields.io/badge/⬇_Windows_.exe-Play_v0.1.0-0078D4?style=for-the-badge&logo=windows&logoColor=white)](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe) [![Kubernetes edition](https://img.shields.io/badge/☸_Kubernetes_zip-k8s_v0.1.0-326CE5?style=for-the-badge&logo=kubernetes&logoColor=white)](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip)

<img src="../docs/images/title.jpg" width="880" alt="Pantalla de título">

</div>

> 💬 **¿Encontraste un error, te atascaste o tienes una idea?** [Abre un issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose); cualquiera de los 6 idiomas vale. Mira [Cómo informar de un problema](#cómo-informar-de-un-problema).

## Contenido

- [Elige cómo quieres jugar](#elige-cómo-quieres-jugar)
- [🎮 Solo quiero jugar](#-solo-quiero-jugar)
- [☸️ Ejecutarlo en Kubernetes / Docker](#️-ejecutarlo-en-kubernetes--docker)
- [Qué incluye](#qué-incluye)
- [Arquitectura](#arquitectura)
- [Capturas](#capturas)
- [Documentación](#documentación)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Cómo informar de un problema](#cómo-informar-de-un-problema)
- [Hoja de ruta](#hoja-de-ruta)
- [Créditos y licencia](#créditos-y-licencia)
- [Autor](#autor)

---

## Elige cómo quieres jugar

| Quiero… | Usa | Necesitas |
|---|---|---|
| **Jugar ya mismo** | [▶ Edición web](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/) | Un navegador. Nada que instalar |
| Jugar en Windows con doble clic | [⬇ `OnceUponAnEscape-v0.1.0.exe`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe) | Windows 10/11 (64 bits) |
| Jugar con amigos en la misma Wi-Fi | la app de Windows, o [⬇ `…-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) | app de Windows, Python 3.10+ **o** Docker |
| Aprender Kubernetes con una carga real | [⬇ `…-k8s.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip) | Un clúster kubeadm (guía incluida) |

La historia, los acertijos, los finales y los logros son iguales en todas partes. Solo cambia *dónde se ejecutan las salas*. Todas las ediciones necesitan internet en el navegador (three.js y las fuentes vienen de un CDN).

Todos los archivos y sumas de comprobación: [🎮 Play v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0) · [☸️ Kubernetes v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/k8s-v0.1.0)

## 🎮 Solo quiero jugar

**1. Edición web (recomendada)** — abre **https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/** y pulsa *Entrar*.
Tu progreso se guarda en ese navegador. La edición web no tiene cooperativo.

**2. App de Windows** — [descarga `OnceUponAnEscape-v0.1.0.exe`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe) y haz doble clic. Sin Python, sin Docker, sin instalación: un solo archivo.
El primer arranque descarga los recursos 3D (unos minutos) y luego se abre el navegador solo. Windows puede mostrar *"Windows protegió su PC"* porque el archivo no tiene firma de código: pulsa **Más información → Ejecutar de todas formas**.

**3. Independiente (Linux / macOS / Docker)** — descomprime [`ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) y luego:

```bash
start.bat                         # Windows (doble clic)
./start.sh                        # Linux / macOS
docker compose up -d --build      # o con Docker / Podman
```

Tus amigos abren `http://<IP-de-tu-PC>:8080/` y escriben el **código de 4 letras** que aparece arriba a la derecha en tu sala.

Controles: `WASD` mover · `Shift` correr · `E`/clic examinar · `1–8` sostener objeto · `Tab` combinar · `H` teléfono de pistas · `J` diario · `F1` ayuda · `Esc` pausa.
Guía completa: [docs/02-How-to-Play](../docs/02-How-to-Play/README/README.es.md) · Pistas sin spoilers: [docs/03-Game-Guide](../docs/03-Game-Guide/README/README.es.md)

## ☸️ Ejecutarlo en Kubernetes / Docker

Cada vez que un jugador reserva un tema, el vestíbulo pide a Kubernetes un **Pod de sala privado** para ese jugador (o grupo) y lo borra cuando termina la partida.

```bash
# en el nodo del plano de control (kube-cp), como root
unzip ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip && cd once-upon-an-escape     # descarga: lanzamiento k8s-v0.1.0
sed -i 's/\r$//' scripts/*.sh                 # solo si los archivos pasaron por Windows
./scripts/build-and-deploy.sh                  # DISTRIBUTE=0 deja todas las salas en kube-cp
# → abre http://192.168.126.100/
```

| Paso | Guía |
|---|---|
| 0. ¿Nuevo en contenedores o Kubernetes? Empieza por la teoría sencilla | [04 · Conceptos](../docs/04-Concepts/README/README.es.md) · [05 · Arquitectura](../docs/05-Architecture/README/README.es.md) |
| 1. Montar un clúster kubeadm de 3 nodos en VMware (Debian 13, Calico, MetalLB) | [01-Cluster-Setup](../docs/06-Configuration/01-Cluster-Setup/README/README.es.md) |
| 2. Construir la imagen y desplegar el juego | [02-Deploy-Game](../docs/06-Configuration/02-Deploy-Game/README/README.es.md) |
| 3. Pods de sala en los workers, cooperativo, límites, temas propios | [03-Rooms-and-Scaling](../docs/06-Configuration/03-Rooms-and-Scaling/README/README.es.md) |
| Cómo funcionan las sesiones y los Pods de sala | [07-Sessions](../docs/07-Sessions/README/README.es.md) |

> [!IMPORTANT]
> `192.168.126.0/24` (y `192.168.126.100` para el juego) es **la subred NAT de VMware del autor**. La tuya probablemente sea distinta: mira primero [01-Cluster-Setup](../docs/06-Configuration/01-Cluster-Setup/README/README.es.md#comprueba-primero-tu-subred).

## Qué incluye

- **5 temas × 4 zonas** — The Girl in the High Tower · The Castle of the Rose and the Beast · The Witch of the Candy House (terror) · The Queen in the Mirror · The Midnight Ball (combate final)
- **Historia** — retratos de quien habla en cada diálogo, diarios y cartas para coleccionar, decisiones con consecuencias, **3 finales por tema** (verdadero / normal / malo). Una mala decisión siempre se puede arreglar
- **Mecánicas reales de escape room** — candados de números, letras y direcciones, cajas de varias etapas, escritura UV, espejos giratorios, combinar objetos, teléfono de pistas con códigos, símbolos pista ↔ candado
- **Aspecto y ambiente** — muebles fotoescaneados CC0, materiales PBR e iluminación HDRI de Poly Haven, sombras en tiempo real, oclusión ambiental, polvo, ambiente sonoro y efectos
- **Progreso** — perfiles por apodo, 23 logros y títulos, personalización con vista previa 3D, tienda, clasificaciones
- **Cooperativo** — hasta 4 jugadores en el mismo Pod de sala con un código
- **6 idiomas** — English, 한국어, 日本語, 简体中文, Español, Français (texto de los temas en v0.1.0: coreano e inglés)

## Arquitectura

```mermaid
flowchart LR
  B([Navegador]) -->|192.168.126.100| LB[MetalLB<br>LoadBalancer]
  LB --> L[escape-lobby Pod<br>escape-system]
  L -->|kubectl apply / delete| K[(API de Kubernetes)]
  K --> R1[room-tower-xxxx Pod<br>escape-rooms]
  K --> R2[room-rose-yyyy Pod<br>escape-rooms]
  L -->|proxy /room/*| R1
  L -->|proxy /room/*| R2
  L --- S[(hostPath<br>/var/lib/escape)]
```

- **Una imagen, dos papeles** — `ESCAPE_MODE=lobby` (web, tienda, reservas) o `ESCAPE_MODE=room` (un tema, una partida).
- **Las respuestas nunca llegan al navegador** — candados, pistas y finales se comprueban en el servidor.
- **¿Sin Kubernetes? No pasa nada** — con `ESCAPE_SESSION_PODS=0` las salas se ejecutan dentro del mismo proceso (ediciones independiente y Windows); la edición web ejecuta las mismas reglas en el navegador.

## Capturas

| Vestíbulo | Historia |
|---|---|
| <img src="../docs/images/lobby-themes.jpg" width="430"> | <img src="../docs/images/intro-portraits.jpg" width="430"> |

Más en [docs/02-How-to-Play](../docs/02-How-to-Play/README/README.es.md).

## Documentación

| | |
|---|---|
| [01 · Primeros pasos](../docs/01-Get-Started/README/README.es.md) | Elegir edición, instalar, cooperativo en LAN, partidas guardadas |
| [02 · Cómo jugar](../docs/02-How-to-Play/README/README.es.md) | Controles, objetos, candados, pistas, diálogos, finales, cooperativo, vestíbulo |
| [03 · Guía del juego](../docs/03-Game-Guide/README/README.es.md) | Temas, personajes, finales, logros, pistas, soluciones |
| [04 · Conceptos](../docs/04-Concepts/README/README.es.md) | Teoría sencilla: contenedores, imágenes, objetos de Kubernetes, CNI, LoadBalancer |
| [05 · Arquitectura](../docs/05-Architecture/README/README.es.md) | Vestíbulo y Pods de sala, flujo de peticiones, sincronización cooperativa, motor sin conexión |
| [06 · Configuración](../docs/06-Configuration/README/README.es.md) | Clúster → despliegue → escalado → Docker → temas propios → ajustes |
| [07 · Sesiones](../docs/07-Sessions/README/README.es.md) | Una sesión de juego de la reserva a la limpieza, y el diario de desarrollo |
| [08 · Solución de problemas](../docs/08-Troubleshooting/README/README.es.md) | Problemas reales encontrados al construirlo, con capturas |
| [09 · Referencia](../docs/09-Reference/README/README.es.md) | Scripts y archivos, API HTTP, JSON de temas, archivos de lanzamiento |

## Estructura del proyecto

```text
Kubernetes-ONCE-UPON-AN-ESCAPE/
├── server/        ← servidor del juego (solo biblioteca estándar de Python): vestíbulo, salas, sesiones, tienda, logros
├── web/           ← cliente del navegador: motor three.js, interfaz, textos en 6 idiomas, motor sin conexión de la edición web
├── data/themes/   ← los 5 temas (generados por tools/themes)
├── k8s/           ← escape.yaml: espacios de nombres, RBAC, Deployment del vestíbulo, Service LoadBalancer
├── cluster/       ← scripts 01–06 para montar el clúster kubeadm
├── scripts/       ← build-and-deploy.sh, fetch_assets.py (recursos CC0 de Poly Haven)
├── standalone/    ← start.bat / start.sh / docker-compose.yml de la edición independiente
├── desktop/       ← lanzador .exe de Windows (PyInstaller)
├── examples/      ← un tema personalizado de ejemplo
├── tools/         ← constructores de la web y del lanzamiento, generador de temas y pruebas
├── release/       ← zips de v0.1.0, archivos descomprimidos y sumas de comprobación
├── docs/          ← documentación en 6 idiomas
├── CHANGELOG/     ← registro de cambios en 6 idiomas
└── .github/       ← formularios y guía de issues, flujos de Pages / lanzamiento / privacidad
```

## Cómo informar de un problema

1. Lee la [guía de issues](../.github/issue-guide/ISSUE_GUIDE.es.md) (2 minutos, 6 idiomas).
2. Revisa [08-Troubleshooting](../docs/08-Troubleshooting/README/README.es.md) y los [issues existentes](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues).
3. Pulsa **[New issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)** y elige un formulario:

| Si… | Formulario |
|---|---|
| Algo se rompió al jugar (pantalla, controles, guardado) | 🐞 Game bug |
| Un acertijo no se puede resolver, o la historia / el final parece mal | 🧩 Puzzle or story problem |
| Compilación, despliegue, Pods de sala, clúster, Docker o la app de Windows | ☸️ Install / Kubernetes / Docker problem |
| Una idea, un tema nuevo, una traducción | 💡 Idea or translation |

Indica la edición (Web / Windows / Independiente / Kubernetes), la versión, qué hiciste, qué esperabas y qué pasó. **Quita contraseñas, tokens e IP privadas** antes de publicar.

## Hoja de ruta

- Texto de los temas en 日本語 / 简体中文 / Español / Français
- Más temas (Caperucita Roja, La Reina de las Nieves…)
- Un editor de temas en el navegador (los temas ya se pueden cargar desde un ConfigMap)
- Chart de Helm y HorizontalPodAutoscaler para el vestíbulo

## Créditos y licencia

- **Código y documentación: [licencia MIT](../LICENSE)** © 2026 Jongwoo Yun. Los recursos de terceros conservan sus propias licencias (abajo).
- Historias: cuentos de Grimm, Perrault y Beaumont (dominio público). Todos los acertijos, diálogos y diseños son originales de este proyecto.
- Recursos 3D: [Poly Haven](https://polyhaven.com) — CC0 1.0, descargados al construir.
- Motor: [three.js](https://threejs.org) — MIT. Fuentes: Cinzel, Cormorant Garamond (SIL OFL) vía Google Fonts.

## Autor

**Jongwoo Yun** — [@jongwooish](https://github.com/jongwooish)
Ingeniería de redes y sistemas · Mira también [SteamOS-Unattended](https://github.com/jongwooish/SteamOS-Unattended) y [Claude-Squeeze](https://github.com/jongwooish/Claude-Squeeze).
