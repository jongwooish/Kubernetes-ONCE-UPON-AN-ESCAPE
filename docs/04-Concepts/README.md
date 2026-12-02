# 04 · Concepts

**English** | [한국어](README/README.ko.md) | [日本語](README/README.ja.md) | [简体中文](README/README.zh-CN.md) | [Español](README/README.es.md) | [Français](README/README.fr.md)

[← Documentation](../README.md) · Next: [05 · Architecture →](../05-Architecture/README.md)

The theory you need for the Kubernetes / Docker track, explained with as little jargon as possible.
Every idea ends with **"In this game"** — where you can see it working in this repository.

> [!TIP]
> You do not need to read this page from top to bottom before you start. Keep it open next to [06 · Configuration](../06-Configuration/README.md) and come back when a word is new.

## Contents

1. [The big picture: an escape-room café](#1-the-big-picture-an-escape-room-café)
2. [Program, process, server, port](#2-program-process-server-port)
3. [Virtual machines and containers](#3-virtual-machines-and-containers)
4. [Images, containers and registries](#4-images-containers-and-registries)
5. [Docker, Podman, containerd — who does what](#5-docker-podman-containerd--who-does-what)
6. [Why Kubernetes?](#6-why-kubernetes)
7. [The parts of a Kubernetes cluster](#7-the-parts-of-a-kubernetes-cluster)
8. [Describing what you want: YAML and `kubectl apply`](#8-describing-what-you-want-yaml-and-kubectl-apply)
9. [Kubernetes objects used by this game](#9-kubernetes-objects-used-by-this-game)
10. [Choosing a node: labels, selectors, affinity, taints](#10-choosing-a-node-labels-selectors-affinity-taints)
11. [Health and resources: probes, requests, limits](#11-health-and-resources-probes-requests-limits)
12. [Networking: Pod IPs, CNI, Services, LoadBalancer](#12-networking-pod-ips-cni-services-loadbalancer)
13. [Storage: where saves live](#13-storage-where-saves-live)
14. [Permissions: ServiceAccount and RBAC](#14-permissions-serviceaccount-and-rbac)
15. [Everything on one map](#15-everything-on-one-map)
16. [Glossary](#16-glossary)
17. [Learn more](#17-learn-more)

---

## 1. The big picture: an escape-room café

Imagine a real escape-room café.

| In the café | In this project |
|---|---|
| The **front desk** greets guests, sells extras and takes bookings | The **lobby** — one web server for the whole game |
| Each booking gets its **own private room** | Each booking gets its **own room Pod** |
| When the guests leave, the room is cleaned and closed | When the game ends, the room Pod is **deleted** |
| The **manager** decides which floor has a free room | **Kubernetes** decides which computer (node) runs the room |
| The café building | The **cluster**: three virtual machines working together |
| The street address on the sign | The **LoadBalancer IP** `192.168.126.100` |

That is the whole idea. Everything below explains the pieces that make it work.

## 2. Program, process, server, port

- A **program** is a file on disk, for example `server/main.py`.
- A **process** is a program that is running. It has memory, and the operating system gives it an ID.
- A **server** is a process that waits for requests and answers them. Our game server waits for browsers.
- A **port** is a numbered door on a computer. One computer has many ports; one process listens on one of them.
  Our server listens on **8080**. Web browsers use **80** by default, which is why the Kubernetes Service maps `80 → 8080`.

> **In this game:** `python3 -m server.main` starts the server. `ESCAPE_LISTEN_PORT=8080` chooses the port.

## 3. Virtual machines and containers

Both let you run software in an isolated box, but at different levels.

```mermaid
flowchart TB
  subgraph VM["Virtual machines"]
    direction TB
    H1[Hardware] --> HV[Hypervisor<br>VMware Workstation]
    HV --> G1[Guest OS<br>Debian kernel] --> A1[App]
    HV --> G2[Guest OS<br>Debian kernel] --> A2[App]
  end
  subgraph CT["Containers"]
    direction TB
    H2[Hardware] --> OS[One OS kernel<br>Linux]
    OS --> R[Container runtime]
    R --> C1[Container<br>App + libraries]
    R --> C2[Container<br>App + libraries]
  end
```

| | Virtual machine | Container |
|---|---|---|
| What is inside | a whole operating system with its own kernel | just the app and the files it needs |
| Starts in | tens of seconds to minutes | about a second |
| Size | gigabytes | megabytes to a few hundred MB |
| Isolation | very strong (separate kernel) | strong enough for most apps (shared kernel, separated by *namespaces* and *cgroups*) |
| Good for | running different operating systems, labs | packaging and running many copies of an app |

Two Linux features make containers possible:

- **Namespaces** give a process its own view of the system — its own process list, its own network, its own files. Inside the box, the app thinks it is alone.
- **cgroups** (control groups) limit how much CPU and memory the box may use.

> **In this game:** we use **both**. Three **VMs** (`kube-cp`, `kube-w1`, `kube-w2`) are the "computers" of the cluster. On them, the lobby and every room run as **containers**. A room starts in about a second, which is why each booking can get a fresh one.

## 4. Images, containers and registries

- An **image** is a read-only package: an operating system base, Python, our code, the 3D assets and the command to start. Think of it as a **frozen recipe + ingredients**.
- A **container** is a running copy of an image. You can start many containers from one image, like baking many cakes from one recipe.
- A **registry** is a shop for images (Docker Hub, GitHub Container Registry …). `docker.io/library/python:3.13-slim` comes from Docker Hub.
- A **Dockerfile** (also called *Containerfile*) is the recipe that builds an image, one layer per step.

Our [`Dockerfile`](../../Dockerfile), step by step:

```dockerfile
FROM docker.io/library/python:3.13-slim        # 1. start from a small Debian + Python image
RUN python3 -c "...urlretrieve(.../kubectl)"   # 2. add kubectl, so the lobby can create room Pods
WORKDIR /app
COPY server/ data/ ...                         # 3. copy the game server and the theme data
RUN python3 scripts/fetch_assets.py            # 4. download the CC0 3D assets INTO the image
COPY web/ /app/web/                            # 5. copy the browser client
ENV ESCAPE_LISTEN_PORT=8080 ESCAPE_SAVE_DIR=/save
EXPOSE 8080
CMD ["python3", "-m", "server.main"]           # 6. what to run when a container starts
```

**Layers and cache.** Each step makes a layer. If a step and everything before it did not change, the builder reuses the old layer. That is why the slow asset download (step 4) comes *before* `COPY web/` — changing the JavaScript does not download the assets again.

> **In this game:** one image, `localhost/escape:0.1.0`, plays **two roles**. The environment variable `ESCAPE_MODE` decides: `lobby` (web + shop + booking) or `room` (one theme, one game).

## 5. Docker, Podman, containerd — who does what

Many tools have "container" in their job description. They work at different levels:

```mermaid
flowchart LR
  U[You] --> P[Podman / Docker<br>build, run, save images]
  K[kubelet<br>Kubernetes node agent] -->|CRI| CD[containerd<br>keeps and runs containers]
  CD --> RC[runc<br>starts the Linux process]
  P -. podman save → ctr import .-> CD
```

| Tool | Level | Used here for |
|---|---|---|
| **Docker** | developer tool: build, run, compose | the standalone edition (`docker compose up`) |
| **Podman** | Docker-compatible, no background daemon, often preinstalled on Linux | building the image on `kube-cp` (`podman build`) |
| **containerd** | the runtime Kubernetes talks to on every node | running the lobby and room Pods |
| **ctr** | containerd's own command-line tool | importing our image into containerd |
| **CRI** | Container Runtime Interface — the "plug" between kubelet and a runtime | (automatic) |
| **runc** | the smallest piece: actually starts the isolated Linux process | (automatic) |

**Why `podman save` and `ctr import`?** Usually you push an image to a registry and every node pulls it. We have no registry in this lab, so `scripts/build-and-deploy.sh` does it by hand:

```bash
podman build -t localhost/escape:0.1.0 .                     # build
podman save -o /tmp/escape-0.1.0.tar localhost/escape:0.1.0  # image → one .tar file
ctr -n k8s.io images import /tmp/escape-0.1.0.tar            # .tar → containerd (namespace k8s.io = the one Kubernetes uses)
scp /tmp/escape-0.1.0.tar root@kube-w1:/tmp/ && ssh root@kube-w1 ctr -n k8s.io images import ...   # same on each worker
```

Because the image is already on the node, the Pods use `imagePullPolicy: Never` — "do not try to download it".

> **In this game:** a node that has the image gets the label `escape.io/image=ready`. Room Pods are only placed on nodes with that label ([section 10](#10-choosing-a-node-labels-selectors-affinity-taints)).

## 6. Why Kubernetes?

Docker alone runs containers on **one** computer. Once you have several computers and many containers, someone has to answer questions like:

- Which computer has room for the next container?
- A container crashed — who restarts it?
- Containers come and go with new IP addresses — how do users find them?
- Who is allowed to create or delete containers?

**Kubernetes** (often written **K8s** — K, 8 letters, s) answers these. You tell it **what you want** ("one lobby, reachable at this IP"), and it keeps working until reality matches. This is called **desired state** or **declarative** management.

```mermaid
flowchart LR
  D[Desired state<br>YAML you wrote] --> C{Controller<br>compares}
  A[Actual state<br>what is running] --> C
  C -->|different?| F[Fix it:<br>start, stop, move]
  F --> A
```

This loop never stops. Delete the lobby Pod by hand, and the Deployment controller creates a new one a few seconds later.

## 7. The parts of a Kubernetes cluster

A **cluster** is a group of machines (**nodes**). One or more are the **control plane** (the brain); the rest are **workers** (the hands).

```mermaid
flowchart TB
  subgraph CP["kube-cp — control plane (192.168.126.10)"]
    API[kube-apiserver<br>front door for every request]
    ETCD[(etcd<br>the database of desired state)]
    SCH[kube-scheduler<br>picks a node for new Pods]
    CM[controller-manager<br>the fix-it loops]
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

| Part | Runs on | Job |
|---|---|---|
| **kube-apiserver** | control plane | The only door into the cluster. `kubectl`, kubelets and controllers all talk to it |
| **etcd** | control plane | Small, reliable key-value database that stores every object |
| **kube-scheduler** | control plane | Looks at new Pods without a node and picks the best node |
| **kube-controller-manager** | control plane | Runs the controllers (Deployment, ReplicaSet, Node …) that keep desired = actual |
| **kubelet** | every node | The node's agent. Receives Pods for its node and asks containerd to run them |
| **kube-proxy** | every node | Programs network rules so Service IPs reach the right Pods |
| **container runtime** | every node | containerd in our case |
| **CNI plugin** | every node | Gives Pods IP addresses and connects them (Calico) |

Tools you will type:

- **kubeadm** builds the cluster: `kubeadm init` on the control plane, `kubeadm join` on workers.
- **kubectl** is the remote control: `kubectl get pods`, `kubectl apply -f`, `kubectl logs`.
- **kubeconfig** (`~/.kube/config`) is the file that tells kubectl where the API server is and who you are. It only exists on `kube-cp` here, which is why `kubectl` on a worker fails ([08 · Troubleshooting](../08-Troubleshooting/README.md)).

> **In this game:** the cluster is built by the scripts in [`cluster/`](../../cluster/) — Debian 13, Kubernetes 1.34, containerd, Calico, MetalLB.

## 8. Describing what you want: YAML and `kubectl apply`

Kubernetes objects are written as **YAML** — indented `key: value` text. Every object has the same four parts:

```yaml
apiVersion: apps/v1          # which API version defines this kind
kind: Deployment             # what kind of object
metadata:                    # name, namespace, labels
  name: escape-lobby
  namespace: escape-system
spec:                        # what you want (desired state)
  replicas: 1
  ...
```

`kubectl apply -f k8s/escape.yaml` sends the whole file to the API server. Running it again is safe: Kubernetes only changes what differs. Several objects can live in one file, separated by `---`.

> **In this game:** everything permanent is in one file, [`k8s/escape.yaml`](../../k8s/escape.yaml). Room Pods are **not** in that file — the lobby creates them on the fly from Python (`server/sessions.py`, `_pod_manifest`).

## 9. Kubernetes objects used by this game

### Namespace — folders for objects

A **Namespace** groups objects and lets you set permissions per group. Names only have to be unique inside one namespace.

> **In this game:** `escape-system` holds the lobby; `escape-rooms` holds the room Pods. Cleaning up all rooms is one command: `kubectl -n escape-rooms delete pod -l app=escape-room`.

### Pod — the smallest thing Kubernetes runs

A **Pod** is one or more containers that share an IP address and run on the same node. Usually: one Pod = one container.

- Pods are **disposable**. When a Pod dies, it is not repaired; a new one is made.
- Each Pod gets its own IP address from the CNI (e.g. `10.244.1.23`).

> **In this game:** every booking creates a Pod named like `room-tower-3fa9c1`. It has `restartPolicy: Never` (a finished game should not restart) and `activeDeadlineSeconds` = time limit + 30 minutes, so a forgotten room deletes itself.

### Deployment — "keep N copies of this Pod running"

A **Deployment** manages a **ReplicaSet**, which keeps the requested number of Pod copies (**replicas**) alive and replaces them during updates.

> **In this game:** `escape-lobby` has `replicas: 1` and `strategy: Recreate`. One copy, because active games are kept in the lobby's memory; *Recreate* stops the old lobby before starting the new one, so two lobbies never fight over the same save files.

### Service — a stable name and address

Pod IPs change every time a Pod is recreated. A **Service** gives a group of Pods (chosen by **labels**) one stable address and spreads traffic to them.

| Type | Reachable from | Typical use |
|---|---|---|
| `ClusterIP` (default) | inside the cluster only | Pod-to-Pod |
| `NodePort` | `<any node IP>:30000–32767` | quick tests |
| `LoadBalancer` | a real external IP | users outside the cluster |

> **In this game:** Service `escape` is `type: LoadBalancer`, selects Pods with `app: escape-lobby`, and maps port **80 → 8080**. MetalLB gives it `192.168.126.100`. Room Pods have **no** Service: only the lobby talks to them, directly by Pod IP.

### ConfigMap — settings and files as an object

A **ConfigMap** stores text (settings, small files) and can be mounted into a Pod as files.

> **In this game:** the optional ConfigMap `escape-custom-themes` is mounted at `/extra-themes`. Put your own theme JSON in it and it appears in the lobby ([06 · Configuration → Custom themes](../06-Configuration/05-Custom-Themes/README.md)).

### ServiceAccount, Role, RoleBinding — see [section 14](#14-permissions-serviceaccount-and-rbac).

## 10. Choosing a node: labels, selectors, affinity, taints

**Labels** are `key=value` tags on any object. **Selectors** find objects by label.

```bash
kubectl label node kube-w1 escape.io/image=ready
kubectl get nodes -L escape.io/image          # show that label as a column
kubectl get pods -l app=escape-room           # select by label
```

Ways to influence where a Pod runs, from simple to flexible:

| Tool | Meaning | In this game |
|---|---|---|
| `nodeSelector` | "only nodes with exactly this label" | the lobby: `kubernetes.io/hostname: kube-cp` (saves live on that node) |
| **node affinity** (required) | same, but with operators like `In`, `NotIn`, `Exists` | room Pods: only nodes where `escape.io/image` is `ready` |
| **pod anti-affinity** (preferred) | "try not to put me next to Pods like these" | room Pods prefer nodes with fewer rooms (`weight: 50`), so rooms spread out |
| **taint** (on a node) | "keep Pods away unless they tolerate this" | the control plane has `node-role.kubernetes.io/control-plane:NoSchedule` |
| **toleration** (on a Pod) | "I accept that taint" | the lobby and room Pods tolerate it, so they *may* run on `kube-cp` |

*Required* rules must be met, or the Pod stays `Pending`. *Preferred* rules are wishes with a weight.

## 11. Health and resources: probes, requests, limits

**Probes** let the kubelet check a container:

| Probe | Question | If it fails |
|---|---|---|
| `readinessProbe` | "Are you ready for traffic?" | removed from the Service until ready |
| `livenessProbe` | "Are you still alive?" | container restarted |
| `startupProbe` | "Have you finished starting?" | (not used here) |

> **In this game:** the lobby answers `GET /api/health`; room Pods answer `GET /room/health` every second. The lobby waits with `kubectl wait --for=condition=Ready` before sending the player in — so the room is ready the moment the screen fades in.

**Requests and limits** describe CPU and memory:

- **request** = what the Pod is guaranteed. The scheduler only places a Pod where the requests fit.
- **limit** = the maximum. Using more memory than the limit kills the container (**OOMKilled**).
- CPU is counted in **millicores**: `1000m` = one CPU core, `20m` = 2 % of a core.

| Pod | CPU request | Memory request | Memory limit |
|---|---|---|---|
| lobby | 100m | 96 Mi | 384 Mi |
| each room | 20m | 32 Mi | 128 Mi |

A room is tiny because it only checks rules; all 3D drawing happens in the player's browser.

## 12. Networking: Pod IPs, CNI, Services, LoadBalancer

Three different address ranges exist in this lab. Keeping them apart is the most important networking idea here:

| Range | Who uses it | Example |
|---|---|---|
| `192.168.126.0/24` | the VMs on VMware's NAT network (**VMnet8**) | `kube-cp` = `.10`, game = `.100` |
| `10.244.0.0/16` | **Pod IPs**, given by Calico | `10.244.1.23` |
| `10.96.0.0/12` | **Service ClusterIPs**, virtual | `10.96.0.10` (DNS) |

**CNI and Calico.** Kubernetes does not connect Pods itself. A **CNI plugin** (Container Network Interface) gives each Pod an IP and routes traffic between nodes. We use **Calico**. Until a CNI is installed, every node is `NotReady`.

> [!IMPORTANT]
> Calico's default Pod range is `192.168.0.0/16`, which **contains** our VM network `192.168.126.0/24`. Two networks claiming the same addresses break routing. That is why `cluster/04-calico/prepare-calico.sh` rewrites it to `10.244.0.0/16`, the same `podSubnet` given to `kubeadm init`.

**kube-proxy** turns a Service's virtual IP into real Pod IPs using iptables rules on every node.

**LoadBalancer and MetalLB.** On a cloud (AWS, GCP …) `type: LoadBalancer` asks the cloud for a public IP. On our own VMs there is no cloud, so the Service would stay `<pending>` forever. **MetalLB** fills that gap:

1. You give MetalLB a **pool** of free addresses on the VM network: `192.168.126.100–120`.
2. When a LoadBalancer Service appears, MetalLB picks an address from the pool.
3. In **L2 mode**, one node answers **ARP** requests for that address ("`192.168.126.100` is me!"), so traffic from your Windows browser reaches the cluster.

```mermaid
sequenceDiagram
  participant B as Browser on Windows
  participant N as A node (MetalLB speaker)
  participant S as Service escape
  participant L as Lobby Pod 10.244.x.x:8080
  participant R as Room Pod 10.244.y.y:8080
  B->>N: ARP: who has 192.168.126.100?
  N-->>B: me (MAC of this node)
  B->>N: GET http://192.168.126.100/
  N->>S: kube-proxy rules
  S->>L: port 80 → 8080
  B->>L: POST /api/run/unlock (try a lock)
  L->>R: POST http://10.244.y.y:8080/room/unlock
  R-->>L: result
  L-->>B: result
```

**Service links.** By default Kubernetes puts every Service of the namespace into each container as environment variables like `ESCAPE_PORT=tcp://10.96.x.x:80`. Our app also reads `ESCAPE_*` variables, so a Service named `escape` broke it. All our Pods set `enableServiceLinks: false` ([08 · Troubleshooting](../08-Troubleshooting/README.md)).

## 13. Storage: where saves live

Files written inside a container disappear with the container. To keep data you mount a **volume**.

| Volume type | Meaning | In this game |
|---|---|---|
| `hostPath` | a folder on the node itself | `/var/lib/escape` on `kube-cp` → `/save` in the lobby (player profiles) |
| `configMap` | files from a ConfigMap | custom themes at `/extra-themes` |
| `persistentVolumeClaim` | storage from a storage system | (not used — a single-node folder is enough for a lab) |

Because `hostPath` is tied to one node, the lobby is pinned to `kube-cp` with `nodeSelector`. Room Pods keep **no files**: when a game ends, the lobby writes the result to the player's profile.

## 14. Permissions: ServiceAccount and RBAC

A Pod that talks to the API server needs an identity and permissions.

- A **ServiceAccount** is an identity for Pods. Its token is mounted into the Pod automatically, and `kubectl` inside the Pod uses it.
- **RBAC** (Role-Based Access Control) says what an identity may do:
  - a **Role** lists allowed `verbs` on `resources` inside **one namespace**;
  - a **RoleBinding** gives that Role to a ServiceAccount (or user).

> **In this game:** ServiceAccount `escape-game` (in `escape-system`) is bound to Role `escape-room-manager` in `escape-rooms`, which allows only `create, get, list, watch, delete, patch` on `pods`. The lobby cannot touch anything else — not Services, not Secrets, not other namespaces. This is the **principle of least privilege**.

```bash
kubectl auth can-i create pods -n escape-rooms --as=system:serviceaccount:escape-system:escape-game   # yes
kubectl auth can-i delete pods -n kube-system  --as=system:serviceaccount:escape-system:escape-game   # no
```

## 15. Everything on one map

```mermaid
flowchart TB
  subgraph NET["VMware NAT · 192.168.126.0/24"]
    WIN[Windows browser]
    subgraph CL["Kubernetes cluster"]
      MLB[[MetalLB<br>192.168.126.100]]
      subgraph SYS["namespace escape-system"]
        SVC[Service escape<br>LoadBalancer 80→8080]
        DEP[Deployment escape-lobby<br>replicas 1]
        LOB[Pod lobby<br>ServiceAccount escape-game]
        HP[(hostPath<br>/var/lib/escape)]
        CMAP[(ConfigMap<br>escape-custom-themes)]
      end
      subgraph RMS["namespace escape-rooms"]
        R1[Pod room-tower-…]
        R2[Pod room-rose-…]
      end
      RB{{Role + RoleBinding<br>pods only}}
      API[kube-apiserver]
    end
  end
  WIN --> MLB --> SVC --> LOB
  DEP --> LOB
  LOB --- HP
  LOB --- CMAP
  LOB -- kubectl apply/delete --> API
  RB -. allows .-> LOB
  API --> R1
  API --> R2
  LOB -- /api/run/* → /room/* --> R1
  LOB -- /api/run/* → /room/* --> R2
```

| Concept | File | Look for |
|---|---|---|
| Image, layers | [`Dockerfile`](../../Dockerfile) | `FROM`, `RUN fetch_assets.py`, `CMD` |
| Namespaces, RBAC, Deployment, Service | [`k8s/escape.yaml`](../../k8s/escape.yaml) | `kind:` lines |
| Room Pod spec (affinity, probe, limits, deadline) | [`server/sessions.py`](../../server/sessions.py) | `_pod_manifest` |
| Creating / waiting / deleting room Pods | [`server/sessions.py`](../../server/sessions.py) | `_start_pod`, `end_session` |
| Build → import → label → deploy | [`scripts/build-and-deploy.sh`](../../scripts/build-and-deploy.sh) | `[1/6]` … `[6/6]` |
| Cluster build | [`cluster/`](../../cluster/) | `01-node-prep` … `06-test` |

## 16. Glossary

| Word | Short meaning |
|---|---|
| **Cluster** | machines that Kubernetes manages as one |
| **Node** | one machine in the cluster (here: a VM) |
| **Control plane** | the nodes that run the API server, etcd, scheduler and controllers |
| **Worker** | a node that runs application Pods |
| **Pod** | the smallest unit Kubernetes runs: one or more containers with one IP |
| **Deployment / ReplicaSet** | keeps N copies of a Pod running and updates them |
| **Service** | stable address in front of a group of Pods |
| **Namespace** | a folder for objects |
| **Label / selector** | tag on an object / query by tag |
| **Taint / toleration** | "stay away" mark on a node / permission to ignore it |
| **Affinity** | rules for where a Pod prefers or must run |
| **Probe** | health check run by the kubelet |
| **CNI** | plugin that gives Pods network addresses (Calico) |
| **MetalLB** | gives LoadBalancer Services a real IP on bare-metal or VM clusters |
| **ARP** | "who has this IP?" question on a local network |
| **RBAC** | rules for who may do what |
| **kubeadm / kubectl / kubelet** | builds the cluster / remote control / node agent |
| **containerd / ctr** | container runtime on each node / its command-line tool |
| **OOMKilled** | container stopped because it used more memory than its limit |
| **Desired state** | what you declared in YAML; Kubernetes keeps reality matching it |

## 17. Learn more

- Kubernetes documentation — Concepts: https://kubernetes.io/docs/concepts/
- kubeadm: https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/
- Calico: https://docs.tigera.io/calico/latest/about/
- MetalLB — concepts and L2 mode: https://metallb.universe.tf/concepts/
- containerd: https://containerd.io/docs/
- Podman: https://docs.podman.io/

---

Next: [05 · Architecture →](../05-Architecture/README.md)
