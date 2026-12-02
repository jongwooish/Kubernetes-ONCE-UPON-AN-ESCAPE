# 06-2 · Desplegar el juego

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | **Español** | [Français](README.fr.md)

[← 06-1 · Montaje del clúster](../../01-Cluster-Setup/README/README.es.md) · Siguiente: [06-3 · Salas y escalado →](../../03-Rooms-and-Scaling/README/README.es.md)

Construye la imagen del juego en `kube-cp`, ponla en cada nodo y despliega el vestíbulo. Un solo script lo hace todo: [`scripts/build-and-deploy.sh`](../../../../scripts/build-and-deploy.sh).

## Contenido

- [Antes de empezar](#antes-de-empezar)
- [Opcional: claves SSH para los workers](#opcional-claves-ssh-para-los-workers)
- [Ejecuta el script de despliegue](#ejecuta-el-script-de-despliegue)
- [Qué hace cada paso](#qué-hace-cada-paso)
- [Abre el juego](#abre-el-juego)
- [Comprueba que todo está sano](#comprueba-que-todo-está-sano)
- [Actualizar después de cambiar el código](#actualizar-después-de-cambiar-el-código)
- [Desinstalar](#desinstalar)

## Antes de empezar

- [06-1 · Montaje del clúster](../../01-Cluster-Setup/README/README.es.md) está terminado: 3 nodos `Ready`, MetalLB en marcha, la app de prueba **eliminada**.
- Eres `root` en `kube-cp`, dentro de la carpeta descomprimida `~/once-upon-an-escape`.
- `k8s/escape.yaml` usa **tu** IP si tu subred no es `192.168.126.0/24` ([cómo](../../01-Cluster-Setup/README/README.es.md#comprueba-primero-tu-subred)).
- **Podman** está instalado en `kube-cp` (`apt-get install -y podman`). Kubernetes en sí no necesita Podman; solo lo usamos para construir la imagen.

## Opcional: claves SSH para los workers

Para que los Pods de sala puedan ejecutarse en los workers, el script copia la imagen a cada worker con `scp` y `ssh` como root. Sin claves, te pide la contraseña de cada worker dos veces. Configura las claves una vez para evitarlo:

```bash
ssh-keygen -t ed25519 -N '' -f ~/.ssh/id_ed25519      # sáltalo si ya tienes una clave
ssh-copy-id root@192.168.126.11
ssh-copy-id root@192.168.126.12
```

¿No quieres tocar los workers? Usa `DISTRIBUTE=0` más abajo: entonces todos los Pods de sala se ejecutan en `kube-cp`.

## Ejecuta el script de despliegue

```bash
cd ~/once-upon-an-escape
sed -i 's/\r$//' scripts/*.sh           # solo si los archivos pasaron por Windows
bash scripts/build-and-deploy.sh         # salas en todos los nodos
# o bien
DISTRIBUTE=0 bash scripts/build-and-deploy.sh   # salas solo en kube-cp, sin SSH a los workers
```

La primera construcción tarda varios minutos porque descarga Python, kubectl y los recursos 3D. Las siguientes reutilizan la caché.

<img src="../images/build-image.png" width="760" alt="podman build e importación en containerd">

*(Captura de una construcción temprana sin el paso de los recursos; la tuya tendrá algunas líneas `STEP` más.)*

## Qué hace cada paso

| Paso | Comando (simplificado) | Por qué |
|---|---|---|
| **1/6** Construir | `podman build -t localhost/escape:0.1.0 .` | Crear la imagen a partir del [`Dockerfile`](../../../../Dockerfile) |
| **2/6** Importar | `podman save` → `ctr -n k8s.io images import` → `kubectl label node kube-cp escape.io/image=ready` | Kubernetes usa containerd, no Podman. Mueve la imagen al namespace `k8s.io` de containerd y marca este nodo como "tiene la imagen" |
| **3/6** Distribuir | `scp` del `.tar` a cada worker → `ctr images import` → etiquetar el worker | Los Pods de sala solo pueden arrancar donde existe la imagen (`imagePullPolicy: Never`). A un worker que falla se le **quita** la etiqueta, así que nunca se programa una sala allí |
| **4/6** Quitar lo antiguo | `kubectl delete namespace orbit-system --ignore-not-found` | Limpieza del nombre anterior del proyecto; no hace nada si no existe |
| **5/6** Desplegar | `kubectl apply -f k8s/escape.yaml`, reiniciar el vestíbulo, eliminar los Pods de sala antiguos | Crear / actualizar namespaces, RBAC, Deployment y Service; empezar de cero con la imagen nueva |
| **6/6** Esperar | `kubectl rollout status deployment/escape-lobby` | Esperar a que pase la readiness probe del vestíbulo y luego imprimir los Pods, el Service y la URL |

Al final ves el vestíbulo en `Running` y el Service con `EXTERNAL-IP 192.168.126.100`:

<img src="../images/deploy-done.png" width="760" alt="Despliegue terminado: vestíbulo en Running, IP del LoadBalancer">

## Abre el juego

En tu PC con Windows abre **http://192.168.126.100/** (o tu dirección de MetalLB). Entra con un apodo y reserva un tema.

Mira el log del vestíbulo y los Pods de sala mientras juegas:

```bash
kubectl -n escape-system logs deploy/escape-lobby -f       # el vestíbulo
kubectl -n escape-rooms get pods -o wide -w                # los Pods de sala aparecen y desaparecen
```

<img src="../images/lobby-log.png" width="620" alt="Log del vestíbulo y Pods de sala en observación">

El vestíbulo también tiene su propio **Panel de salas**: *Vestíbulo → Panel de salas* muestra cada sala en marcha, su nodo y su IP de Pod.

## Comprueba que todo está sano

```bash
kubectl get nodes -L escape.io/image                       # qué nodos tienen la imagen
kubectl -n escape-system get deploy,pods,svc -o wide
kubectl -n escape-rooms get pods -o wide
curl -s http://192.168.126.100/api/health                  # {"ok": true, "version": "0.1.0"}
kubectl auth can-i create pods -n escape-rooms --as=system:serviceaccount:escape-system:escape-game   # yes
```

| Ves | Significa |
|---|---|
| Service `EXTERNAL-IP <pending>` | MetalLB no tiene direcciones libres: revisa el pool y que la app de prueba esté eliminada |
| Vestíbulo en `ErrImageNeverPull` | la imagen no está en containerd en `kube-cp`: vuelve a ejecutar el script y revisa el paso 2 |
| Vestíbulo en `CrashLoopBackOff` con `ValueError … ESCAPE_` | un manifiesto antiguo sin `enableServiceLinks: false`: [08 · Solución de problemas](../../../08-Troubleshooting/README/README.es.md) |
| Pod de sala en `Pending` | ningún nodo tiene `escape.io/image=ready`, o el nodo está lleno: `kubectl -n escape-rooms describe pod <name>` |

## Actualizar después de cambiar el código

Cambia archivos en `~/once-upon-an-escape` y vuelve a ejecutar el mismo script. La etiqueta de la imagen sigue siendo `0.1.0`, así que el script reinicia el vestíbulo y elimina los Pods de sala antiguos para asegurarse de que se usa la imagen nueva.

Las partidas guardadas se conservan, porque viven en `kube-cp`, en `/var/lib/escape`.

## Desinstalar

```bash
kubectl delete -f k8s/escape.yaml                # namespaces, RBAC, Deployment, Service (y todos los Pods de sala)
rm -rf /var/lib/escape                           # perfiles de jugador: solo si quieres borrarlos
ctr -n k8s.io images rm localhost/escape:0.1.0   # en cada nodo que tenga la imagen
kubectl label node --all escape.io/image-
```

---

Siguiente: [06-3 · Salas y escalado →](../../03-Rooms-and-Scaling/README/README.es.md)
