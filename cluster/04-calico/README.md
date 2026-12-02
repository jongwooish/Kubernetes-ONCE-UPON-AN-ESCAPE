# Part 4. Calico (CNI)

**실행 위치:** kube-cp · **필요:** Part 3 완료 (노드 3대 join), 인터넷 연결

Calico 기본 Pod 대역 `192.168.0.0/16` 은 노드 대역 `192.168.126.0/24` 를 포함해서 충돌합니다.
그래서 kubeadm 의 podSubnet 과 같은 `10.244.0.0/16` 으로 바꾼 사본을 만들어 씁니다.
Calico 이미지는 각 노드가 인터넷에서 자동으로 받습니다.

## 실행 (kube-cp)
```bash
bash prepare-calico.sh
kubectl apply -f /root/calico-escape.yaml
kubectl get pods -n kube-system -w     # calico-node 3개 Running 까지 대기 (Ctrl+C)
```

## 확인
```bash
kubectl get nodes      # 모두 Ready
```

## 문제 해결
| 증상 | 해결 |
|---|---|
| calico Pod 가 `ImagePullBackOff` + `toomanyrequests` | Docker Hub 익명 pull 횟수 제한. 잠시 기다렸다가 `kubectl -n kube-system delete pod -l k8s-app=calico-node` |
