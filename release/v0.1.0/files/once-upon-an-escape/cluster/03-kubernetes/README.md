# Part 3 · Kubernetes and the cluster

**Needs:** Part 2, internet · Full guide: [01-Cluster-Setup](../../docs/06-Configuration/01-Cluster-Setup/README.md#part-3--kubernetes-and-kubeadm)

| File | Purpose |
|---|---|
| `install-kubernetes.sh` | adds pkgs.k8s.io, installs and holds kubeadm / kubelet / kubectl, matches the pause image, pre-pulls control-plane images, writes `/root/kubeadm-config.yaml` |
| `kubeadm-config.yaml` | template: API address, Pod CIDR `10.244.0.0/16`, Service CIDR `10.96.0.0/12`, systemd cgroups |

Default version: Kubernetes **1.34**. Another minor version: `K8S_MINOR=1.33 bash install-kubernetes.sh`.

## 3-1 · All three nodes

```bash
bash install-kubernetes.sh
```

## 3-2 · kube-cp

```bash
kubeadm init --config /root/kubeadm-config.yaml
mkdir -p ~/.kube && cp /etc/kubernetes/admin.conf ~/.kube/config
```

Copy the `kubeadm join …` line at the end of the output. Lost it? `kubeadm token create --print-join-command`.

## 3-3 · kube-w1, kube-w2

```bash
kubeadm join kube-cp:6443 --token ... --discovery-token-ca-cert-hash sha256:...
```

## Check (kube-cp)

```bash
kubectl get nodes      # 3 nodes, NotReady is normal before the CNI
```

## Problems

| Symptom | Fix |
|---|---|
| stuck at `waiting for the kubelet` | `journalctl -u kubelet -f`; check `SystemdCgroup` from Part 2 |
| image pull fails | `ping registry.k8s.io`; check the nameserver in `/etc/resolv.conf` |
| start over | `kubeadm reset -f`, then delete `/etc/cni/net.d` and `~/.kube` |
