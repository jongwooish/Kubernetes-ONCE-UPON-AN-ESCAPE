# Part 6. 최종 확인 — 테스트 앱(escape-beacon)으로 LoadBalancer 확인

**실행 위치:** kube-cp · **필요:** Part 5 완료

nginx 2개와 LoadBalancer 서비스를 띄워서 Calico(파드 네트워크)와 MetalLB(외부 IP)를 한 번에 검증합니다.
nginx 이미지는 인터넷(VMware NAT)으로 받습니다.

```bash
kubectl apply -f escape-beacon.yaml
kubectl get pods -o wide            # 2개 Running, 서로 다른 워커에 배치
kubectl get svc escape-beacon        # EXTERNAL-IP 192.168.126.100
curl http://192.168.126.100
```
윈도우 브라우저에서 `http://192.168.126.100` 에 nginx 화면이 뜨면 **Phase 0 완료** 🎉

정리:
```bash
kubectl delete -f escape-beacon.yaml
```
