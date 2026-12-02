# Part 2 · containerd

**Run on:** all three nodes · **Needs:** Part 1, internet · Full guide: [01-Cluster-Setup](../../docs/06-Configuration/01-Cluster-Setup/README.md#part-2--containerd)

`setup-containerd.sh`:

- installs `containerd` from Debian,
- writes the default config and sets `SystemdCgroup = true` (same cgroup driver as the kubelet),
- sets the CNI `bin_dir` to `/opt/cni/bin`, where Calico installs its plugins (Debian's default is `/usr/lib/cni`).

## Run

```bash
bash setup-containerd.sh
```

## Check

```bash
systemctl is-active containerd                     # active
grep SystemdCgroup /etc/containerd/config.toml     # SystemdCgroup = true
grep bin_dir /etc/containerd/config.toml           # "/opt/cni/bin"
```
