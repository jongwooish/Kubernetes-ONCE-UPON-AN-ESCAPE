# Registro de cambios

[English](CHANGELOG.md) | [한국어](CHANGELOG.ko.md) | [日本語](CHANGELOG.ja.md) | [简体中文](CHANGELOG.zh-CN.md) | **Español** | [Français](CHANGELOG.fr.md)

Aquí se recogen todos los cambios importantes. El formato sigue [Keep a Changelog](https://keepachangelog.com/es-ES/1.1.0/) y las versiones siguen el [Versionado Semántico](https://semver.org/lang/es/). Cada versión se publica en dos lanzamientos: **🎮 Play** (etiqueta `play-vX.Y.Z`) y **☸️ Kubernetes** (etiqueta `k8s-vX.Y.Z`).

## [Unreleased]

### Previsto

- Texto de la historia de los temas en 日本語, 简体中文, Español y Français (los menús ya están traducidos).
- Aplicación de Windows con firma de código.
- Varias réplicas del vestíbulo con las sesiones en un almacén externo.
- Más temas.

## [0.1.0] - 2026-12-03 — Play v0.1.0 · Kubernetes v0.1.0

Primer lanzamiento público. Enlaces: [🎮 Play v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0) · [☸️ Kubernetes v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/k8s-v0.1.0) · [edición web](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/)

### Añadido — el juego

- **Cinco temas de cuentos, con cuatro zonas cada uno**: *The Girl in the High Tower* (la chica de la torre), *The Castle of the Rose and the Beast* (el castillo de la rosa y la bestia), *The Witch of the Candy House* (la bruja de la casa de dulces, terror), *The Queen in the Mirror* (la reina del espejo) y *The Midnight Ball* (el baile de medianoche, final con jefe).
- **Historia**: escenas de apertura, cambios de escena entre zonas, 21 diarios y cartas, personajes con los que hablar, decisiones con consecuencias, **tres finales por tema** (verdadero / normal / malo).
- **Retratos de quien habla** sobre el diálogo (tú a la izquierda, el otro personaje a la derecha), registro de diálogos, saltar con resumen, modo automático.
- **Mecánicas de escape room**: candados de números, letras y direcciones; cajas de varias etapas; escritura de espejo; tres espejos giratorios que reflejan un rayo de luz; escritura UV; combinar objetos (`Tab`); llaves y herramientas; un combate final con símbolos.
- **Teléfono de pistas** con códigos impresos en las pistas (2 niveles cada uno, 3 pistas por partida), opción **ayuda con candados**, símbolos pista ↔ candado.
- **Visor 3D de objetos**: gira los objetos pequeños para encontrar pistas en el reverso.
- **Aspecto fotorrealista**: modelos escaneados CC0, texturas PBR e iluminación HDRI de Poly Haven, sombras en tiempo real, oclusión ambiental, contorno de resaltado, bloom, SMAA, partículas de polvo, ambiente y efectos de sonido hechos con WebAudio.
- **Animaciones**: candados, puertas, cajones, cajas, objetos que vuelan al inventario, zoom de enfoque, parpadeo de luces y sacudidas de cámara en los eventos.
- **Progreso**: perfiles por apodo, monedas, notas S–F, mejores marcas, clasificaciones y **23 logros** con títulos y cosméticos.
- **Personalización del personaje**: piel, peinado y color de pelo, color de ojos, ropa, guantes, color del farol y título, con vista previa 3D giratoria.
- **Tienda**: pases de pista, relojes de arena, lupa, linterna UV, mapa del tema, pases de tema y cosméticos.
- **Tutorial** (7 pasos) en la primera partida y **ayuda** con `F1`.
- **Cooperativo** de hasta cuatro jugadores con un código de 4 letras; inventario, temporizador y candados compartidos; ves a tus compañeros en la sala.
- **Seis idiomas de interfaz**: English, 한국어, 日本語, 简体中文, Español, Français.

### Añadido — Kubernetes y Docker

- **Un Pod de sala por reserva**: el vestíbulo crea un Pod privado en `escape-rooms` mediante la API de Kubernetes, espera su sonda de disponibilidad, le reenvía las acciones del juego y lo borra cuando sale el último jugador.
- Ubicación en nodos con la etiqueta `escape.io/image=ready`, repartidos con antiafinidad de Pods, permitidos en el plano de control mediante tolerancia.
- RBAC de privilegio mínimo: la ServiceAccount del vestíbulo solo puede gestionar Pods en `escape-rooms`.
- Paso automático a salas en memoria cuando los Pods están desactivados (`ESCAPE_SESSION_PODS=0`), se alcanza el límite `ESCAPE_MAX_ROOMS` o un Pod falla.
- Tres redes de seguridad para limpiar: temporizador del juego, hilo recolector, `activeDeadlineSeconds`.
- Temas personalizados desde el ConfigMap `escape-custom-themes`, enviados completos a los Pods de sala; tema de ejemplo `examples/custom-theme/lantern.json`.
- Tablero de salas en el vestíbulo: salas activas con su nodo y su IP de Pod.
- `cluster/01–06`: scripts para montar un clúster kubeadm de tres nodos en VMware Workstation (Debian 13, containerd, Kubernetes 1.34, Calico v3.31.5, MetalLB v0.14.8) y una aplicación de prueba.
- `scripts/build-and-deploy.sh`: compilar con Podman, importar en containerd, copiar a los workers (`DISTRIBUTE=0` para omitirlo), etiquetar nodos, desplegar y esperar.

### Añadido — ediciones y publicación

- **Edición web** en GitHub Pages: las reglas se ejecutan en el navegador (`offline.js`), el progreso en `localStorage`.
- **Aplicación de Windows**: un `.exe` (PyInstaller) que descarga los recursos en el primer arranque y abre el navegador.
- **Edición independiente**: `start.bat` / `start.sh` / `docker compose`.
- Documentación en seis idiomas: primeros pasos, cómo jugar, guía del juego, conceptos, arquitectura, configuración, sesiones, solución de problemas con capturas y referencia.
- Formularios de issues y guía de issues en seis idiomas, política de seguridad y guía de contribución.
- GitHub Actions: despliegue en Pages, lanzamiento de las dos ediciones con sumas de comprobación y control de privacidad.

### Cambiado

- Empezó como el prototipo *ORBIT: Escape the Loop* (una sala por tema) y se rediseñó como *ONCE UPON AN ESCAPE* con temas de cuentos y cuatro zonas cada uno. Los nombres pasaron de `orbit-*` a `escape-*`.
- Primera persona pura: se quitaron las manos y la luz del farol se colocó sobre la cabeza.
- Los acertijos que dependían de palabras en inglés ahora usan números o símbolos, para que se puedan resolver en cualquier idioma.
- Los scripts del clúster escriben en inglés (la consola de la VM no puede mostrar coreano).

### Corregido

- Las malas decisiones podían impedir el final verdadero: ya no se guardan las decisiones sin efectos, las decisiones definitivas llevan 🔒 y cada tema tiene un diálogo para deshacer la mala decisión.
- Al volver de la zona 2 a la zona 1 el jugador quedaba atrapado dentro del escritorio: se movieron los puntos de llegada y la trampilla, y el movimiento ahora sale de los solapamientos (`nearestFree`).
- Objetos flotando sobre los muebles; modelos duplicados superpuestos.
- Manos y resplandor del farol demasiado brillantes.
- Los controladores de teclado de ventanas de candado cerradas seguían reaccionando; los controladores de `Esc` se acumulaban.
- Salir de una partida cooperativa la terminaba para todos: ahora solo se registra como abandonada para quien sale.
- El hilo recolector podía detenerse tras un error.
- El registro de peticiones fallaba con algunos códigos de estado.
- Las etiquetas de Pod con apodos no ASCII se rechazaban: la etiqueta del jugador es ahora un hash.
- `COPY web/` sobrescribía el índice de recursos al construir la imagen.
- `ValueError` por las variables de enlace de servicios de Kubernetes: `enableServiceLinks: false`.
- Pods atascados en `ContainerCreating` en Debian: `bin_dir` de CNI de containerd en `/opt/cni/bin`.
- `apt update` fallaba en VMs instaladas desde la ISO: fuentes `cdrom` desactivadas y réplica añadida.
- La función `glow` de la caja de acertijos quedaba oculta por una variable local; el material dorado compartido ya no cambia de color.

### Problemas conocidos

- En 日本語, 简体中文, Español y Français el texto de la historia de los temas aparece en inglés.
- El `.exe` no tiene firma de código; SmartScreen pregunta una vez.
- Las partidas en curso se pierden si el vestíbulo se reinicia (las sesiones están en memoria).
- La edición web no tiene cooperativo.

[Unreleased]: https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/compare/play-v0.1.0...HEAD
[0.1.0]: https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0
