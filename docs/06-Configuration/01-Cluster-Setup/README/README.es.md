# 06-1 · Montaje del clúster

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | **Español** | [Français](README.fr.md)

[← 06 · Configuración](../../README/README.es.md) · Siguiente: [06-2 · Desplegar el juego →](../../02-Deploy-Game/README/README.es.md)

Monta un clúster de Kubernetes de tres nodos en VMware Workstation, paso a paso. Los scripts están en [`cluster/`](../../../../cluster/).
¿Las palabras de esta página son nuevas para ti? Ten abierto [04 · Conceptos](../../../04-Concepts/README/README.es.md).

```mermaid
flowchart LR
  P0[Comprobar subred] --> P1[1 · Preparar nodos<br>todos los nodos] --> P2[2 · containerd<br>todos los nodos] --> P3[3 · kubeadm<br>init + join] --> P4[4 · Calico<br>kube-cp] --> P5[5 · MetalLB<br>kube-cp] --> P6[6 · App de prueba<br>kube-cp]
```

## Contenido

- [Comprueba primero tu subred](#comprueba-primero-tu-subred)
- [Las tres máquinas virtuales](#las-tres-máquinas-virtuales)
- [Copia los archivos a las VMs](#copia-los-archivos-a-las-vms)
- [Parte 1 · Prepara cada nodo](#parte-1--prepara-cada-nodo)
- [Parte 2 · containerd](#parte-2--containerd)
- [Parte 3 · Kubernetes y kubeadm](#parte-3--kubernetes-y-kubeadm)
- [Parte 4 · Calico](#parte-4--calico)
- [Parte 5 · MetalLB](#parte-5--metallb)
- [Parte 6 · Prueba el clúster](#parte-6--prueba-el-clúster)
- [Empezar de nuevo](#empezar-de-nuevo)

> [!NOTE]
> Las capturas son de la primera ejecución del autor. Algunas muestran nombres antiguos (`orbit-…`, la carpeta `KUBE-ESCAPE-v0.1.0`) y `♦` donde la consola de la VM no podía dibujar texto en coreano. Ahora los scripts imprimen en inglés y los nombres son `escape-…`.

## Comprueba primero tu subred

La red NAT de VMware (**VMnet8**) usa una subred distinta en cada PC. La del autor es `192.168.126.0/24`; **la tuya probablemente sea distinta**.

1. VMware Workstation → **Edit → Virtual Network Editor**.
2. Busca **VMnet8 (NAT)** y lee la **Subnet Address**.

<img src="../images/vmnet8-subnet.png" width="560" alt="Subred de VMnet8 en el Virtual Network Editor">

3. Haz clic en **NAT Settings…** y lee la **Gateway IP** (normalmente `x.x.x.2`).

Si tu subred es, por ejemplo, `192.168.80.0`, sustituye `192.168.126.` por `192.168.80.` en:

```bash
cd once-upon-an-escape
grep -rl '192\.168\.126\.' cluster k8s          # listar los archivos que hay que cambiar
sed -i 's/192\.168\.126\./192.168.80./g' $(grep -rl '192\.168\.126\.' cluster k8s)
```

Elige direcciones **fuera** del rango DHCP de VMware (por defecto `.128–.254`) para que nunca choquen: `.10–.12` para los nodos y `.100–.120` para MetalLB funcionan en cualquier VMnet8 por defecto.

## Las tres máquinas virtuales

| VM | Función | IP (autor) | vCPU | RAM | Disco |
|---|---|---|---|---|---|
| `kube-cp` | plano de control + vestíbulo + construcción de la imagen | `192.168.126.10` | 2+ | 4 GB+ | 30 GB |
| `kube-w1` | worker (Pods de sala) | `192.168.126.11` | 2 | 2–4 GB | 20 GB |
| `kube-w2` | worker (Pods de sala) | `192.168.126.12` | 2 | 2–4 GB | 20 GB |

- **SO:** Debian 13 (trixie), amd64. *Standard system utilities* + *SSH server*; no hace falta escritorio.
- **Adaptador de red:** NAT (VMnet8).
- **Nombre de host:** exactamente `kube-cp`, `kube-w1`, `kube-w2`.
- kubeadm necesita **al menos 2 CPUs y 2 GB de RAM** en cada nodo; el plano de control además construye la imagen, así que dale más.

**Entra por SSH desde Windows**, no por la consola de VMware: copiar y pegar funciona y el texto se ve bien:

```powershell
ssh root@192.168.126.10
```

<img src="../images/ssh-kube-cp.png" width="720" alt="SSH a kube-cp desde PowerShell">

> [!WARNING]
> Entrar como `root` con contraseña es cómodo para un laboratorio, pero no lo hagas en una máquina accesible desde internet.
> Debian solo lo permite si pones `PermitRootLogin yes` en `/etc/ssh/sshd_config`. La alternativa es un usuario normal con `sudo -i`.

## Copia los archivos a las VMs

En Windows (PowerShell), en la carpeta donde descargaste el lanzamiento:

```powershell
scp .\ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip root@192.168.126.10:/root/
```

En `kube-cp`:

```bash
apt-get install -y unzip
cd /root && unzip ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip && cd once-upon-an-escape
sed -i 's/\r$//' cluster/*/*.sh scripts/*.sh      # solo hace falta si los archivos pasaron por un editor de Windows
scp -r cluster root@192.168.126.11:/root/       # copiar los scripts del clúster a los dos workers
scp -r cluster root@192.168.126.12:/root/
```

> [!IMPORTANT]
> Descomprime **primero** y copia después. No hagas `rm -rf` de la carpeta que acabas de enviar, y no descomprimas un zip que está dentro de otra carpeta con el mismo nombre: mira [08 · Solución de problemas](../../../08-Troubleshooting/README/README.es.md).

## Parte 1 · Prepara cada nodo

**Dónde:** los tres nodos · **Script:** [`cluster/01-node-prep/prep-node.sh`](../../../../cluster/01-node-prep/prep-node.sh)

```bash
cd ~/once-upon-an-escape/cluster/01-node-prep     # en los workers: cd ~/cluster/01-node-prep
bash prep-node.sh
```

Qué hace y por qué:

| Paso | Por qué |
|---|---|
| Comenta `deb cdrom:` en las fuentes de apt y añade `deb.debian.org` si no hay réplica | Una VM instalada desde la ISO sigue apuntando apt al DVD, así que `apt update` falla |
| Instala `curl ca-certificates conntrack socat ipset ethtool iptables` | herramientas que necesitan kubeadm y kube-proxy |
| `swapoff -a` y comenta el swap en `/etc/fstab` | por defecto, el kubelet se niega a funcionar con swap activado |
| Carga `overlay`, `br_netfilter` (`/etc/modules-load.d/k8s.conf`) | sistemas de archivos de contenedores y tráfico de Pods en puente |
| `net.bridge.bridge-nf-call-iptables=1`, `net.ipv4.ip_forward=1` (`/etc/sysctl.d/99-k8s.conf`) | el tráfico de Pods debe pasar por iptables y enrutarse entre nodos |
| Añade los tres nodos a `/etc/hosts` | los nodos se encuentran por nombre (`kube-cp:6443`) |

**IP estática**: el script imprime los comandos. En cada nodo usa su propio archivo:

```bash
cp interfaces.kube-cp /etc/network/interfaces      # kube-w1: interfaces.kube-w1, kube-w2: interfaces.kube-w2
echo 'nameserver 192.168.126.2' > /etc/resolv.conf
systemctl restart networking
```

Comprueba antes el nombre de la interfaz con `ip -br a` (los archivos suponen `ens33`).

**Comprobación:**

```bash
free -h | grep -i swap            # Swap: 0B
sysctl net.ipv4.ip_forward        # = 1
ping -c 2 kube-w1 && ping -c 2 kube-w2
```

## Parte 2 · containerd

**Dónde:** los tres nodos · **Script:** [`cluster/02-containerd/setup-containerd.sh`](../../../../cluster/02-containerd/setup-containerd.sh)

```bash
cd ../02-containerd && bash setup-containerd.sh
```

| Ajuste | Por qué |
|---|---|
| `SystemdCgroup = true` | el kubelet usa el driver de cgroups de **systemd**; containerd debe usar el mismo, o los Pods se reinician en bucle |
| CNI `bin_dir = "/opt/cni/bin"` | el containerd de Debian busca en `/usr/lib/cni`, pero Calico instala sus plugins en `/opt/cni/bin`. Sin esto, todos los Pods se quedan en `ContainerCreating` |

**Comprobación:**

```bash
systemctl is-active containerd                    # active
grep -E 'SystemdCgroup|bin_dir' /etc/containerd/config.toml
```

## Parte 3 · Kubernetes y kubeadm

**Script:** [`cluster/03-kubernetes/install-kubernetes.sh`](../../../../cluster/03-kubernetes/install-kubernetes.sh) · **Configuración:** [`kubeadm-config.yaml`](../../../../cluster/03-kubernetes/kubeadm-config.yaml)

### 3-1 · Los tres nodos

```bash
cd ../03-kubernetes && bash install-kubernetes.sh          # Kubernetes 1.34 (K8S_MINOR=1.33 para otra versión)
```

<img src="../images/install-kubernetes.png" width="760" alt="Salida de install-kubernetes.sh">

Añade el repositorio oficial `pkgs.k8s.io`, instala kubeadm/kubelet/kubectl y los **retiene** (hold, para que `apt upgrade` no cambie por accidente la versión del clúster), configura la imagen pause de containerd con la que espera kubeadm, descarga de antemano las imágenes del plano de control y escribe `/root/kubeadm-config.yaml`.

### 3-2 · Solo kube-cp

```bash
kubeadm init --config /root/kubeadm-config.yaml
mkdir -p ~/.kube && cp /etc/kubernetes/admin.conf ~/.kube/config
```

La configuración fija: dirección de la API `192.168.126.10:6443`, `controlPlaneEndpoint: kube-cp:6443`, **CIDR de Pods `10.244.0.0/16`**, CIDR de Services `10.96.0.0/12`, `cgroupDriver: systemd`.

Al final, `kubeadm init` imprime un comando `kubeadm join …`. **Cópialo.** ¿Lo has perdido? `kubeadm token create --print-join-command`.

### 3-3 · kube-w1 y kube-w2

```bash
kubeadm join kube-cp:6443 --token <token> --discovery-token-ca-cert-hash sha256:<hash>
```

### Comprobación (kube-cp)

```bash
kubectl get nodes
```

<img src="../images/nodes-notready.png" width="620" alt="Tres nodos NotReady antes del CNI">

Que los tres nodos estén **`NotReady` es lo correcto aquí**: todavía no hay red de Pods.

> [!TIP]
> Ejecuta `kubectl` solo en `kube-cp`. En un worker intenta conectar con `localhost:8080` y falla, porque solo `kube-cp` tiene `~/.kube/config`.

## Parte 4 · Calico

**Dónde:** kube-cp · **Script:** [`cluster/04-calico/prepare-calico.sh`](../../../../cluster/04-calico/prepare-calico.sh)

```bash
cd ../04-calico && bash prepare-calico.sh
kubectl apply -f /root/calico-escape.yaml
kubectl get pods -n kube-system -w        # espera a que haya 3 × calico-node en Running y pulsa Ctrl+C
kubectl get nodes
```

<img src="../images/nodes-ready.png" width="620" alt="Tres nodos Ready después de Calico">

¿Por qué una copia modificada? El rango de Pods por defecto de Calico, `192.168.0.0/16`, **contiene** la subred de las VMs `192.168.126.0/24`. El script lo cambia a `10.244.0.0/16`, el mismo `podSubnet` que kubeadm ([04 · Conceptos › Redes](../../../04-Concepts/README/README.es.md#12-redes-ips-de-pod-cni-services-loadbalancer)).

| Si ves | Haz |
|---|---|
| `ImagePullBackOff` + `toomanyrequests` | El límite anónimo de Docker Hub. Espera unos minutos y luego `kubectl -n kube-system delete pod -l k8s-app=calico-node` |
| Pods atascados en `ContainerCreating`, `failed to find plugin "calico"` | Falta el `bin_dir` de la Parte 2 en ese nodo: [08 · Solución de problemas](../../../08-Troubleshooting/README/README.es.md) |

## Parte 5 · MetalLB

**Dónde:** kube-cp · **Archivo:** [`cluster/05-metallb/metallb-pool.yaml`](../../../../cluster/05-metallb/metallb-pool.yaml)

```bash
cd ../05-metallb
kubectl apply -f https://raw.githubusercontent.com/metallb/metallb/v0.14.8/config/manifests/metallb-native.yaml
kubectl wait -n metallb-system --for=condition=Ready pod --all --timeout=180s
kubectl apply -f metallb-pool.yaml
kubectl get pods -n metallb-system -o wide
kubectl get ipaddresspool -n metallb-system
```

<img src="../images/metallb-ready.png" width="760" alt="Controller y speakers de MetalLB en Running, pool de direcciones">

Debes ver **1 controller** y **3 speakers** (uno por nodo) en `Running`, y un pool `192.168.126.100-192.168.126.120`.
Si `apply -f metallb-pool.yaml` falla con un error de **webhook**, MetalLB todavía no está listo: espera 30 segundos y vuelve a ejecutarlo.

## Parte 6 · Prueba el clúster

**Dónde:** kube-cp · **Archivo:** [`cluster/06-test/escape-beacon.yaml`](../../../../cluster/06-test/escape-beacon.yaml)

```bash
cd ../06-test
kubectl apply -f escape-beacon.yaml
kubectl get pods -o wide                 # 2 × Running, idealmente en kube-w1 y kube-w2
kubectl get svc escape-beacon            # EXTERNAL-IP 192.168.126.100
curl http://192.168.126.100
```

<img src="../images/beacon-test.png" width="760" alt="nginx respondiendo en la IP del LoadBalancer">

`Welcome to nginx!` en `curl` (y la misma página en tu **navegador de Windows** en `http://192.168.126.100`) demuestra tres cosas a la vez: los Pods se ejecutan en los workers, la red de Pods funciona y MetalLB entrega una IP accesible. 🎉

Limpia, porque el juego usará la misma IP:

```bash
kubectl delete -f escape-beacon.yaml
```

## Empezar de nuevo

En cada nodo:

```bash
kubeadm reset -f
rm -rf /etc/cni/net.d ~/.kube
systemctl restart containerd kubelet
```

Luego repite desde la [Parte 3-2](#3-2--solo-kube-cp).

---

Siguiente: [06-2 · Desplegar el juego →](../../02-Deploy-Game/README/README.es.md)
