# Part 1. 노드 기본 설정

**실행 위치:** kube-cp, kube-w1, kube-w2 (세 노드 모두)

| 파일 | 들어갈 위치 | 내용 |
|---|---|---|
| `k8s.conf` | `/etc/modules-load.d/k8s.conf` | overlay, br_netfilter 모듈 자동 로드 |
| `99-k8s.conf` | `/etc/sysctl.d/99-k8s.conf` | 브리지 트래픽 필터링, IP 포워딩 |
| `hosts.add` | `/etc/hosts` 에 추가 | 노드 3대 이름 등록 |
| `interfaces.kube-*` | `/etc/network/interfaces` | 노드별 고정 IP (자기 이름 파일만) |
| `prep-node.sh` | — | 위 설정(고정 IP 제외)과 swap 끄기를 한 번에 |

## 실행
```bash
bash prep-node.sh
```
고정 IP 는 직접 설정합니다 (이미 했다면 건너뛰기, kube-cp 예시).
```bash
cp interfaces.kube-cp /etc/network/interfaces
echo 'nameserver 192.168.126.2' > /etc/resolv.conf
systemctl restart networking
```

## 확인
```bash
free -h | grep -i swap                 # 0B
lsmod | grep br_netfilter              # 출력 있음
sysctl net.ipv4.ip_forward             # = 1
ping -c 2 kube-w1 && ping -c 2 kube-w2
```
