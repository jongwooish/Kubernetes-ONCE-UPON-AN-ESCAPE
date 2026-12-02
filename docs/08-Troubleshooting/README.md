# 08 · Troubleshooting

**English** | [한국어](README/README.ko.md) | [日本語](README/README.ja.md) | [简体中文](README/README.zh-CN.md) | [Español](README/README.es.md) | [Français](README/README.fr.md)

[← Documentation](../README.md) · Previous: [07 · Sessions](../07-Sessions/README.md) · Next: [09 · Reference →](../09-Reference/README.md)

Every problem on this page really happened while building or playing the project. Each one has **symptom → cause → fix**; red boxes in the screenshots mark what to look at.

> [!NOTE]
> Older screenshots show the project's earlier names (`orbit-…`, `KUBE-ESCAPE-v0.1.0`) and `♦` where the VM console could not draw Korean. The fixes are the same.

## Find your problem

| Area | Problems |
|---|---|
| 🎮 [Playing](#-playing) | [black screen](#black-screen-or-the-page-never-loads) · [plain boxes instead of furniture](#furniture-looks-like-plain-boxes) · [slow](#the-game-is-slow-or-choppy) · [mouse does not turn](#the-mouse-does-not-turn-the-view) · [stuck in a wall](#i-am-stuck-and-cannot-move) · [a choice locked me out](#a-choice-locked-me-out-of-the-true-ending) · [friends cannot join](#friends-cannot-join) · [Windows blocks the .exe](#windows-protected-your-pc) |
| 🖥️ [VM and files](#️-vm-and-files) | [Korean shows as ♦](#text-shows-as--in-the-vm-console) · [`unzip: command not found`](#unzip-command-not-found) · [folder vanished after copying](#the-folder-disappeared-after-copying) · [double folder](#a-folder-inside-a-folder-after-unzipping-on-windows) · [`bad interpreter: ^M`](#bad-interpreter-m) |
| ☸️ [Cluster build](#️-cluster-build) | [apt `cdrom://` error](#apt-update-fails-with-cdrom) · [`Unable to locate package`](#unable-to-locate-package) · [`localhost:8080 refused`](#kubectl-the-connection-to-the-server-localhost8080-was-refused) · [Pods stuck in `ContainerCreating`](#pods-stuck-in-containercreating-calico-not-found-in-usrlibcni) · [LoadBalancer IP does not answer](#curl-to-the-loadbalancer-ip-fails) · [`toomanyrequests`](#imagepullbackoff-with-toomanyrequests) · [MetalLB webhook error](#metallb-webhook-error-when-applying-the-pool) |
| 🚀 [Game deploy](#-game-deploy) | [`ValueError: … 'tcp://…'`](#lobby-crashloopbackoff-with-valueerror-about-tcp) · [`ErrImageNeverPull`](#errimageneverpull) · [`EXTERNAL-IP <pending>`](#external-ip-stays-pending) · [room Pods `Pending`](#room-pods-stay-pending) · [rooms always `(local)`](#every-room-shows-local-on-the-room-board) |
| 📮 [Still stuck?](#-still-stuck) | how to report |

---

## 🎮 Playing

### Black screen, or the page never loads

**Cause.** The browser loads three.js and the fonts from a CDN (`cdn.jsdelivr.net`, Google Fonts). Without internet on the **browser's** computer the 3D engine never starts.
**Fix.** Check the internet connection of the PC with the browser and reload with `Ctrl+F5`. Company networks sometimes block CDNs — try another network.

### Furniture looks like plain boxes

**Cause.** The CC0 3D assets were not downloaded (network error during the first start or the image build). The game falls back to built-in shapes so it stays playable.
**Fix.**
- Windows app: delete `%LOCALAPPDATA%\OnceUponAnEscape\assets`, start again.
- Standalone: `python scripts/fetch_assets.py`.
- Kubernetes: rebuild the image (`bash scripts/build-and-deploy.sh`) and watch for the `assets in image:` line.

### The game is slow or choppy

**Fix.** *Settings → Graphics quality → Low* (or *Medium*). *High* adds ambient occlusion and real-time soft shadows, which need a decent GPU. Close other heavy tabs; in Chrome check that *Use graphics acceleration when available* is on.

### The mouse does not turn the view

**Cause.** Browsers only lock the pointer after a click inside the page.
**Fix.** Click the game once (*Click to play*). After `Esc` or a window, click again.

### I am stuck and cannot move

**Before v0.1.0** coming back from area 2 to area 1 put the player inside the desk. **Fixed:** the arrival point and the trapdoor were moved, and the game now pushes you to the nearest free spot automatically. If it ever happens again, press `Esc` → *Resume*, walk backwards, and [report it](#-still-stuck) with the theme and area.

### A choice locked me out of the true ending

**Before v0.1.0** choosing *Later* with the raven blocked the other answer. **Fixed:**
- choices without consequences can be made again;
- every bad choice can be undone later in the same run — talk to the altar, the west-wing door, Hansel, the glass coffin or your stepsister again ([03 · Game Guide](../03-Game-Guide/README.md#how-endings-are-decided)).

### Friends cannot join

| Check | How |
|---|---|
| Not the web edition | co-op needs the Windows app, the standalone edition or Kubernetes |
| Same network | everyone on the same Wi-Fi / LAN |
| Right address | the host's IPv4 (`ipconfig` / `ip a`), not `localhost` |
| Firewall | allow port 8080 (Windows: *Private networks*) |
| Right code | 4 characters from the host's room screen; the host must already be in the room |
| Not full | at most 4 players |

### "Windows protected your PC"

**Cause.** The `.exe` is not code-signed yet, so SmartScreen does not know it.
**Fix.** *More info → Run anyway*. Verify the file first if you like: `Get-FileHash .\OnceUponAnEscape-v0.1.0.exe -Algorithm SHA256` and compare with `SHA256SUMS.txt` on the release page.

<details>
<summary>Before / after: the first-person view (v0.1.0 development)</summary>

<img src="images/ts-bright-hands-before.jpg" width="760" alt="Bright hands, floating books, glowing lantern before the fix">

Early builds drew hands that were far too bright, books floating above the desk and a lantern glare in the middle of the screen. v0.1.0 is pure first person without hands, the lantern light sits above the head, and every object is snapped onto the surface below it.

</details>

---

## 🖥️ VM and files

### Text shows as `♦` in the VM console

<img src="images/ts-console-hangul.png" width="760" alt="Korean text shown as diamonds in the VMware console">

**Cause.** The Linux text console cannot draw Hangul (or other CJK) characters.
**Fix.** Use **SSH from Windows** (`ssh root@192.168.126.10` in PowerShell or Windows Terminal) — copy-paste works and all text displays. The scripts print English since v0.1.0.

### `unzip: command not found`

<img src="images/ts-unzip-missing.png" width="620" alt="unzip command not found">

**Fix.** `apt-get install -y unzip`, then unzip again.

### The folder disappeared after copying

**Cause.** The folder was copied with `scp`, then a cleanup command such as `rm -rf once-upon-an-escape` was run in the same place — deleting what had just arrived (visible in the screenshot above).
**Fix.** Copy the **zip**, unzip on the VM, and only then copy folders to the workers. Never run `rm -rf` on a path you have not checked with `ls`.

### A folder inside a folder after unzipping on Windows

**Cause.** *Extract All…* in Windows creates a folder named after the zip, and the zip already contains `once-upon-an-escape/`, so you get `…/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s/once-upon-an-escape/`.
**Fix.** Copy the **inner** `once-upon-an-escape` folder, or better: copy the zip itself to the VM and unzip there.

### `bad interpreter: ^M`

**Cause.** A script was opened and saved by a Windows editor, which added `CRLF` line endings.
**Fix.** `sed -i 's/\r$//' cluster/*/*.sh scripts/*.sh`. Running scripts as `bash script.sh` also avoids lost execute bits. The repository's `.gitattributes` keeps `*.sh` as `LF`.

---

## ☸️ Cluster build

### `apt update` fails with `cdrom://`

<img src="images/ts-apt-cdrom.png" width="760" alt="The repository cdrom does not have a Release file">

**Cause.** A VM installed from the Debian ISO keeps `deb cdrom:…` in `/etc/apt/sources.list`.
**Fix.** `prep-node.sh` does this now; by hand: `sed -i 's/^deb cdrom:/# deb cdrom:/' /etc/apt/sources.list`.

### `Unable to locate package`

<img src="images/ts-apt-unable-locate.png" width="620" alt="Unable to locate package conntrack, socat, ipset, iptables">

**Cause.** After commenting out the DVD, there was **no internet mirror at all** in the sources (an offline install).
**Fix.** `prep-node.sh` now adds `/etc/apt/sources.list.d/debian.sources` with `deb.debian.org` and `security.debian.org` when no mirror exists. By hand, create that file and run `apt-get update`.

### `kubectl`: *The connection to the server localhost:8080 was refused*

<img src="images/ts-kubectl-on-worker.png" width="760" alt="kubectl on a worker tries localhost:8080">

**Cause.** `kubectl` was run on a **worker** (`kube-w2`). Only `kube-cp` has `~/.kube/config`; without it kubectl tries `localhost:8080`.
**Fix.** Run `kubectl` on `kube-cp`. (On `kube-cp` itself the same error means you skipped `cp /etc/kubernetes/admin.conf ~/.kube/config`.)

### Pods stuck in `ContainerCreating`, *calico not found in /usr/lib/cni*

<img src="images/ts-containercreating.png" width="620" alt="coredns and calico-kube-controllers stuck in ContainerCreating">

`kubectl -n kube-system describe pod -l k8s-app=kube-dns` shows the reason:

<img src="images/ts-calico-cni-path.png" width="760" alt="failed to find plugin calico in path /usr/lib/cni">

**Cause.** Debian's containerd looks for CNI plugins in `/usr/lib/cni`, but Calico installs them into `/opt/cni/bin`.
**Fix.** On **every** node set `bin_dir = "/opt/cni/bin"` in `/etc/containerd/config.toml`, restart containerd and recreate the stuck Pods:

```bash
sed -i -E 's#^([[:space:]]*bin_dir = )"/usr/lib/cni"#\1"/opt/cni/bin"#' /etc/containerd/config.toml
systemctl restart containerd
kubectl -n kube-system delete pod -l k8s-app=kube-dns
kubectl -n kube-system delete pod -l k8s-app=calico-kube-controllers
```

<img src="images/ts-cni-bin-dir-fixed.png" width="760" alt="bin_dir fixed, plugins present in /opt/cni/bin, nodes Ready">

`setup-containerd.sh` (Part 2) applies this fix automatically since v0.1.0.

### `curl` to the LoadBalancer IP fails

<img src="images/ts-lb-curl-failed.png" width="760" alt="test Pods ContainerCreating, curl failed">

**Cause.** The Service got `192.168.126.100`, but its Pods were still `ContainerCreating` (the CNI problem above), so nothing answered.
**Fix.** Fix the Pods first (`kubectl get pods -o wide` must show `Running`). If Pods run and it still fails: is the IP inside your VMnet8 subnet? Are the MetalLB speakers `Running`? Is another device using that IP?

### `ImagePullBackOff` with `toomanyrequests`

**Cause.** Docker Hub limits anonymous image pulls per IP; everyone behind VMware NAT shares your PC's public IP.
**Fix.** Wait a few minutes, then delete the failing Pods so they retry: `kubectl -n kube-system delete pod -l k8s-app=calico-node`.

### MetalLB webhook error when applying the pool

**Cause.** `metallb-pool.yaml` was applied before MetalLB's webhook was ready.
**Fix.** `kubectl wait -n metallb-system --for=condition=Ready pod --all --timeout=180s`, then apply again.

---

## 🚀 Game deploy

### Lobby `CrashLoopBackOff` with `ValueError` about `tcp://`

<img src="images/ts-service-links-error.png" width="760" alt="ValueError: invalid literal for int() with base 10: tcp://10.106.133.141:80">

**Cause.** Kubernetes injects variables for every Service in the namespace. A Service named `orbit` (now `escape`) produced `ORBIT_PORT=tcp://10.106.133.141:80`, and the server read that as its port number.
**Fix.** `enableServiceLinks: false` in the Pod spec — already in `k8s/escape.yaml` and in every room Pod. For an old deployment:

```bash
kubectl -n escape-system patch deployment escape-lobby --type=json \
  -p='[{"op":"add","path":"/spec/template/spec/enableServiceLinks","value":false}]'
```

<img src="images/ts-service-links-fixed.png" width="760" alt="Rollout successful after the patch">

### `ErrImageNeverPull`

**Cause.** `imagePullPolicy: Never` and the image is not in that node's containerd.
**Fix.** Check `ctr -n k8s.io images ls | grep escape` on the node. Run `bash scripts/build-and-deploy.sh` again (step 2 imports on kube-cp, step 3 on workers).

### `EXTERNAL-IP` stays `<pending>`

**Cause.** MetalLB has no free address that matches `metallb.universe.tf/loadBalancerIPs` — often because the test app still holds `.100`, or the pool is not in your subnet.
**Fix.** `kubectl delete -f cluster/06-test/escape-beacon.yaml`; check `kubectl get ipaddresspool -n metallb-system`; make the IP in `k8s/escape.yaml` match the pool.

### Room Pods stay `Pending`

```bash
kubectl -n escape-rooms describe pod <room-pod> | tail -5
```

| Message | Fix |
|---|---|
| `didn't match Pod's node affinity/selector` | no node has `escape.io/image=ready` — run the deploy script again, or `kubectl label node kube-cp escape.io/image=ready` |
| `Insufficient cpu` / `memory` | the nodes are full — lower `ESCAPE_MAX_ROOMS` or add a worker |

After 90 seconds the lobby gives up on that Pod and runs the room in memory, so the player can still play.

### Every room shows `(local)` on the room board

**Cause.** The lobby could not create Pods, so it fell back to in-memory rooms. Typical reasons: `ESCAPE_SESSION_PODS=0`, the limit `ESCAPE_MAX_ROOMS` is reached, RBAC is missing, or kubectl in the image cannot reach the API.
**Fix.** Look at the lobby log for `pod_error`, and check:

```bash
kubectl auth can-i create pods -n escape-rooms --as=system:serviceaccount:escape-system:escape-game
kubectl -n escape-system get deploy escape-lobby -o jsonpath='{.spec.template.spec.containers[0].env}'
```

---

## 📮 Still stuck?

1. Search [existing issues](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues?q=is%3Aissue).
2. Read the [issue guide](../../.github/issue-guide/ISSUE_GUIDE.md) (any of the 6 languages is fine).
3. [Open an issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose) with the edition, what you did, what you expected, and a screenshot or log.

Useful output to attach (remove passwords and private IPs you do not want to share):

```bash
kubectl get nodes -o wide
kubectl -n escape-system get pods,svc -o wide
kubectl -n escape-system logs deploy/escape-lobby --tail=100
kubectl -n escape-rooms get pods -o wide
```

---

Next: [09 · Reference →](../09-Reference/README.md)
