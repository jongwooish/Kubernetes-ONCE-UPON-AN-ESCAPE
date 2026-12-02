# cluster/ — 3-node kubeadm cluster (VMware Workstation, Debian 13)

Scripts used to build the cluster this game runs on. Step-by-step guide (6 languages):
[docs/02-Configuration/01-Cluster-Setup](../docs/02-Configuration/01-Cluster-Setup/README.md)

| Step | What | Where |
|---|---|---|
| `01-node-prep` | swap off, kernel modules, sysctl, `/etc/hosts`, static IP, apt `cdrom` fix | all 3 nodes |
| `02-containerd` | containerd, `SystemdCgroup = true`, CNI `bin_dir = /opt/cni/bin` | all 3 nodes |
| `03-kubernetes` | pkgs.k8s.io v1.34, kubeadm/kubelet/kubectl (held), `kubeadm init` / `join` | all → kube-cp → workers |
| `04-calico` | Calico v3.31.5 with Pod CIDR `10.244.0.0/16` | kube-cp |
| `05-metallb` | MetalLB v0.14.8, L2 pool `192.168.126.100-120` | kube-cp |
| `06-test` | test app `escape-beacon` behind a LoadBalancer IP | kube-cp |

Run every script as `bash script.sh` (works even if the execute bit was lost while copying through Windows).

> [!IMPORTANT]
> `192.168.126.0/24` is **this author's VMware NAT (VMnet8) subnet**. Check yours in *Edit → Virtual Network Editor* and change the IPs in
> `01-node-prep/interfaces.*`, `01-node-prep/hosts.add` and `05-metallb/metallb-pool.yaml` before you start.
