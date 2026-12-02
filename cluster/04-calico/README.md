# Part 4 · Calico (CNI)

**Run on:** kube-cp · **Needs:** Part 3 (all three nodes joined), internet · Full guide: [01-Cluster-Setup](../../docs/06-Configuration/01-Cluster-Setup/README.md#part-4--calico)

Calico's default Pod CIDR `192.168.0.0/16` **contains** the node subnet `192.168.126.0/24` and would break routing.
`prepare-calico.sh` downloads Calico v3.31.5 and writes a copy that uses `10.244.0.0/16` (the kubeadm `podSubnet`).

## Run (kube-cp)

```bash
bash prepare-calico.sh
kubectl apply -f /root/calico-escape.yaml
kubectl get pods -n kube-system -w     # wait for 3 calico-node Running (Ctrl+C)
```

## Check

```bash
kubectl get nodes      # all Ready
```

## Problems

| Symptom | Fix |
|---|---|
| `ImagePullBackOff` + `toomanyrequests` | Docker Hub's anonymous pull limit. Wait, then `kubectl -n kube-system delete pod -l k8s-app=calico-node` |
| `failed to find plugin "calico" in path [/usr/lib/cni]` | Part 2's `bin_dir` fix is missing — run `setup-containerd.sh` again on that node |
