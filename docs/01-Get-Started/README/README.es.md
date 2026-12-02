# 01 · Primeros pasos

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | **Español** | [Français](README.fr.md)

[← Documentación](../../README/README.es.md) · Siguiente: [02 · Cómo jugar →](../../02-How-to-Play/README/README.es.md)

Esta página es para quien **solo quiere jugar**. No necesitas saber nada de Kubernetes, Docker ni servidores.
Si quieres ejecutar el juego en un clúster de Kubernetes, ve a [06 · Configuración](../../06-Configuration/README/README.es.md).

## Contenido

- [¿Qué edición elijo?](#qué-edición-elijo)
- [Qué necesitas](#qué-necesitas)
- [Edición web](#edición-web)
- [App de Windows](#app-de-windows)
- [Edición standalone (Python o Docker)](#edición-standalone-python-o-docker)
- [Jugar juntos en tu red](#jugar-juntos-en-tu-red)
- [Dónde se guarda tu progreso](#dónde-se-guarda-tu-progreso)
- [Actualizar y desinstalar](#actualizar-y-desinstalar)
- [Si algo sale mal](#si-algo-sale-mal)

## ¿Qué edición elijo?

Todas las ediciones tienen el mismo juego: 5 temas, 4 zonas cada uno, la misma historia, finales, logros y tienda.
Las únicas diferencias son **dónde se comprueban las reglas** y **si tus amigos pueden unirse**.

```mermaid
flowchart TD
  A[Quiero jugar] --> B{¿Instalar algo?}
  B -- No --> W[🌐 Edición web<br>abrir un enlace]
  B -- Sí --> C{¿Qué ordenador?}
  C -- Windows --> E[🪟 App de Windows<br>un .exe]
  C -- Linux / macOS --> S[🐍 Standalone<br>Python o Docker]
  E --> F{¿Jugar con amigos?}
  S --> F
  F -- Sí --> L[Los amigos abren http://tu-IP:8080]
```

| | 🌐 Web | 🪟 App de Windows | 🐍 Standalone |
|---|---|---|---|
| Instalación | nada | descargar un `.exe` | descomprimir + Python 3.10+ o Docker |
| Funciona en | cualquier navegador moderno | Windows 10 / 11 (64 bits) | Windows, Linux, macOS |
| Las reglas las comprueba | tu navegador | un pequeño servidor en tu PC | un pequeño servidor en tu PC |
| Cooperativo con amigos | — | ✅ misma red | ✅ misma red |
| Muebles 3D escaneados de fotos reales | ✅ | ✅ (se descargan la primera vez) | ✅ (se descargan la primera vez) |
| Progreso | solo en este navegador | tu carpeta de usuario de Windows | la carpeta del juego |

> [!TIP]
> ¿No lo tienes claro? Empieza por la **edición web**. Si te gusta y quieres jugar con amigos, pásate a la app de Windows o a la edición standalone. En v0.1.0 el progreso no se traslada entre ediciones.

## Qué necesitas

- Un **ordenador de sobremesa o portátil** con teclado y ratón. v0.1.0 no admite pantallas táctiles ni mandos.
- Un **Chrome, Edge, Firefox o Safari** reciente con WebGL 2. La mayoría de los ordenadores de los últimos 8 años sirven.
- **Conexión a internet en el navegador**. El motor 3D (three.js) y las fuentes se cargan desde una CDN, incluso en la app de Windows y en la edición standalone.
- Unos **1 GB de espacio libre en disco** para la app de Windows o la edición standalone (el juego más los recursos 3D descargados).

## Edición web

1. Abre **https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/**
2. Elige un idioma en la pantalla de título.
3. Escribe un apodo (de 2 a 16 letras o números) y pulsa **Entrar**.

Y ya está. Las reglas del juego se ejecutan dentro de tu navegador (`web/js/offline.js`), así que no hay servidor y no se envía nada a ningún sitio.

Lo que conviene saber:

- Tu progreso se guarda en el almacenamiento de este navegador. Otro navegador, una ventana privada o borrar los datos del sitio empiezan desde cero.
- Si más adelante escribes el **mismo apodo**, continúas el mismo perfil en el mismo navegador.
- El **cooperativo no está disponible** en la edición web, porque no hay un servidor que comparta la sala. El cuadro *Unirse a un amigo* lo explica.

## App de Windows

1. Abre la página de [Releases](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases) y elige **🎮 Play v0.1.0**.
2. Descarga `OnceUponAnEscape-v0.1.0.exe`.
3. Haz doble clic en él. Se abre una ventana de consola negra que muestra:
   ```text
   [1/2] Downloading CC0 3D assets from Poly Haven (first run only, a few minutes)...
   [2/2] Game server: http://localhost:8080/
         Friends on the same network can join with http://<this PC's IP>:8080/
         Close this window to quit.
   ```
4. El navegador abre el juego solo. Si no lo hace, abre la dirección que aparece después de `Game server:`.
5. **Deja abierta la ventana de consola** mientras juegas. Si la cierras, el juego se detiene.

> [!NOTE]
> El `.exe` todavía no tiene firma de código, así que Windows SmartScreen puede mostrar *"Windows protegió su PC"*.
> Haz clic en **Más información → Ejecutar de todas formas**. Puedes comprobar el archivo con `SHA256SUMS.txt` en la página de la release:
> ```powershell
> Get-FileHash .\OnceUponAnEscape-v0.1.0.exe -Algorithm SHA256
> ```

Bueno saberlo:

- El primer arranque descarga de Poly Haven 61 modelos, 16 texturas y 8 iluminaciones de cielo (HDRI). Los siguientes arranques se saltan este paso.
- Si la descarga falla, el juego sigue funcionando con formas sencillas integradas. Para reintentarlo, borra `%LOCALAPPDATA%\OnceUponAnEscape\assets` y vuelve a iniciarlo.
- Si otro programa ya usa el puerto 8080, la app prueba 8081, 8082 … y muestra el puerto que eligió.
- Cuando el Firewall de Windows pregunte, permite **Redes privadas** si quieres que tus amigos se unan.

## Edición standalone (Python o Docker)

Descarga `ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip` desde **🎮 Play v0.1.0** y descomprímelo. Obtienes una carpeta, `once-upon-an-escape-standalone/`.

### Con Python

El servidor solo usa la biblioteca estándar de Python, así que no hace falta `pip install`.

| SO | Pasos |
|---|---|
| Windows | Instala [Python 3.10+](https://www.python.org/downloads/) y marca **Add python.exe to PATH** en el instalador. Después haz doble clic en `start.bat`. |
| Linux / macOS | `cd once-upon-an-escape-standalone && ./start.sh` |

El navegador abre `http://localhost:8080/`. Para salir, cierra la ventana del terminal.

Para usar otro puerto: `PORT=8090 ./start.sh` en Linux/macOS, o cambia `8080` dentro de `start.bat` en Windows.

### Con Docker o Podman

```bash
cd once-upon-an-escape-standalone
docker compose up -d --build       # la primera compilación descarga los recursos 3D dentro de la imagen
# abre http://localhost:8080/
docker compose down                # detener
```

Podman sin compose:

```bash
podman build -t once-upon-an-escape:0.1.0 .
podman run -d -p 8080:8080 -e ESCAPE_SESSION_PODS=0 -v ./save:/save once-upon-an-escape:0.1.0
```

`ESCAPE_SESSION_PODS=0` le dice al servidor que ejecute las salas de juego **dentro del mismo proceso** en lugar de pedirle a Kubernetes un Pod de sala. [04 · Conceptos](../../04-Concepts/README/README.es.md) explica qué significa eso.

## Jugar juntos en tu red

Hasta **4 jugadores** pueden compartir una sala: los mismos objetos, el mismo inventario y el mismo temporizador. Todos ven moverse a los demás.

```mermaid
sequenceDiagram
  participant H as PC anfitrión (app de Windows / standalone)
  participant F as Navegador del amigo
  H->>H: Reservar un tema → se abre la sala, código p. ej. KQ7M
  F->>H: Abrir http://192.168.0.10:8080/ e iniciar sesión
  F->>H: Vestíbulo → Temas → Unirse a un amigo → KQ7M
  H-->>F: Misma sala, mismo temporizador
```

1. **Anfitrión:** inicia la app de Windows o la edición standalone.
2. **Anfitrión:** averigua la dirección IP de tu PC.
   - Windows: `ipconfig` → *Dirección IPv4* (por ejemplo `192.168.0.10`)
   - Linux / macOS: `ip a` o `ifconfig`
3. **Anfitrión:** permite el puerto 8080 en tu cortafuegos (Windows: permite *Redes privadas* cuando lo pregunte).
4. **Amigos:** abren `http://<IP-del-anfitrión>:8080/` en un navegador y eligen su propio apodo.
5. **Anfitrión:** reserva un tema y entra en la sala. El **código** para unirse (4 caracteres) aparece arriba a la derecha.
6. **Amigos:** *Vestíbulo → Temas → Unirse a un amigo*, escriben el código y pulsan **Unirse**.

Si alguien se va, solo esa persona deja de jugar. La sala sigue abierta para los demás hasta que sale el último jugador.

> [!IMPORTANT]
> Todos los jugadores deben estar en la **misma red** (misma Wi-Fi o LAN). Jugar por internet requiere redirección de puertos o una VPN, y esta guía no lo cubre.

## Dónde se guarda tu progreso

| Edición | Ubicación | Contenido |
|---|---|---|
| Web | `localStorage` del navegador (clave `escape.offline.players`) | perfiles, monedas, marcas |
| App de Windows | `%LOCALAPPDATA%\OnceUponAnEscape\save\players\*.json` | un archivo por apodo |
| Standalone (Python) | `once-upon-an-escape-standalone/.save/players/*.json` | un archivo por apodo |
| Standalone (Docker) | `once-upon-an-escape-standalone/save/players/*.json` | un archivo por apodo |

Para empezar de nuevo, usa **Ajustes → Reiniciar progreso** en el vestíbulo, o borra el archivo `.json` de ese apodo.

## Actualizar y desinstalar

- **Actualizar:** descarga la nueva release y ejecútala. Los perfiles se conservan porque se guardan fuera de los archivos del juego (app de Windows) o en la carpeta `save`, que puedes copiar a la nueva carpeta (standalone).
- **Desinstalar la app de Windows:** borra el `.exe` y la carpeta `%LOCALAPPDATA%\OnceUponAnEscape`.
- **Desinstalar la edición standalone:** borra la carpeta. Con Docker, ejecuta también `docker compose down --rmi local`.

## Si algo sale mal

| Problema | Prueba esto |
|---|---|
| Pantalla negra, no carga nada | El navegador necesita internet para three.js. Comprueba la conexión y recarga con `Ctrl+F5`. |
| Los muebles parecen cajas simples | Falló la descarga de los recursos 3D. Windows: borra `%LOCALAPPDATA%\OnceUponAnEscape\assets` y reinicia. Standalone: `python scripts/fetch_assets.py`. |
| Muy lento / a tirones | **Ajustes → Calidad gráfica → Baja**. Cierra otras pestañas pesadas. |
| `Python 3.10+ is required` | Instala Python desde python.org con **Add python.exe to PATH**. |
| Los amigos no pueden conectarse | ¿Misma red? ¿El cortafuegos permite el 8080? ¿Usan la dirección IPv4 del anfitrión y no `localhost`? |
| El ratón no gira la vista | Haz clic una vez dentro del juego. El navegador solo bloquea el puntero después de un clic. |

Más casos con capturas de pantalla: [08 · Solución de problemas](../../08-Troubleshooting/README/README.es.md). ¿Sigues atascado? [Abre una issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose).

---

Siguiente: [02 · Cómo jugar →](../../02-How-to-Play/README/README.es.md)
