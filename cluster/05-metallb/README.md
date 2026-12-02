# Part 5 · MetalLB (LoadBalancer)

**Run on:** kube-cp · **Needs:** Part 4 (all nodes Ready), internet · Full guide: [01-Cluster-Setup](../../docs/06-Configuration/01-Cluster-Setup/README.md#part-5--metallb)

| File | Purpose |
|---|---|
| `metallb-pool.yaml` | address pool `192.168.126.100-120` + L2 advertisement. **Change it to free addresses in your subnet** |

## Run (kube-cp)

```bash
kubectl apply -f https://raw.githubusercontent.com/metallb/metallb/v0.14.8/config/manifests/metallb-native.yaml
kubectl wait -n metallb-system --for=condition=Ready pod --all --timeout=180s
kubectl apply -f metallb-pool.yaml
```

> If the pool is applied too early you may get a webhook error. Wait 30 seconds and apply again.

## Check

```bash
kubectl get pods -n metallb-system       # controller 1, speaker 3 Running
kubectl get ipaddresspool -n metallb-system
```
