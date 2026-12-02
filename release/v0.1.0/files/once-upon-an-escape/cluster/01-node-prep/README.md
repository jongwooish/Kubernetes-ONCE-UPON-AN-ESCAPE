# Part 1 · Node preparation

**Run on:** kube-cp, kube-w1, kube-w2 (all three nodes) · Full guide: [01-Cluster-Setup](../../docs/06-Configuration/01-Cluster-Setup/README.md#part-1--prepare-every-node)

| File | Goes to | Purpose |
|---|---|---|
| `k8s.conf` | `/etc/modules-load.d/k8s.conf` | load `overlay` and `br_netfilter` at boot |
| `99-k8s.conf` | `/etc/sysctl.d/99-k8s.conf` | let bridged traffic pass iptables, enable IP forwarding |
| `hosts.add` | appended to `/etc/hosts` | names of the three nodes |
| `interfaces.kube-*` | `/etc/network/interfaces` | static IP for each node (use your node's own file) |
| `prep-node.sh` | — | everything above except the static IP, plus swap off and the apt `cdrom` fix |

> [!IMPORTANT]
> `192.168.126.x` is the author's VMware NAT subnet. Change `hosts.add` and `interfaces.*` to **your** subnet first.

## Run

```bash
bash prep-node.sh
```

Static IP (skip if already set; example for kube-cp):

```bash
cp interfaces.kube-cp /etc/network/interfaces
echo 'nameserver 192.168.126.2' > /etc/resolv.conf
systemctl restart networking
```

## Check

```bash
free -h | grep -i swap                 # 0B
lsmod | grep br_netfilter              # one line of output
sysctl net.ipv4.ip_forward             # = 1
ping -c 2 kube-w1 && ping -c 2 kube-w2
```
