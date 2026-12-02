# Documentación

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | **Español** | [Français](README.fr.md)

[← Volver al README del proyecto](../../README/README.es.md)

La documentación tiene dos recorridos. Elige el tuyo; no necesitas los dos.

```mermaid
flowchart LR
  S([Empieza aquí]) --> P{¿Qué quieres hacer?}
  P -- "Solo jugar" --> G1[01 Primeros pasos] --> G2[02 Cómo jugar] --> G3[03 Guía del juego]
  P -- "Ejecutarlo en Kubernetes / Docker" --> K1[04 Conceptos] --> K2[05 Arquitectura] --> K3[06 Configuración] --> K4[07 Sesiones]
  G3 -.-> T[08 Solución de problemas]
  K4 -.-> T
  T -.-> R[09 Referencia]
```

## 🎮 Recorrido A — Solo jugar

| | Sección | Qué encontrarás |
|---|---|---|
| 1 | [01 · Primeros pasos](../01-Get-Started/README/README.es.md) | Qué edición elegir (web, `.exe` de Windows, independiente), requisitos, instalación, cooperativo en LAN, dónde se guarda el progreso, actualizar y desinstalar |
| 2 | [02 · Cómo jugar](../02-How-to-Play/README/README.es.md) | Controles, la pantalla, examinar, objetos y combinaciones, todos los candados, teléfono de pistas, diario, diálogos y decisiones, finales y notas, cooperativo, el vestíbulo (tienda, personaje, logros, clasificación, ajustes) |
| 3 | [03 · Guía del juego](../03-Game-Guide/README/README.es.md) | El mundo y los cinco temas, sus zonas y personajes, cómo se decide el final, los 23 logros, pistas sin spoilers y soluciones completas (plegadas) |

## ☸️ Recorrido B — Kubernetes / Docker

| | Sección | Qué encontrarás |
|---|---|---|
| 4 | [04 · Conceptos](../04-Concepts/README/README.es.md) | Teoría sencilla: contenedores y VMs, imágenes, Docker / Podman / containerd, las piezas de Kubernetes, Pod, Deployment, Service, Namespace, RBAC, CNI, LoadBalancer, etiquetas y afinidad, sondas, y dónde usa cada cosa este juego |
| 5 | [05 · Arquitectura](../05-Architecture/README/README.es.md) | Cómo está hecho el juego: una imagen con dos papeles, vestíbulo y Pods de sala, flujo de peticiones, sincronización cooperativa, motor sin conexión de la web, app de Windows |
| 6 | [06 · Configuración](../06-Configuration/README/README.es.md) | Paso a paso: montar el clúster → desplegar el juego → Pods de sala en los workers → Docker / independiente → temas propios → todos los ajustes |
| 7 | [07 · Sesiones](../07-Sessions/README/README.es.md) | Una sesión de juego de la reserva a la limpieza, el ciclo de vida del Pod de sala, cooperativo, partidas guardadas, y el diario de desarrollo del proyecto |

## 🧰 Para ambos

| | Sección | Qué encontrarás |
|---|---|---|
| 8 | [08 · Solución de problemas](../08-Troubleshooting/README/README.es.md) | Problemas reales encontrados al construir y jugar, con capturas y soluciones |
| 9 | [09 · Referencia](../09-Reference/README/README.es.md) | Todos los scripts y archivos del repositorio, API HTTP, JSON de temas, archivos de lanzamiento y sumas de comprobación |

## Descargas

| Lanzamiento | Archivos |
|---|---|
| [🎮 Play v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0) | [`OnceUponAnEscape-v0.1.0.exe`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe) · [`ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) · `SHA256SUMS.txt` |
| [☸️ Kubernetes v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/k8s-v0.1.0) | [`ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip) · `SHA256SUMS.txt` |
| 🌐 Edición web | https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/ |

Los mismos archivos están también en el repositorio, en [`release/v0.1.0/`](../../release/v0.1.0/).

## Convenciones

- Los comandos de Kubernetes se ejecutan **como root en `kube-cp`** salvo que se diga otra cosa.
- Los **recuadros rojos** de las capturas marcan lo que hay que mirar.
- Las direcciones `192.168.126.x` son la subred NAT de VMware del autor. Cámbialas por las tuyas — [cómo comprobarlo](../06-Configuration/01-Cluster-Setup/README/README.es.md#comprueba-primero-tu-subred).
- Los bloques **NOTE / TIP / IMPORTANT / WARNING** conviene leerlos antes de ejecutar el comando que tienen debajo.
