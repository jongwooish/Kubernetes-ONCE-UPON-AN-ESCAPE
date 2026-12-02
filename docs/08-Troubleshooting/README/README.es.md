# 08 · Solución de problemas

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | **Español** | [Français](README.fr.md)

[← Documentación](../../README/README.es.md) · Anterior: [07 · Sesiones](../../07-Sessions/README/README.es.md) · Siguiente: [09 · Referencia →](../../09-Reference/README/README.es.md)

Todos los problemas de esta página ocurrieron de verdad al construir o jugar el proyecto. Cada uno tiene **síntoma → causa → solución**; los recuadros rojos de las capturas marcan dónde hay que mirar.

> [!NOTE]
> Las capturas antiguas muestran los nombres anteriores del proyecto (`orbit-…`, `KUBE-ESCAPE-v0.1.0`) y `♦` donde la consola de la VM no podía dibujar el coreano. Las soluciones son las mismas.

## Encuentra tu problema

| Área | Problemas |
|---|---|
| 🎮 [Jugando](#-jugando) | [pantalla negra](#pantalla-negra-o-la-página-nunca-carga) · [cajas simples en lugar de muebles](#los-muebles-parecen-cajas-simples) · [lentitud](#el-juego-va-lento-o-a-tirones) · [el ratón no gira](#el-ratón-no-gira-la-vista) · [atascado en una pared](#estoy-atascado-y-no-puedo-moverme) · [una decisión me bloqueó](#una-decisión-me-bloqueó-el-final-verdadero) · [los amigos no pueden unirse](#mis-amigos-no-pueden-unirse) · [Windows bloquea el .exe](#windows-protegió-su-pc) |
| 🖥️ [VM y archivos](#️-vm-y-archivos) | [el coreano aparece como ♦](#el-texto-aparece-como--en-la-consola-de-la-vm) · [`unzip: command not found`](#unzip-command-not-found) · [la carpeta desapareció al copiarla](#la-carpeta-desapareció-después-de-copiarla) · [carpeta doble](#una-carpeta-dentro-de-otra-al-descomprimir-en-windows) · [`bad interpreter: ^M`](#bad-interpreter-m) |
| ☸️ [Montaje del clúster](#️-montaje-del-clúster) | [error `cdrom://` de apt](#apt-update-falla-con-cdrom) · [`Unable to locate package`](#unable-to-locate-package) · [`localhost:8080 refused`](#kubectl-the-connection-to-the-server-localhost8080-was-refused) · [Pods atascados en `ContainerCreating`](#pods-atascados-en-containercreating-calico-not-found-in-usrlibcni) · [la IP del LoadBalancer no responde](#curl-a-la-ip-del-loadbalancer-falla) · [`toomanyrequests`](#imagepullbackoff-con-toomanyrequests) · [error del webhook de MetalLB](#error-del-webhook-de-metallb-al-aplicar-el-pool) |
| 🚀 [Despliegue del juego](#-despliegue-del-juego) | [`ValueError: … 'tcp://…'`](#crashloopbackoff-del-lobby-con-valueerror-sobre-tcp) · [`ErrImageNeverPull`](#errimageneverpull) · [`EXTERNAL-IP <pending>`](#external-ip-se-queda-en-pending) · [Pods de sala en `Pending`](#los-pods-de-sala-se-quedan-en-pending) · [salas siempre `(local)`](#todas-las-salas-muestran-local-en-el-panel-de-salas) |
| 📮 [¿Sigues atascado?](#-sigues-atascado) | cómo informar |

---

## 🎮 Jugando

### Pantalla negra, o la página nunca carga

**Causa.** El navegador carga three.js y las fuentes desde una CDN (`cdn.jsdelivr.net`, Google Fonts). Sin internet en el ordenador **del navegador**, el motor 3D nunca arranca.
**Solución.** Comprueba la conexión a internet del PC con el navegador y recarga con `Ctrl+F5`. Las redes de empresa a veces bloquean las CDN: prueba con otra red.

### Los muebles parecen cajas simples

**Causa.** Los recursos 3D CC0 no se descargaron (error de red durante el primer arranque o la compilación de la imagen). El juego recurre a formas integradas para seguir siendo jugable.
**Solución.**
- App de Windows: borra `%LOCALAPPDATA%\OnceUponAnEscape\assets` y vuelve a iniciarla.
- Standalone: `python scripts/fetch_assets.py`.
- Kubernetes: vuelve a compilar la imagen (`bash scripts/build-and-deploy.sh`) y fíjate en la línea `assets in image:`.

### El juego va lento o a tirones

**Solución.** *Ajustes → Calidad gráfica → Baja* (o *Media*). *Alta* añade oclusión ambiental y sombras suaves en tiempo real, que necesitan una GPU decente. Cierra otras pestañas pesadas; en Chrome comprueba que *Usar aceleración de gráficos cuando esté disponible* está activado.

### El ratón no gira la vista

**Causa.** Los navegadores solo bloquean el puntero después de un clic dentro de la página.
**Solución.** Haz clic una vez en el juego (*Haz clic para jugar*). Después de `Esc` o de una ventana, vuelve a hacer clic.

### Estoy atascado y no puedo moverme

**Antes de v0.1.0**, volver de la zona 2 a la zona 1 dejaba al jugador dentro del escritorio. **Corregido:** se movieron el punto de llegada y la trampilla, y ahora el juego te empuja automáticamente al punto libre más cercano. Si vuelve a pasar, pulsa `Esc` → *Reanudar*, camina hacia atrás e [infórmalo](#-sigues-atascado) indicando el tema y la zona.

### Una decisión me bloqueó el final verdadero

**Antes de v0.1.0**, elegir *Later* con el cuervo bloqueaba la otra respuesta. **Corregido:**
- las decisiones sin consecuencias pueden tomarse de nuevo;
- toda mala decisión se puede deshacer más tarde en la misma partida: vuelve a hablar con el altar, la puerta del ala oeste, Hansel, el ataúd de cristal o tu hermanastra ([03 · Guía del juego](../../03-Game-Guide/README/README.es.md#cómo-se-deciden-los-finales)).

### Mis amigos no pueden unirse

| Comprobación | Cómo |
|---|---|
| No es la edición web | el cooperativo necesita la app de Windows, la edición standalone o Kubernetes |
| Misma red | todos en la misma Wi-Fi / LAN |
| Dirección correcta | la IPv4 del anfitrión (`ipconfig` / `ip a`), no `localhost` |
| Cortafuegos | permite el puerto 8080 (Windows: *Redes privadas*) |
| Código correcto | 4 caracteres de la pantalla de la sala del anfitrión; el anfitrión ya debe estar en la sala |
| No está llena | como máximo 4 jugadores |

### "Windows protegió su PC"

**Causa.** El `.exe` todavía no tiene firma de código, así que SmartScreen no lo conoce.
**Solución.** *Más información → Ejecutar de todas formas*. Si quieres, verifica antes el archivo: `Get-FileHash .\OnceUponAnEscape-v0.1.0.exe -Algorithm SHA256` y compáralo con `SHA256SUMS.txt` en la página de la release.

<details>
<summary>Antes / después: la vista en primera persona (desarrollo de v0.1.0)</summary>

<img src="../images/ts-bright-hands-before.jpg" width="760" alt="Manos brillantes, libros flotando y farol deslumbrante antes de la corrección">

Las primeras versiones dibujaban unas manos demasiado brillantes, libros flotando sobre el escritorio y un destello del farol en medio de la pantalla. v0.1.0 es primera persona pura sin manos, la luz del farol está por encima de la cabeza y cada objeto se ajusta a la superficie que tiene debajo.

</details>

---

## 🖥️ VM y archivos

### El texto aparece como `♦` en la consola de la VM

<img src="../images/ts-console-hangul.png" width="760" alt="Texto coreano mostrado como rombos en la consola de VMware">

**Causa.** La consola de texto de Linux no puede dibujar caracteres hangul (ni otros CJK).
**Solución.** Usa **SSH desde Windows** (`ssh root@192.168.126.10` en PowerShell o Windows Terminal): copiar y pegar funciona y todo el texto se muestra. Desde v0.1.0 los scripts imprimen en inglés.

### `unzip: command not found`

<img src="../images/ts-unzip-missing.png" width="620" alt="unzip command not found">

**Solución.** `apt-get install -y unzip` y vuelve a descomprimir.

### La carpeta desapareció después de copiarla

**Causa.** La carpeta se copió con `scp` y después se ejecutó en el mismo sitio un comando de limpieza como `rm -rf once-upon-an-escape`, que borró lo que acababa de llegar (se ve en la captura de arriba).
**Solución.** Copia el **zip**, descomprímelo en la VM y solo después copia las carpetas a los workers. Nunca ejecutes `rm -rf` sobre una ruta que no hayas comprobado con `ls`.

### Una carpeta dentro de otra al descomprimir en Windows

**Causa.** *Extraer todo…* en Windows crea una carpeta con el nombre del zip, y el zip ya contiene `once-upon-an-escape/`, así que obtienes `…/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s/once-upon-an-escape/`.
**Solución.** Copia la carpeta `once-upon-an-escape` **interior**, o mejor: copia el propio zip a la VM y descomprímelo allí.

### `bad interpreter: ^M`

**Causa.** Un script se abrió y se guardó con un editor de Windows, que añadió finales de línea `CRLF`.
**Solución.** `sed -i 's/\r$//' cluster/*/*.sh scripts/*.sh`. Ejecutar los scripts como `bash script.sh` también evita problemas con permisos de ejecución perdidos. El `.gitattributes` del repositorio mantiene `*.sh` como `LF`.

---

## ☸️ Montaje del clúster

### `apt update` falla con `cdrom://`

<img src="../images/ts-apt-cdrom.png" width="760" alt="The repository cdrom does not have a Release file">

**Causa.** Una VM instalada desde la ISO de Debian conserva `deb cdrom:…` en `/etc/apt/sources.list`.
**Solución.** `prep-node.sh` ya lo hace; a mano: `sed -i 's/^deb cdrom:/# deb cdrom:/' /etc/apt/sources.list`.

### `Unable to locate package`

<img src="../images/ts-apt-unable-locate.png" width="620" alt="Unable to locate package conntrack, socat, ipset, iptables">

**Causa.** Tras comentar el DVD, no quedaba **ningún mirror de internet** en las fuentes (una instalación sin conexión).
**Solución.** `prep-node.sh` ahora añade `/etc/apt/sources.list.d/debian.sources` con `deb.debian.org` y `security.debian.org` cuando no hay ningún mirror. A mano, crea ese archivo y ejecuta `apt-get update`.

### `kubectl`: *The connection to the server localhost:8080 was refused*

<img src="../images/ts-kubectl-on-worker.png" width="760" alt="kubectl en un worker intenta conectar a localhost:8080">

**Causa.** `kubectl` se ejecutó en un **worker** (`kube-w2`). Solo `kube-cp` tiene `~/.kube/config`; sin él, kubectl intenta `localhost:8080`.
**Solución.** Ejecuta `kubectl` en `kube-cp`. (En el propio `kube-cp`, el mismo error significa que te saltaste `cp /etc/kubernetes/admin.conf ~/.kube/config`.)

### Pods atascados en `ContainerCreating`, *calico not found in /usr/lib/cni*

<img src="../images/ts-containercreating.png" width="620" alt="coredns y calico-kube-controllers atascados en ContainerCreating">

`kubectl -n kube-system describe pod -l k8s-app=kube-dns` muestra el motivo:

<img src="../images/ts-calico-cni-path.png" width="760" alt="failed to find plugin calico in path /usr/lib/cni">

**Causa.** El containerd de Debian busca los plugins CNI en `/usr/lib/cni`, pero Calico los instala en `/opt/cni/bin`.
**Solución.** En **todos** los nodos, pon `bin_dir = "/opt/cni/bin"` en `/etc/containerd/config.toml`, reinicia containerd y vuelve a crear los Pods atascados:

```bash
sed -i -E 's#^([[:space:]]*bin_dir = )"/usr/lib/cni"#\1"/opt/cni/bin"#' /etc/containerd/config.toml
systemctl restart containerd
kubectl -n kube-system delete pod -l k8s-app=kube-dns
kubectl -n kube-system delete pod -l k8s-app=calico-kube-controllers
```

<img src="../images/ts-cni-bin-dir-fixed.png" width="760" alt="bin_dir corregido, plugins presentes en /opt/cni/bin, nodos Ready">

Desde v0.1.0, `setup-containerd.sh` (Parte 2) aplica esta corrección automáticamente.

### `curl` a la IP del LoadBalancer falla

<img src="../images/ts-lb-curl-failed.png" width="760" alt="Pods de prueba en ContainerCreating, curl falla">

**Causa.** El Service obtuvo `192.168.126.100`, pero sus Pods seguían en `ContainerCreating` (el problema de CNI de arriba), así que nada respondía.
**Solución.** Arregla primero los Pods (`kubectl get pods -o wide` debe mostrar `Running`). Si los Pods funcionan y sigue fallando: ¿la IP está dentro de tu subred VMnet8? ¿Los speakers de MetalLB están en `Running`? ¿Otro dispositivo usa esa IP?

### `ImagePullBackOff` con `toomanyrequests`

**Causa.** Docker Hub limita las descargas anónimas de imágenes por IP; todo lo que está detrás del NAT de VMware comparte la IP pública de tu PC.
**Solución.** Espera unos minutos y después borra los Pods que fallan para que lo reintenten: `kubectl -n kube-system delete pod -l k8s-app=calico-node`.

### Error del webhook de MetalLB al aplicar el pool

**Causa.** `metallb-pool.yaml` se aplicó antes de que el webhook de MetalLB estuviera listo.
**Solución.** `kubectl wait -n metallb-system --for=condition=Ready pod --all --timeout=180s` y vuelve a aplicarlo.

---

## 🚀 Despliegue del juego

### `CrashLoopBackOff` del lobby con `ValueError` sobre `tcp://`

<img src="../images/ts-service-links-error.png" width="760" alt="ValueError: invalid literal for int() with base 10: tcp://10.106.133.141:80">

**Causa.** Kubernetes inyecta variables para cada Service del Namespace. Un Service llamado `orbit` (ahora `escape`) generó `ORBIT_PORT=tcp://10.106.133.141:80`, y el servidor lo leyó como su número de puerto.
**Solución.** `enableServiceLinks: false` en la spec del Pod; ya está en `k8s/escape.yaml` y en cada Pod de sala. Para un despliegue antiguo:

```bash
kubectl -n escape-system patch deployment escape-lobby --type=json \
  -p='[{"op":"add","path":"/spec/template/spec/enableServiceLinks","value":false}]'
```

<img src="../images/ts-service-links-fixed.png" width="760" alt="Rollout correcto tras el parche">

### `ErrImageNeverPull`

**Causa.** `imagePullPolicy: Never` y la imagen no está en el containerd de ese nodo.
**Solución.** Comprueba `ctr -n k8s.io images ls | grep escape` en el nodo. Vuelve a ejecutar `bash scripts/build-and-deploy.sh` (el paso 2 importa en kube-cp, el paso 3 en los workers).

### `EXTERNAL-IP` se queda en `<pending>`

**Causa.** MetalLB no tiene ninguna dirección libre que coincida con `metallb.universe.tf/loadBalancerIPs`; a menudo porque la app de prueba sigue ocupando `.100`, o porque el pool no está en tu subred.
**Solución.** `kubectl delete -f cluster/06-test/escape-beacon.yaml`; comprueba `kubectl get ipaddresspool -n metallb-system`; haz que la IP de `k8s/escape.yaml` coincida con el pool.

### Los Pods de sala se quedan en `Pending`

```bash
kubectl -n escape-rooms describe pod <room-pod> | tail -5
```

| Mensaje | Solución |
|---|---|
| `didn't match Pod's node affinity/selector` | ningún nodo tiene `escape.io/image=ready`: vuelve a ejecutar el script de despliegue, o `kubectl label node kube-cp escape.io/image=ready` |
| `Insufficient cpu` / `memory` | los nodos están llenos: baja `ESCAPE_MAX_ROOMS` o añade un worker |

Pasados 90 segundos, el lobby renuncia a ese Pod y ejecuta la sala en memoria, así que el jugador puede seguir jugando.

### Todas las salas muestran `(local)` en el panel de salas

**Causa.** El lobby no pudo crear Pods, así que recurrió a salas en memoria. Motivos típicos: `ESCAPE_SESSION_PODS=0`, se alcanzó el límite `ESCAPE_MAX_ROOMS`, falta RBAC o el kubectl de la imagen no llega a la API.
**Solución.** Busca `pod_error` en el log del lobby y comprueba:

```bash
kubectl auth can-i create pods -n escape-rooms --as=system:serviceaccount:escape-system:escape-game
kubectl -n escape-system get deploy escape-lobby -o jsonpath='{.spec.template.spec.containers[0].env}'
```

---

## 📮 ¿Sigues atascado?

1. Busca en las [issues existentes](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues?q=is%3Aissue).
2. Lee la [guía de issues](../../../.github/issue-guide/ISSUE_GUIDE.es.md) (cualquiera de los 6 idiomas sirve).
3. [Abre una issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose) con la edición, lo que hiciste, lo que esperabas y una captura o un log.

Salida útil para adjuntar (quita las contraseñas y las IP privadas que no quieras compartir):

```bash
kubectl get nodes -o wide
kubectl -n escape-system get pods,svc -o wide
kubectl -n escape-system logs deploy/escape-lobby --tail=100
kubectl -n escape-rooms get pods -o wide
```

---

Siguiente: [09 · Referencia →](../../09-Reference/README/README.es.md)
