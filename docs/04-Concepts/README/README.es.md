# 04 · Conceptos

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | **Español** | [Français](README.fr.md)

[← Documentación](../../README/README.es.md) · Siguiente: [05 · Arquitectura →](../../05-Architecture/README/README.es.md)

La teoría que necesitas para el recorrido de Kubernetes / Docker, explicada con la menor jerga posible.
Cada idea termina con **"En este juego"**: dónde puedes verla funcionando en este repositorio.

> [!TIP]
> No hace falta leer esta página de principio a fin antes de empezar. Tenla abierta junto a [06 · Configuración](../../06-Configuration/README/README.es.md) y vuelve cuando aparezca una palabra nueva.

## Contenido

1. [La idea general: un café de escape](#1-la-idea-general-un-café-de-escape)
2. [Programa, proceso, servidor, puerto](#2-programa-proceso-servidor-puerto)
3. [Máquinas virtuales y contenedores](#3-máquinas-virtuales-y-contenedores)
4. [Imágenes, contenedores y registros](#4-imágenes-contenedores-y-registros)
5. [Docker, Podman, containerd — quién hace qué](#5-docker-podman-containerd--quién-hace-qué)
6. [¿Por qué Kubernetes?](#6-por-qué-kubernetes)
7. [Las partes de un clúster de Kubernetes](#7-las-partes-de-un-clúster-de-kubernetes)
8. [Describir lo que quieres: YAML y `kubectl apply`](#8-describir-lo-que-quieres-yaml-y-kubectl-apply)
9. [Objetos de Kubernetes que usa este juego](#9-objetos-de-kubernetes-que-usa-este-juego)
10. [Elegir un nodo: etiquetas, selectores, afinidad, taints](#10-elegir-un-nodo-etiquetas-selectores-afinidad-taints)
11. [Salud y recursos: sondas, requests, limits](#11-salud-y-recursos-sondas-requests-limits)
12. [Redes: IPs de Pod, CNI, Services, LoadBalancer](#12-redes-ips-de-pod-cni-services-loadbalancer)
13. [Almacenamiento: dónde viven las partidas guardadas](#13-almacenamiento-dónde-viven-las-partidas-guardadas)
14. [Permisos: ServiceAccount y RBAC](#14-permisos-serviceaccount-y-rbac)
15. [Todo en un mapa](#15-todo-en-un-mapa)
16. [Glosario](#16-glosario)
17. [Para saber más](#17-para-saber-más)

---

## 1. La idea general: un café de escape

Imagina un café de escape real.

| En el café | En este proyecto |
|---|---|
| La **recepción** recibe a los clientes, vende extras y toma las reservas | El **vestíbulo**: un único servidor web para todo el juego |
| Cada reserva recibe **su propia sala privada** | Cada reserva recibe **su propio Pod de sala** |
| Cuando los clientes se van, la sala se limpia y se cierra | Cuando termina la partida, el Pod de sala se **elimina** |
| El **encargado** decide qué planta tiene una sala libre | **Kubernetes** decide qué ordenador (nodo) ejecuta la sala |
| El edificio del café | El **clúster**: tres máquinas virtuales trabajando juntas |
| La dirección del letrero | La **IP del LoadBalancer** `192.168.126.100` |

Esa es toda la idea. Todo lo que sigue explica las piezas que la hacen funcionar.

## 2. Programa, proceso, servidor, puerto

- Un **programa** es un archivo en el disco, por ejemplo `server/main.py`.
- Un **proceso** es un programa en ejecución. Tiene memoria, y el sistema operativo le da un identificador.
- Un **servidor** es un proceso que espera peticiones y las responde. Nuestro servidor de juego espera a los navegadores.
- Un **puerto** es una puerta numerada de un ordenador. Un ordenador tiene muchos puertos; un proceso escucha en uno de ellos.
  Nuestro servidor escucha en el **8080**. Los navegadores usan el **80** por defecto; por eso el Service de Kubernetes asigna `80 → 8080`.

> **En este juego:** `python3 -m server.main` arranca el servidor. `ESCAPE_LISTEN_PORT=8080` elige el puerto.

## 3. Máquinas virtuales y contenedores

Ambos te permiten ejecutar software en una caja aislada, pero a distintos niveles.

```mermaid
flowchart TB
  subgraph VM["Máquinas virtuales"]
    direction TB
    H1[Hardware] --> HV[Hipervisor<br>VMware Workstation]
    HV --> G1[SO invitado<br>kernel de Debian] --> A1[App]
    HV --> G2[SO invitado<br>kernel de Debian] --> A2[App]
  end
  subgraph CT["Contenedores"]
    direction TB
    H2[Hardware] --> OS[Un solo kernel<br>Linux]
    OS --> R[Runtime de contenedores]
    R --> C1[Contenedor<br>app + bibliotecas]
    R --> C2[Contenedor<br>app + bibliotecas]
  end
```

| | Máquina virtual | Contenedor |
|---|---|---|
| Qué hay dentro | un sistema operativo completo con su propio kernel | solo la app y los archivos que necesita |
| Arranca en | de decenas de segundos a minutos | alrededor de un segundo |
| Tamaño | gigabytes | de megabytes a unos cientos de MB |
| Aislamiento | muy fuerte (kernel separado) | suficiente para la mayoría de apps (kernel compartido, separado por *namespaces* y *cgroups*) |
| Ideal para | ejecutar sistemas operativos distintos, laboratorios | empaquetar y ejecutar muchas copias de una app |

Dos funciones de Linux hacen posibles los contenedores:

- Los **namespaces** dan a un proceso su propia vista del sistema: su propia lista de procesos, su propia red, sus propios archivos. Dentro de la caja, la app cree que está sola.
- Los **cgroups** (control groups) limitan cuánta CPU y memoria puede usar la caja.

> **En este juego:** usamos **las dos cosas**. Tres **VMs** (`kube-cp`, `kube-w1`, `kube-w2`) son los "ordenadores" del clúster. Sobre ellas, el vestíbulo y cada sala se ejecutan como **contenedores**. Una sala arranca en un segundo aproximadamente; por eso cada reserva puede recibir una nueva.

## 4. Imágenes, contenedores y registros

- Una **imagen** es un paquete de solo lectura: una base de sistema operativo, Python, nuestro código, los recursos 3D y el comando de arranque. Piensa en ella como una **receta congelada + ingredientes**.
- Un **contenedor** es una copia en ejecución de una imagen. Puedes arrancar muchos contenedores a partir de una imagen, igual que horneas muchos pasteles con una receta.
- Un **registro** es una tienda de imágenes (Docker Hub, GitHub Container Registry …). `docker.io/library/python:3.13-slim` viene de Docker Hub.
- Un **Dockerfile** (también llamado *Containerfile*) es la receta que construye una imagen, una capa por paso.

Nuestro [`Dockerfile`](../../../Dockerfile), paso a paso:

```dockerfile
FROM docker.io/library/python:3.13-slim        # 1. partir de una imagen pequeña de Debian + Python
RUN python3 -c "...urlretrieve(.../kubectl)"   # 2. añadir kubectl, para que el vestíbulo pueda crear Pods de sala
WORKDIR /app
COPY server/ data/ ...                         # 3. copiar el servidor del juego y los datos de los temas
RUN python3 scripts/fetch_assets.py            # 4. descargar los recursos 3D CC0 DENTRO de la imagen
COPY web/ /app/web/                            # 5. copiar el cliente del navegador
ENV ESCAPE_LISTEN_PORT=8080 ESCAPE_SAVE_DIR=/save
EXPOSE 8080
CMD ["python3", "-m", "server.main"]           # 6. qué ejecutar cuando arranca un contenedor
```

**Capas y caché.** Cada paso crea una capa. Si un paso y todo lo anterior no han cambiado, el constructor reutiliza la capa antigua. Por eso la lenta descarga de recursos (paso 4) va *antes* de `COPY web/`: cambiar el JavaScript no vuelve a descargar los recursos.

> **En este juego:** una sola imagen, `localhost/escape:0.1.0`, cumple **dos papeles**. La variable de entorno `ESCAPE_MODE` decide: `lobby` (web + tienda + reservas) o `room` (un tema, una partida).

## 5. Docker, Podman, containerd — quién hace qué

Muchas herramientas llevan "contenedor" en su descripción. Trabajan a niveles distintos:

```mermaid
flowchart LR
  U[Tú] --> P[Podman / Docker<br>construir, ejecutar, guardar imágenes]
  K[kubelet<br>agente de nodo de Kubernetes] -->|CRI| CD[containerd<br>guarda y ejecuta contenedores]
  CD --> RC[runc<br>arranca el proceso de Linux]
  P -. podman save → ctr import .-> CD
```

| Herramienta | Nivel | Aquí se usa para |
|---|---|---|
| **Docker** | herramienta de desarrollo: build, run, compose | la edición independiente (`docker compose up`) |
| **Podman** | compatible con Docker, sin demonio en segundo plano, a menudo preinstalado en Linux | construir la imagen en `kube-cp` (`podman build`) |
| **containerd** | el runtime con el que habla Kubernetes en cada nodo | ejecutar el vestíbulo y los Pods de sala |
| **ctr** | la herramienta de línea de comandos propia de containerd | importar nuestra imagen en containerd |
| **CRI** | Container Runtime Interface: el "enchufe" entre kubelet y un runtime | (automático) |
| **runc** | la pieza más pequeña: arranca de verdad el proceso aislado de Linux | (automático) |

**¿Por qué `podman save` y `ctr import`?** Lo normal es subir una imagen a un registro y que cada nodo la descargue. En este laboratorio no tenemos registro, así que `scripts/build-and-deploy.sh` lo hace a mano:

```bash
podman build -t localhost/escape:0.1.0 .                     # construir
podman save -o /tmp/escape-0.1.0.tar localhost/escape:0.1.0  # imagen → un archivo .tar
ctr -n k8s.io images import /tmp/escape-0.1.0.tar            # .tar → containerd (namespace k8s.io = el que usa Kubernetes)
scp /tmp/escape-0.1.0.tar root@kube-w1:/tmp/ && ssh root@kube-w1 ctr -n k8s.io images import ...   # lo mismo en cada worker
```

Como la imagen ya está en el nodo, los Pods usan `imagePullPolicy: Never`: "no intentes descargarla".

> **En este juego:** un nodo que tiene la imagen recibe la etiqueta `escape.io/image=ready`. Los Pods de sala solo se colocan en nodos con esa etiqueta ([sección 10](#10-elegir-un-nodo-etiquetas-selectores-afinidad-taints)).

## 6. ¿Por qué Kubernetes?

Docker por sí solo ejecuta contenedores en **un** ordenador. En cuanto tienes varios ordenadores y muchos contenedores, alguien tiene que responder preguntas como:

- ¿Qué ordenador tiene sitio para el siguiente contenedor?
- Un contenedor se ha caído: ¿quién lo reinicia?
- Los contenedores van y vienen con IPs nuevas: ¿cómo los encuentran los usuarios?
- ¿Quién puede crear o eliminar contenedores?

**Kubernetes** (a menudo escrito **K8s**: K, 8 letras, s) responde a esas preguntas. Le dices **lo que quieres** ("un vestíbulo, accesible en esta IP") y sigue trabajando hasta que la realidad coincide. Esto se llama gestión por **estado deseado** o **declarativa**.

```mermaid
flowchart LR
  D[Estado deseado<br>el YAML que escribiste] --> C{Controlador<br>compara}
  A[Estado real<br>lo que se está ejecutando] --> C
  C -->|¿distinto?| F[Corregir:<br>arrancar, parar, mover]
  F --> A
```

Este bucle nunca se detiene. Si eliminas a mano el Pod del vestíbulo, el controlador del Deployment crea uno nuevo pocos segundos después.

## 7. Las partes de un clúster de Kubernetes

Un **clúster** es un grupo de máquinas (**nodos**). Uno o más forman el **plano de control** (el cerebro); el resto son **workers** (las manos).

```mermaid
flowchart TB
  subgraph CP["kube-cp — plano de control (192.168.126.10)"]
    API[kube-apiserver<br>puerta de entrada de cada petición]
    ETCD[(etcd<br>la base de datos del estado deseado)]
    SCH[kube-scheduler<br>elige un nodo para los Pods nuevos]
    CM[controller-manager<br>los bucles que corrigen]
    API <--> ETCD
    SCH --> API
    CM --> API
  end
  subgraph W1["kube-w1 — worker (.11)"]
    K1[kubelet] --> C1[containerd]
    P1[kube-proxy]
  end
  subgraph W2["kube-w2 — worker (.12)"]
    K2[kubelet] --> C2[containerd]
    P2[kube-proxy]
  end
  K1 --> API
  K2 --> API
  U[kubectl] --> API
```

| Parte | Se ejecuta en | Función |
|---|---|---|
| **kube-apiserver** | plano de control | La única puerta de entrada al clúster. `kubectl`, los kubelets y los controladores hablan con él |
| **etcd** | plano de control | Base de datos clave-valor pequeña y fiable que guarda todos los objetos |
| **kube-scheduler** | plano de control | Mira los Pods nuevos sin nodo y elige el mejor nodo |
| **kube-controller-manager** | plano de control | Ejecuta los controladores (Deployment, ReplicaSet, Node …) que mantienen deseado = real |
| **kubelet** | cada nodo | El agente del nodo. Recibe los Pods de su nodo y pide a containerd que los ejecute |
| **kube-proxy** | cada nodo | Programa reglas de red para que las IPs de los Services lleguen a los Pods correctos |
| **runtime de contenedores** | cada nodo | containerd en nuestro caso |
| **plugin CNI** | cada nodo | Da IPs a los Pods y los conecta (Calico) |

Herramientas que escribirás:

- **kubeadm** construye el clúster: `kubeadm init` en el plano de control, `kubeadm join` en los workers.
- **kubectl** es el mando a distancia: `kubectl get pods`, `kubectl apply -f`, `kubectl logs`.
- **kubeconfig** (`~/.kube/config`) es el archivo que le dice a kubectl dónde está el servidor de API y quién eres. Aquí solo existe en `kube-cp`; por eso `kubectl` falla en un worker ([08 · Solución de problemas](../../08-Troubleshooting/README/README.es.md)).

> **En este juego:** el clúster se construye con los scripts de [`cluster/`](../../../cluster/): Debian 13, Kubernetes 1.34, containerd, Calico, MetalLB.

## 8. Describir lo que quieres: YAML y `kubectl apply`

Los objetos de Kubernetes se escriben en **YAML**: texto `clave: valor` con sangría. Todos los objetos tienen las mismas cuatro partes:

```yaml
apiVersion: apps/v1          # qué versión de la API define este tipo
kind: Deployment             # qué tipo de objeto
metadata:                    # nombre, namespace, etiquetas
  name: escape-lobby
  namespace: escape-system
spec:                        # lo que quieres (estado deseado)
  replicas: 1
  ...
```

`kubectl apply -f k8s/escape.yaml` envía el archivo entero al servidor de API. Volver a ejecutarlo es seguro: Kubernetes solo cambia lo que es distinto. En un archivo pueden vivir varios objetos, separados por `---`.

> **En este juego:** todo lo permanente está en un solo archivo, [`k8s/escape.yaml`](../../../k8s/escape.yaml). Los Pods de sala **no** están en ese archivo: el vestíbulo los crea sobre la marcha desde Python (`server/sessions.py`, `_pod_manifest`).

## 9. Objetos de Kubernetes que usa este juego

### Namespace: carpetas para objetos

Un **Namespace** agrupa objetos y te permite fijar permisos por grupo. Los nombres solo tienen que ser únicos dentro de un namespace.

> **En este juego:** `escape-system` contiene el vestíbulo; `escape-rooms` contiene los Pods de sala. Limpiar todas las salas es un solo comando: `kubectl -n escape-rooms delete pod -l app=escape-room`.

### Pod: lo más pequeño que ejecuta Kubernetes

Un **Pod** es uno o más contenedores que comparten una dirección IP y se ejecutan en el mismo nodo. Normalmente: un Pod = un contenedor.

- Los Pods son **desechables**. Cuando un Pod muere, no se repara; se crea uno nuevo.
- Cada Pod recibe su propia IP del CNI (p. ej. `10.244.1.23`).

> **En este juego:** cada reserva crea un Pod con un nombre como `room-tower-3fa9c1`. Tiene `restartPolicy: Never` (una partida terminada no debe reiniciarse) y `activeDeadlineSeconds` = tiempo límite + 30 minutos, así que una sala olvidada se elimina sola.

### Deployment: "mantén N copias de este Pod en marcha"

Un **Deployment** gestiona un **ReplicaSet**, que mantiene vivo el número pedido de copias del Pod (**réplicas**) y las sustituye durante las actualizaciones.

> **En este juego:** `escape-lobby` tiene `replicas: 1` y `strategy: Recreate`. Una sola copia, porque las partidas activas se guardan en la memoria del vestíbulo; *Recreate* detiene el vestíbulo antiguo antes de arrancar el nuevo, así que nunca hay dos vestíbulos peleándose por los mismos archivos guardados.

### Service: un nombre y una dirección estables

Las IPs de los Pods cambian cada vez que un Pod se vuelve a crear. Un **Service** da a un grupo de Pods (elegidos por **etiquetas**) una dirección estable y les reparte el tráfico.

| Tipo | Accesible desde | Uso típico |
|---|---|---|
| `ClusterIP` (por defecto) | solo dentro del clúster | de Pod a Pod |
| `NodePort` | `<IP de cualquier nodo>:30000–32767` | pruebas rápidas |
| `LoadBalancer` | una IP externa real | usuarios fuera del clúster |

> **En este juego:** el Service `escape` es `type: LoadBalancer`, selecciona los Pods con `app: escape-lobby` y asigna el puerto **80 → 8080**. MetalLB le da `192.168.126.100`. Los Pods de sala **no** tienen Service: solo el vestíbulo habla con ellos, directamente por la IP del Pod.

### ConfigMap: ajustes y archivos como objeto

Un **ConfigMap** guarda texto (ajustes, archivos pequeños) y puede montarse dentro de un Pod como archivos.

> **En este juego:** el ConfigMap opcional `escape-custom-themes` se monta en `/extra-themes`. Pon en él el JSON de tu propio tema y aparecerá en el vestíbulo ([06 · Configuración → Temas propios](../../06-Configuration/05-Custom-Themes/README/README.es.md)).

### ServiceAccount, Role, RoleBinding: mira la [sección 14](#14-permisos-serviceaccount-y-rbac).

## 10. Elegir un nodo: etiquetas, selectores, afinidad, taints

Las **etiquetas** (labels) son marcas `clave=valor` en cualquier objeto. Los **selectores** encuentran objetos por etiqueta.

```bash
kubectl label node kube-w1 escape.io/image=ready
kubectl get nodes -L escape.io/image          # mostrar esa etiqueta como columna
kubectl get pods -l app=escape-room           # seleccionar por etiqueta
```

Formas de influir en dónde se ejecuta un Pod, de la más simple a la más flexible:

| Herramienta | Significado | En este juego |
|---|---|---|
| `nodeSelector` | "solo nodos con exactamente esta etiqueta" | el vestíbulo: `kubernetes.io/hostname: kube-cp` (las partidas guardadas viven en ese nodo) |
| **afinidad de nodo** (required) | lo mismo, pero con operadores como `In`, `NotIn`, `Exists` | Pods de sala: solo nodos donde `escape.io/image` es `ready` |
| **antiafinidad de Pod** (preferred) | "intenta no ponerme junto a Pods como estos" | los Pods de sala prefieren nodos con menos salas (`weight: 50`), así que las salas se reparten |
| **taint** (en un nodo) | "mantén alejados a los Pods salvo que lo toleren" | el plano de control tiene `node-role.kubernetes.io/control-plane:NoSchedule` |
| **toleration** (en un Pod) | "acepto ese taint" | el vestíbulo y los Pods de sala lo toleran, así que *pueden* ejecutarse en `kube-cp` |

Las reglas *required* deben cumplirse, o el Pod se queda en `Pending`. Las reglas *preferred* son deseos con un peso.

## 11. Salud y recursos: sondas, requests, limits

Las **sondas** (probes) permiten al kubelet comprobar un contenedor:

| Sonda | Pregunta | Si falla |
|---|---|---|
| `readinessProbe` | "¿Estás listo para recibir tráfico?" | se retira del Service hasta que esté listo |
| `livenessProbe` | "¿Sigues vivo?" | se reinicia el contenedor |
| `startupProbe` | "¿Has terminado de arrancar?" | (no se usa aquí) |

> **En este juego:** el vestíbulo responde a `GET /api/health`; los Pods de sala responden a `GET /room/health` cada segundo. El vestíbulo espera con `kubectl wait --for=condition=Ready` antes de dejar pasar al jugador, así que la sala está lista justo cuando la pantalla aparece.

Las **requests y los limits** describen CPU y memoria:

- **request** = lo que el Pod tiene garantizado. El scheduler solo coloca un Pod donde caben sus requests.
- **limit** = el máximo. Usar más memoria que el limit mata el contenedor (**OOMKilled**).
- La CPU se cuenta en **milicores**: `1000m` = un núcleo de CPU, `20m` = el 2 % de un núcleo.

| Pod | Request de CPU | Request de memoria | Limit de memoria |
|---|---|---|---|
| vestíbulo | 100m | 96 Mi | 384 Mi |
| cada sala | 20m | 32 Mi | 128 Mi |

Una sala es diminuta porque solo comprueba reglas; todo el dibujo 3D ocurre en el navegador del jugador.

## 12. Redes: IPs de Pod, CNI, Services, LoadBalancer

En este laboratorio existen tres rangos de direcciones distintos. Mantenerlos separados es la idea de red más importante aquí:

| Rango | Quién lo usa | Ejemplo |
|---|---|---|
| `192.168.126.0/24` | las VMs en la red NAT de VMware (**VMnet8**) | `kube-cp` = `.10`, juego = `.100` |
| `10.244.0.0/16` | **IPs de Pod**, asignadas por Calico | `10.244.1.23` |
| `10.96.0.0/12` | **ClusterIPs de Service**, virtuales | `10.96.0.10` (DNS) |

**CNI y Calico.** Kubernetes no conecta los Pods por sí mismo. Un **plugin CNI** (Container Network Interface) da a cada Pod una IP y enruta el tráfico entre nodos. Nosotros usamos **Calico**. Hasta que se instala un CNI, todos los nodos están `NotReady`.

> [!IMPORTANT]
> El rango de Pods por defecto de Calico es `192.168.0.0/16`, que **contiene** nuestra red de VMs `192.168.126.0/24`. Dos redes que reclaman las mismas direcciones rompen el enrutamiento. Por eso `cluster/04-calico/prepare-calico.sh` lo cambia a `10.244.0.0/16`, el mismo `podSubnet` que se pasa a `kubeadm init`.

**kube-proxy** convierte la IP virtual de un Service en IPs reales de Pod mediante reglas de iptables en cada nodo.

**LoadBalancer y MetalLB.** En una nube (AWS, GCP …), `type: LoadBalancer` le pide a la nube una IP pública. En nuestras propias VMs no hay nube, así que el Service se quedaría en `<pending>` para siempre. **MetalLB** llena ese hueco:

1. Le das a MetalLB un **pool** de direcciones libres de la red de VMs: `192.168.126.100–120`.
2. Cuando aparece un Service LoadBalancer, MetalLB elige una dirección del pool.
3. En **modo L2**, un nodo responde a las peticiones **ARP** para esa dirección ("¡`192.168.126.100` soy yo!"), así que el tráfico de tu navegador en Windows llega al clúster.

```mermaid
sequenceDiagram
  participant B as Navegador en Windows
  participant N as Un nodo (speaker de MetalLB)
  participant S as Service escape
  participant L as Pod del vestíbulo 10.244.x.x:8080
  participant R as Pod de sala 10.244.y.y:8080
  B->>N: ARP: ¿quién tiene 192.168.126.100?
  N-->>B: yo (MAC de este nodo)
  B->>N: GET http://192.168.126.100/
  N->>S: reglas de kube-proxy
  S->>L: puerto 80 → 8080
  B->>L: POST /api/run/unlock (probar un candado)
  L->>R: POST http://10.244.y.y:8080/room/unlock
  R-->>L: resultado
  L-->>B: resultado
```

**Service links.** Por defecto, Kubernetes mete cada Service del namespace en cada contenedor como variables de entorno del tipo `ESCAPE_PORT=tcp://10.96.x.x:80`. Nuestra app también lee variables `ESCAPE_*`, así que un Service llamado `escape` la rompía. Todos nuestros Pods fijan `enableServiceLinks: false` ([08 · Solución de problemas](../../08-Troubleshooting/README/README.es.md)).

## 13. Almacenamiento: dónde viven las partidas guardadas

Los archivos escritos dentro de un contenedor desaparecen con el contenedor. Para conservar datos montas un **volumen**.

| Tipo de volumen | Significado | En este juego |
|---|---|---|
| `hostPath` | una carpeta del propio nodo | `/var/lib/escape` en `kube-cp` → `/save` en el vestíbulo (perfiles de jugador) |
| `configMap` | archivos de un ConfigMap | temas propios en `/extra-themes` |
| `persistentVolumeClaim` | almacenamiento de un sistema de almacenamiento | (no se usa: para un laboratorio basta con una carpeta en un nodo) |

Como `hostPath` está atado a un nodo, el vestíbulo se fija a `kube-cp` con `nodeSelector`. Los Pods de sala **no guardan archivos**: cuando termina una partida, el vestíbulo escribe el resultado en el perfil del jugador.

## 14. Permisos: ServiceAccount y RBAC

Un Pod que habla con el servidor de API necesita una identidad y permisos.

- Una **ServiceAccount** es una identidad para Pods. Su token se monta automáticamente en el Pod, y `kubectl` dentro del Pod lo usa.
- **RBAC** (Role-Based Access Control) dice qué puede hacer una identidad:
  - un **Role** enumera los `verbs` permitidos sobre `resources` dentro de **un namespace**;
  - un **RoleBinding** asigna ese Role a una ServiceAccount (o a un usuario).

> **En este juego:** la ServiceAccount `escape-game` (en `escape-system`) está vinculada al Role `escape-room-manager` en `escape-rooms`, que solo permite `create, get, list, watch, delete, patch` sobre `pods`. El vestíbulo no puede tocar nada más: ni Services, ni Secrets, ni otros namespaces. Es el **principio de mínimo privilegio**.

```bash
kubectl auth can-i create pods -n escape-rooms --as=system:serviceaccount:escape-system:escape-game   # yes
kubectl auth can-i delete pods -n kube-system  --as=system:serviceaccount:escape-system:escape-game   # no
```

## 15. Todo en un mapa

```mermaid
flowchart TB
  subgraph NET["NAT de VMware · 192.168.126.0/24"]
    WIN[Navegador en Windows]
    subgraph CL["Clúster de Kubernetes"]
      MLB[[MetalLB<br>192.168.126.100]]
      subgraph SYS["namespace escape-system"]
        SVC[Service escape<br>LoadBalancer 80→8080]
        DEP[Deployment escape-lobby<br>replicas 1]
        LOB[Pod del vestíbulo<br>ServiceAccount escape-game]
        HP[(hostPath<br>/var/lib/escape)]
        CMAP[(ConfigMap<br>escape-custom-themes)]
      end
      subgraph RMS["namespace escape-rooms"]
        R1[Pod room-tower-…]
        R2[Pod room-rose-…]
      end
      RB{{Role + RoleBinding<br>solo pods}}
      API[kube-apiserver]
    end
  end
  WIN --> MLB --> SVC --> LOB
  DEP --> LOB
  LOB --- HP
  LOB --- CMAP
  LOB -- kubectl apply/delete --> API
  RB -. permite .-> LOB
  API --> R1
  API --> R2
  LOB -- /api/run/* → /room/* --> R1
  LOB -- /api/run/* → /room/* --> R2
```

| Concepto | Archivo | Busca |
|---|---|---|
| Imagen, capas | [`Dockerfile`](../../../Dockerfile) | `FROM`, `RUN fetch_assets.py`, `CMD` |
| Namespaces, RBAC, Deployment, Service | [`k8s/escape.yaml`](../../../k8s/escape.yaml) | líneas `kind:` |
| Especificación del Pod de sala (afinidad, sonda, limits, plazo) | [`server/sessions.py`](../../../server/sessions.py) | `_pod_manifest` |
| Crear / esperar / eliminar Pods de sala | [`server/sessions.py`](../../../server/sessions.py) | `_start_pod`, `end_session` |
| Construir → importar → etiquetar → desplegar | [`scripts/build-and-deploy.sh`](../../../scripts/build-and-deploy.sh) | `[1/6]` … `[6/6]` |
| Construcción del clúster | [`cluster/`](../../../cluster/) | `01-node-prep` … `06-test` |

## 16. Glosario

| Palabra | Significado breve |
|---|---|
| **Clúster** | máquinas que Kubernetes gestiona como una sola |
| **Nodo** | una máquina del clúster (aquí: una VM) |
| **Plano de control** | los nodos que ejecutan el servidor de API, etcd, el scheduler y los controladores |
| **Worker** | un nodo que ejecuta los Pods de la aplicación |
| **Pod** | la unidad más pequeña que ejecuta Kubernetes: uno o más contenedores con una IP |
| **Deployment / ReplicaSet** | mantiene N copias de un Pod en marcha y las actualiza |
| **Service** | dirección estable delante de un grupo de Pods |
| **Namespace** | una carpeta para objetos |
| **Etiqueta / selector** | marca en un objeto / búsqueda por marca |
| **Taint / toleration** | marca de "mantente alejado" en un nodo / permiso para ignorarla |
| **Afinidad** | reglas sobre dónde prefiere o debe ejecutarse un Pod |
| **Sonda** | comprobación de salud que ejecuta el kubelet |
| **CNI** | plugin que da direcciones de red a los Pods (Calico) |
| **MetalLB** | da una IP real a los Services LoadBalancer en clústeres bare-metal o de VMs |
| **ARP** | la pregunta "¿quién tiene esta IP?" en una red local |
| **RBAC** | reglas sobre quién puede hacer qué |
| **kubeadm / kubectl / kubelet** | construye el clúster / mando a distancia / agente del nodo |
| **containerd / ctr** | runtime de contenedores de cada nodo / su herramienta de línea de comandos |
| **OOMKilled** | contenedor detenido por usar más memoria que su limit |
| **Estado deseado** | lo que declaraste en YAML; Kubernetes hace que la realidad coincida |

## 17. Para saber más

- Documentación de Kubernetes — Conceptos: https://kubernetes.io/es/docs/concepts/
- kubeadm: https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/
- Calico: https://docs.tigera.io/calico/latest/about/
- MetalLB — conceptos y modo L2: https://metallb.universe.tf/concepts/
- containerd: https://containerd.io/docs/
- Podman: https://docs.podman.io/

---

Siguiente: [05 · Arquitectura →](../../05-Architecture/README/README.es.md)
