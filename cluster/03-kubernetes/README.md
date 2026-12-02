# Part 3. 쿠버네티스 설치와 클러스터 생성

**필요:** Part 2 완료, 인터넷 연결

| 파일 | 내용 |
|---|---|
| `install-kubernetes.sh` | 공식 저장소(pkgs.k8s.io)에서 kubeadm·kubelet·kubectl 설치, 버전 고정, pause 이미지 맞춤, 컨트롤 플레인 이미지 미리 받기 |
| `kubeadm-config.yaml` | 클러스터 설정 템플릿 → `/root/kubeadm-config.yaml` 로 버전을 채워 생성 |

기본 버전은 쿠버네티스 **1.34** 입니다. 바꾸려면 `K8S_MINOR=1.33 bash install-kubernetes.sh`

## 3-1. 세 노드 모두
```bash
bash install-kubernetes.sh
```

## 3-2. kube-cp
```bash
kubeadm init --config /root/kubeadm-config.yaml
mkdir -p ~/.kube && cp /etc/kubernetes/admin.conf ~/.kube/config
```
출력 마지막의 `kubeadm join ...` 명령을 복사해 둡니다.
(잃어버리면 `kubeadm token create --print-join-command`)

## 3-3. kube-w1, kube-w2
```bash
kubeadm join kube-cp:6443 --token ... --discovery-token-ca-cert-hash sha256:...
```

## 확인 (kube-cp)
```bash
kubectl get nodes      # 3대, CNI 전이라 NotReady 가 정상
```

## 문제 해결
| 증상 | 해결 |
|---|---|
| `waiting for the kubelet` 에서 멈춤 | `journalctl -u kubelet -f`, Part 2 의 SystemdCgroup 확인 |
| 이미지 pull 실패 | `ping registry.k8s.io`, `/etc/resolv.conf` 의 nameserver 확인 |
| 다시 처음부터 | `kubeadm reset -f` 후 `/etc/cni/net.d` 와 `~/.kube` 삭제 |
