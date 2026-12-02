# Part 5. MetalLB (LoadBalancer)

**실행 위치:** kube-cp · **필요:** Part 4 완료 (노드 모두 Ready), 인터넷 연결

| 파일 | 내용 |
|---|---|
| `metallb-pool.yaml` | IP 풀 `192.168.126.100-120` + L2 광고 |

## 실행 (kube-cp)
```bash
kubectl apply -f https://raw.githubusercontent.com/metallb/metallb/v0.14.8/config/manifests/metallb-native.yaml
kubectl wait -n metallb-system --for=condition=Ready pod --all --timeout=180s
kubectl apply -f metallb-pool.yaml
```
> 풀을 너무 빨리 적용하면 webhook 오류가 날 수 있습니다. 30초 기다렸다가 다시 apply 하면 됩니다.

## 확인
```bash
kubectl get pods -n metallb-system       # controller 1, speaker 3 Running
kubectl get ipaddresspool -n metallb-system
```
