# Part 6 · Final check with a test app

**Run on:** kube-cp · **Needs:** Part 5 · Full guide: [01-Cluster-Setup](../../docs/06-Configuration/01-Cluster-Setup/README.md#part-6--test-the-cluster)

Two nginx Pods behind a LoadBalancer Service check Calico (Pod network) and MetalLB (external IP) at once.

```bash
kubectl apply -f escape-beacon.yaml
kubectl get pods -o wide            # 2 Running, on different workers
kubectl get svc escape-beacon       # EXTERNAL-IP 192.168.126.100
curl http://192.168.126.100
```

If `http://192.168.126.100` shows the nginx page in your Windows browser, the cluster is ready. 🎉

Clean up before deploying the game (the game uses the same IP):

```bash
kubectl delete -f escape-beacon.yaml
```
