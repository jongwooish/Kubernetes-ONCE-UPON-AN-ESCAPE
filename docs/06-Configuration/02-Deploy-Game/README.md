# 06-2 · Deploy the Game

**English** | [한국어](README/README.ko.md) | [日本語](README/README.ja.md) | [简体中文](README/README.zh-CN.md) | [Español](README/README.es.md) | [Français](README/README.fr.md)

[← 06-1 · Cluster Setup](../01-Cluster-Setup/README.md) · Next: [06-3 · Rooms and Scaling →](../03-Rooms-and-Scaling/README.md)

Build the game image on `kube-cp`, put it on every node, and deploy the lobby. One script does all of it: [`scripts/build-and-deploy.sh`](../../../scripts/build-and-deploy.sh).

## Contents

- [Before you start](#before-you-start)
- [Optional: SSH keys to the workers](#optional-ssh-keys-to-the-workers)
- [Run the deploy script](#run-the-deploy-script)
- [What each step does](#what-each-step-does)
- [Open the game](#open-the-game)
- [Check that everything is healthy](#check-that-everything-is-healthy)
- [Update after changing code](#update-after-changing-code)
- [Uninstall](#uninstall)

## Before you start

- [06-1 · Cluster Setup](../01-Cluster-Setup/README.md) is finished: 3 nodes `Ready`, MetalLB running, the test app **deleted**.
- You are `root` on `kube-cp`, inside the unzipped folder `~/once-upon-an-escape`.
- `k8s/escape.yaml` uses **your** IP if your subnet is not `192.168.126.0/24` ([how](../01-Cluster-Setup/README.md#check-your-subnet-first)).
- **Podman** is installed on `kube-cp` (`apt-get install -y podman`). Kubernetes itself does not need Podman; we only use it to build the image.

## Optional: SSH keys to the workers

To let room Pods run on workers, the script copies the image to each worker with `scp` and `ssh` as root. Without keys it asks for each worker's password twice. Set up keys once to avoid that:

```bash
ssh-keygen -t ed25519 -N '' -f ~/.ssh/id_ed25519      # skip if you already have a key
ssh-copy-id root@192.168.126.11
ssh-copy-id root@192.168.126.12
```

Don't want to touch the workers? Use `DISTRIBUTE=0` below — every room Pod then runs on `kube-cp`.

## Run the deploy script

```bash
cd ~/once-upon-an-escape
sed -i 's/\r$//' scripts/*.sh           # only if the files went through Windows
bash scripts/build-and-deploy.sh         # rooms on all nodes
# or
DISTRIBUTE=0 bash scripts/build-and-deploy.sh   # rooms only on kube-cp, no SSH to workers
```

The first build takes several minutes because it downloads Python, kubectl and the 3D assets. Later builds reuse the cache.

<img src="images/build-image.png" width="760" alt="podman build and containerd import">

*(Screenshot from an early build without the asset step; yours has a few more `STEP` lines.)*

## What each step does

| Step | Command (simplified) | Why |
|---|---|---|
| **1/6** Build | `podman build -t localhost/escape:0.1.0 .` | Make the image from the [`Dockerfile`](../../../Dockerfile) |
| **2/6** Import | `podman save` → `ctr -n k8s.io images import` → `kubectl label node kube-cp escape.io/image=ready` | Kubernetes uses containerd, not Podman. Move the image into containerd's `k8s.io` namespace and mark this node as "has the image" |
| **3/6** Distribute | `scp` the `.tar` to each worker → `ctr images import` → label the worker | Room Pods can only start where the image exists (`imagePullPolicy: Never`). A worker that fails gets its label **removed**, so no room is ever scheduled there |
| **4/6** Remove old | `kubectl delete namespace orbit-system --ignore-not-found` | Clean-up from the project's earlier name; harmless if it does not exist |
| **5/6** Deploy | `kubectl apply -f k8s/escape.yaml`, restart the lobby, delete old room Pods | Create / update namespaces, RBAC, Deployment and Service; start fresh with the new image |
| **6/6** Wait | `kubectl rollout status deployment/escape-lobby` | Wait until the lobby's readiness probe passes, then print the Pods, the Service and the URL |

At the end you see the lobby `Running` and the Service with `EXTERNAL-IP 192.168.126.100`:

<img src="images/deploy-done.png" width="760" alt="Deploy finished: lobby Running, LoadBalancer IP">

## Open the game

On your Windows PC open **http://192.168.126.100/** (or your MetalLB address). Log in with a nickname and book a theme.

Watch the lobby log and the room Pods while you play:

```bash
kubectl -n escape-system logs deploy/escape-lobby -f       # the lobby
kubectl -n escape-rooms get pods -o wide -w                # room Pods appear and disappear
```

<img src="images/lobby-log.png" width="620" alt="Lobby log and watching room Pods">

The lobby has its own **room board** too: *Lobby → Room board* lists every running room, its node and its Pod IP.

## Check that everything is healthy

```bash
kubectl get nodes -L escape.io/image                       # which nodes have the image
kubectl -n escape-system get deploy,pods,svc -o wide
kubectl -n escape-rooms get pods -o wide
curl -s http://192.168.126.100/api/health                  # {"ok": true, "version": "0.1.0"}
kubectl auth can-i create pods -n escape-rooms --as=system:serviceaccount:escape-system:escape-game   # yes
```

| You see | Meaning |
|---|---|
| Service `EXTERNAL-IP <pending>` | MetalLB has no free address — check the pool and that the test app is deleted |
| Lobby `ErrImageNeverPull` | the image is not in containerd on `kube-cp` — run the script again, check step 2 |
| Lobby `CrashLoopBackOff` with `ValueError … ESCAPE_` | an old manifest without `enableServiceLinks: false` — [08 · Troubleshooting](../../08-Troubleshooting/README.md) |
| Room Pod `Pending` | no node has `escape.io/image=ready`, or the node is full — `kubectl -n escape-rooms describe pod <name>` |

## Update after changing code

Change files in `~/once-upon-an-escape`, then run the same script again. The image tag stays `0.1.0`, so the script restarts the lobby and deletes old room Pods to make sure the new image is used.

Saves are kept, because they live on `kube-cp` in `/var/lib/escape`.

## Uninstall

```bash
kubectl delete -f k8s/escape.yaml                # namespaces, RBAC, Deployment, Service (and all room Pods)
rm -rf /var/lib/escape                           # player profiles — only if you want them gone
ctr -n k8s.io images rm localhost/escape:0.1.0   # on every node that has the image
kubectl label node --all escape.io/image-
```

---

Next: [06-3 · Rooms and Scaling →](../03-Rooms-and-Scaling/README.md)
