# 📌 Guía para abrir issues

[English](ISSUE_GUIDE.md) | [한국어](ISSUE_GUIDE.ko.md) | [日本語](ISSUE_GUIDE.ja.md) | [简体中文](ISSUE_GUIDE.zh-CN.md) | **Español** | [Français](ISSUE_GUIDE.fr.md)

¡Hola, y gracias por jugar! 👋
ONCE UPON AN ESCAPE mejora porque jugadores y quienes montan clústeres nos cuentan qué falló y qué les gustaría. Cada informe cuenta, aunque sea de una línea. Esta página explica cómo escribir un issue que se resuelva rápido. **Puedes escribir en cualquiera de los seis idiomas.**

### Qué puedes publicar aquí

- 🐞 **Algo se rompió en el juego**: pantalla negra, bloqueo, el personaje se queda atascado, un botón que no hace nada
- 🧩 **Un acertijo o la historia no encaja**: una pista que no coincide con su candado, un callejón sin salida, una errata, una pista confusa, un error de traducción
- ☸️ **Problemas de instalación, Kubernetes o Docker**: los scripts del clúster, el script de despliegue, los Pods de sala, la aplicación de Windows, la edición independiente
- 💡 **Ideas y traducciones**: temas nuevos, funciones, mejores textos, la traducción de la historia
- ❓ **Preguntas**: ¿no sabes si es un error? Pregunta igualmente. A nadie le molestará.

### Antes de publicar (2 minutos)

1. **Comprueba tu edición y versión**: el nombre del archivo descargado (`…-v0.1.0…`) o `curl -s http://<servidor>/api/health` → `"version": "0.1.0"`. Si hay un [lanzamiento](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases) más reciente, pruébalo primero.
2. **Mira [Solución de problemas](../../docs/08-Troubleshooting/README/README.es.md)**: la mayoría de los problemas de instalación y del clúster están ahí, con capturas.
3. **Busca en los [issues existentes](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues?q=is%3Aissue)**: si alguien ya lo informó, añade un 👍 o un comentario con tus detalles en lugar de abrir uno nuevo.

### Elige el formulario adecuado

Pulsa **[New issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)** y elige:

| Si… | Elige |
|---|---|
| el juego se cerró, se congeló, se ve roto o un control no funciona | **🐞 Game bug** |
| un acertijo, pista, diálogo, final o traducción parece incorrecto | **🧩 Puzzle or story problem** |
| el problema es la instalación, el clúster, el despliegue, los Pods de sala, Docker o el `.exe` | **☸️ Install / Kubernetes / Docker problem** |
| tienes una idea o quieres ayudar a traducir | **💡 Idea or translation** |

¿Dudas? Elige el más parecido. Lo moveremos si hace falta.

### Qué hace bueno un informe

- **Tu edición**: web, aplicación de Windows, independiente (Python / Docker) o Kubernetes
- **Dónde ocurrió**: tema y zona (por ejemplo *The Queen in the Mirror → Hall of mirrors*), o el script y el paso (`build-and-deploy.sh [3/6]`)
- **Qué hiciste, qué esperabas y qué pasó en realidad**
- **Una captura** para el juego; **la salida en texto** para los comandos (las capturas son un buen extra)
- Navegador y sistema operativo para errores del juego; sistema de los nodos y versión de Kubernetes para problemas del clúster

Los informes de acertijos pueden contener spoilers. Ponlos en un bloque plegado para no estropear el juego a otros lectores:

```markdown
<details><summary>Spoiler</summary>

El código que probé fue 1234 porque …

</details>
```

Comandos útiles para informes de Kubernetes (en `kube-cp`):

```bash
kubectl get nodes -o wide
kubectl -n escape-system get pods,svc -o wide
kubectl -n escape-system logs deploy/escape-lobby --tail=100
kubectl -n escape-rooms get pods -o wide
kubectl -n escape-rooms describe pod <pod-de-sala> | tail -20
```

En el navegador, `F12 → Consola` suele mostrar el error real de los fallos del juego.

### 🔒 Protege tus secretos

Los registros y las capturas pueden contener cosas que no quieres publicar. Antes de publicar, quita u oculta:

- contraseñas (por ejemplo la contraseña de root de tus VMs), claves SSH, tokens
- tu IP pública, nombres reales, nombres de empresas
- rutas de carpetas que contienen tu nombre de usuario (cámbialas por `~` o `%USERPROFILE%`)

Las direcciones privadas de laboratorio como `192.168.x.x` no son problema.
¿Encontraste un **problema de seguridad**? No lo publiques: sigue [SECURITY.md](../SECURITY.md).

### Qué pasa después

- Leemos todos los issues y les ponemos una etiqueta (`bug`, `puzzle`, `install`, `enhancement`, `translation`, …).
- Es un proyecto personal de código abierto, así que la respuesta puede tardar unos días. Gracias por tu paciencia.
- Puede que te hagamos alguna pregunta. Responderla suele ser el camino más rápido hacia la solución.
- Las correcciones se recogen en el [registro de cambios](../../CHANGELOG/CHANGELOG.es.md) y se anuncian en [Releases](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases). Pulsa **Watch → Custom → Releases** para recibir avisos.
