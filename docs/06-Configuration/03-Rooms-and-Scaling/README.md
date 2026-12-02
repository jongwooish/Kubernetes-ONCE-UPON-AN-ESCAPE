# 06-3 · Rooms and Scaling

**English** | [한국어](README/README.ko.md) | [日本語](README/README.ja.md) | [简体中文](README/README.zh-CN.md) | [Español](README/README.es.md) | [Français](README/README.fr.md)

[← 06-2 · Deploy the Game](../02-Deploy-Game/README.md) · Next: [06-4 · Docker and Standalone →](../04-Docker-Standalone/README.md)

The fun part of the Kubernetes edition: every booking is a real Pod. This page shows how to watch them, where they land, how to change the limits, and how to test with several players.

## Contents

- [Watch a room Pod being born](#watch-a-room-pod-being-born)
- [Where do rooms run?](#where-do-rooms-run)
- [How many rooms fit?](#how-many-rooms-fit)
- [Change the room limit](#change-the-room-limit)
- [Rooms without Pods](#rooms-without-pods)
- [Test with several players](#test-with-several-players)
- [Take a worker out for maintenance](#take-a-worker-out-for-maintenance)
- [Add another worker](#add-another-worker)
- [Clean up rooms](#clean-up-rooms)

## Watch a room Pod being born

Open two SSH windows to `kube-cp`.

```bash
# window 1
kubectl -n escape-rooms get pods -o wide -w
# window 2
kubectl -n escape-system logs deploy/escape-lobby -f
```

Now book *The Girl in the High Tower* in the browser. In window 1:

```text
NAME                 READY   STATUS              NODE
room-tower-3fa9c1    0/1     Pending             <none>
room-tower-3fa9c1    0/1     ContainerCreating   kube-w2
room-tower-3fa9c1    1/1     Running             kube-w2       ← the browser fades in now
...
room-tower-3fa9c1    1/1     Terminating         kube-w2       ← you escaped or left
```

Look inside a room Pod:

```bash
kubectl -n escape-rooms get pod room-tower-3fa9c1 -o yaml | less     # the spec the lobby generated
kubectl -n escape-rooms get pods -L theme,player                     # labels: theme, player (hashed)
kubectl -n escape-rooms logs room-tower-3fa9c1
```

## Where do rooms run?

The lobby builds each room Pod with these placement rules (`server/sessions.py`, `_pod_manifest`):

| Rule | Effect |
|---|---|
| node affinity **required**: `escape.io/image In [ready]` | only nodes that have the image |
| pod anti-affinity **preferred** (weight 50) on `kubernetes.io/hostname` | spread rooms across nodes when possible |
| toleration for `node-role.kubernetes.io/control-plane` | `kube-cp` may also take rooms |

```bash
kubectl get nodes -L escape.io/image
kubectl -n escape-rooms get pods -o wide        # NODE column
```

Want rooms **only on workers**? Remove the label from the control plane:

```bash
kubectl label node kube-cp escape.io/image-
```

(The lobby itself stays on `kube-cp` because of its own `nodeSelector`.)

## How many rooms fit?

Each room requests **20m CPU** and **32 Mi** memory (limit 128 Mi). The scheduler only checks requests:

| Node | Allocatable (example) | Rooms by CPU | Rooms by memory |
|---|---|---|---|
| 2 vCPU, 4 GB worker | ~1900m, ~3.5 Gi | ~90 | ~100 |

In practice the lobby's limit (`ESCAPE_MAX_ROOMS`, default **12**) is reached long before that.

```bash
kubectl describe node kube-w1 | sed -n '/Allocated resources/,/Events/p'
kubectl top pods -n escape-rooms          # needs metrics-server (not installed by default)
```

## Change the room limit

```bash
kubectl -n escape-system set env deployment/escape-lobby ESCAPE_MAX_ROOMS=30
kubectl -n escape-system rollout status deployment/escape-lobby
```

Or edit `k8s/escape.yaml` and `kubectl apply -f k8s/escape.yaml` so the change survives the next deploy.

> [!WARNING]
> Changing an environment variable **restarts the lobby**. Games in progress are kept in the lobby's memory, so they end. Do it when nobody is playing, then remove leftover rooms: `kubectl -n escape-rooms delete pod -l app=escape-room`.

When the limit is reached, new bookings **still work**: they run inside the lobby process instead of a Pod (the room board shows them as `(local)`). Nobody is turned away.

## Rooms without Pods

```bash
kubectl -n escape-system set env deployment/escape-lobby ESCAPE_SESSION_PODS=0
```

All rooms now run inside the lobby — the same as the standalone edition. Set it back to `1` to use Pods again. This is handy to compare: same game, with and without per-player Pods.

## Test with several players

You can be several players on one PC:

1. Open `http://192.168.126.100/` in a normal window and log in as `alice`.
2. Open a **private window** (or another browser) and log in as `bob`.
3. `alice` books a theme; note the **join code** at the top right.
4. `bob`: *Lobby → Themes → Join a friend* → code → **Join**.

Only **one** room Pod exists for the party:

```bash
kubectl -n escape-rooms get pods      # one Pod, two players
```

Open a lock as `alice` — `bob` sees it within about 0.3 seconds. Leave as `bob` — the Pod keeps running for `alice`. Leave as `alice` — the Pod is deleted.

For several *separate* rooms, use more private windows with different nicknames and book without a code. Watch them spread across nodes.

## Take a worker out for maintenance

```bash
kubectl cordon kube-w1                 # no new Pods there
kubectl label node kube-w1 escape.io/image-
# … wait for running games on kube-w1 to finish, or:
kubectl -n escape-rooms delete pod --field-selector spec.nodeName=kube-w1
# … maintenance …
kubectl uncordon kube-w1
kubectl label node kube-w1 escape.io/image=ready
```

Room Pods use `restartPolicy: Never` and are not managed by a Deployment, so a deleted room Pod is **not recreated** — that game ends. This is intended: a room belongs to one booking.

## Add another worker

1. Make a fourth VM (`kube-w3`, e.g. `192.168.126.13`), add it to `cluster/01-node-prep/hosts.add` on every node.
2. Run Parts 1–3 of [06-1 · Cluster Setup](../01-Cluster-Setup/README.md) on it and `kubeadm join`.
3. Run `bash scripts/build-and-deploy.sh` again — it copies the image to **every** node in `kubectl get nodes` and labels it.

## Clean up rooms

```bash
kubectl -n escape-rooms get pods
kubectl -n escape-rooms delete pod -l app=escape-room          # every room (games in progress end)
kubectl -n escape-rooms delete pod --field-selector=status.phase=Failed
```

You rarely need this: rooms are deleted when a game ends, the lobby's reaper removes sessions that were abandoned, and every room Pod has `activeDeadlineSeconds` = time limit + 30 minutes as a last safety net. Details: [07 · Sessions](../../07-Sessions/README.md).

---

Next: [06-4 · Docker and Standalone →](../04-Docker-Standalone/README.md)
