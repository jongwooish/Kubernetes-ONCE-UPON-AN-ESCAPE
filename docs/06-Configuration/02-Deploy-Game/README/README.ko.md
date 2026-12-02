# 06-2 · 게임 배포

[English](../README.md) | **한국어** | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← 06-1 · 클러스터 구축](../../01-Cluster-Setup/README/README.ko.md) · 다음: [06-3 · 방과 확장 →](../../03-Rooms-and-Scaling/README/README.ko.md)

`kube-cp`에서 게임 이미지를 빌드하고, 모든 노드에 넣고, 로비를 배포해요. 스크립트 하나가 전부 해요: [`scripts/build-and-deploy.sh`](../../../../scripts/build-and-deploy.sh).

## 목차

- [시작하기 전에](#시작하기-전에)
- [선택: 워커로 가는 SSH 키](#선택-워커로-가는-ssh-키)
- [배포 스크립트 실행](#배포-스크립트-실행)
- [단계별로 하는 일](#단계별로-하는-일)
- [게임 접속](#게임-접속)
- [모두 정상인지 확인](#모두-정상인지-확인)
- [코드를 바꾼 뒤 업데이트](#코드를-바꾼-뒤-업데이트)
- [삭제](#삭제)

## 시작하기 전에

- [06-1 · 클러스터 구축](../../01-Cluster-Setup/README/README.ko.md)을 끝냈어요: 노드 3대 `Ready`, MetalLB 실행 중, 테스트 앱은 **삭제**.
- `kube-cp`에 `root`로 들어와서 압축을 푼 폴더 `~/once-upon-an-escape` 안에 있어요.
- 대역이 `192.168.126.0/24`가 아니라면 `k8s/escape.yaml`에 **내** IP를 넣었어요([방법](../../01-Cluster-Setup/README/README.ko.md#먼저-대역-확인하기)).
- `kube-cp`에 **Podman**이 설치돼 있어요(`apt-get install -y podman`). 쿠버네티스 자체는 Podman이 필요 없고, 이미지를 빌드할 때만 써요.

## 선택: 워커로 가는 SSH 키

방 Pod가 워커에서도 돌게 하려고, 스크립트가 root로 `scp`와 `ssh`를 써서 이미지를 워커마다 복사해요. 키가 없으면 워커마다 비밀번호를 두 번씩 물어봐요. 한 번만 키를 설정해 두면 편해요.

```bash
ssh-keygen -t ed25519 -N '' -f ~/.ssh/id_ed25519      # 이미 키가 있으면 건너뛰기
ssh-copy-id root@192.168.126.11
ssh-copy-id root@192.168.126.12
```

워커를 건드리고 싶지 않다면 아래의 `DISTRIBUTE=0`을 쓰세요. 그러면 모든 방 Pod가 `kube-cp`에서 돌아요.

## 배포 스크립트 실행

```bash
cd ~/once-upon-an-escape
sed -i 's/\r$//' scripts/*.sh           # Windows를 거친 파일일 때만
bash scripts/build-and-deploy.sh         # 모든 노드에서 방 실행
# 또는
DISTRIBUTE=0 bash scripts/build-and-deploy.sh   # kube-cp에서만 방 실행, 워커 SSH 없음
```

첫 빌드는 Python, kubectl, 3D 에셋을 내려받느라 몇 분 걸려요. 다음부터는 캐시를 다시 써요.

<img src="../images/build-image.png" width="760" alt="podman build와 containerd 가져오기">

*(에셋 단계가 생기기 전 초기 빌드 화면이에요. 여러분 화면엔 `STEP` 줄이 몇 개 더 있어요.)*

## 단계별로 하는 일

| 단계 | 명령 (간단히) | 이유 |
|---|---|---|
| **1/6** 빌드 | `podman build -t localhost/escape:0.1.0 .` | [`Dockerfile`](../../../../Dockerfile)로 이미지 만들기 |
| **2/6** 가져오기 | `podman save` → `ctr -n k8s.io images import` → `kubectl label node kube-cp escape.io/image=ready` | 쿠버네티스는 Podman이 아니라 containerd를 써요. 이미지를 containerd의 `k8s.io` 공간으로 옮기고, 이 노드에 "이미지 있음" 표시 |
| **3/6** 나눠 주기 | `.tar`를 워커마다 `scp` → `ctr images import` → 워커에 라벨 | 방 Pod는 이미지가 있는 곳에서만 뜰 수 있어요(`imagePullPolicy: Never`). 실패한 워커는 라벨을 **지워서** 방이 배치되지 않게 해요 |
| **4/6** 옛것 정리 | `kubectl delete namespace orbit-system --ignore-not-found` | 이 프로젝트의 옛 이름 정리. 없으면 아무 일도 없어요 |
| **5/6** 배포 | `kubectl apply -f k8s/escape.yaml`, 로비 재시작, 옛 방 Pod 삭제 | 네임스페이스, RBAC, Deployment, Service 생성·갱신. 새 이미지로 깨끗하게 시작 |
| **6/6** 대기 | `kubectl rollout status deployment/escape-lobby` | 로비의 readiness 프로브가 통과할 때까지 기다린 뒤 Pod, Service, 주소를 보여 줘요 |

끝나면 로비가 `Running`이고 Service의 `EXTERNAL-IP`가 `192.168.126.100`이에요.

<img src="../images/deploy-done.png" width="760" alt="배포 완료: 로비 Running, LoadBalancer IP">

## 게임 접속

Windows PC에서 **http://192.168.126.100/** (또는 내 MetalLB 주소)를 여세요. 닉네임으로 로그인하고 테마를 예약해 보세요.

플레이하는 동안 로비 로그와 방 Pod를 지켜보세요.

```bash
kubectl -n escape-system logs deploy/escape-lobby -f       # 로비
kubectl -n escape-rooms get pods -o wide -w                # 방 Pod가 생겼다 사라짐
```

<img src="../images/lobby-log.png" width="620" alt="로비 로그와 방 Pod 지켜보기">

로비에도 **현황판**이 있어요. *로비 → 현황판*에서 돌아가는 방마다 노드와 Pod IP가 보여요.

## 모두 정상인지 확인

```bash
kubectl get nodes -L escape.io/image                       # 이미지가 있는 노드
kubectl -n escape-system get deploy,pods,svc -o wide
kubectl -n escape-rooms get pods -o wide
curl -s http://192.168.126.100/api/health                  # {"ok": true, "version": "0.1.0"}
kubectl auth can-i create pods -n escape-rooms --as=system:serviceaccount:escape-system:escape-game   # yes
```

| 보이는 것 | 뜻 |
|---|---|
| Service `EXTERNAL-IP <pending>` | MetalLB에 빈 주소가 없어요. 풀을 확인하고 테스트 앱을 지웠는지 보세요 |
| 로비 `ErrImageNeverPull` | `kube-cp`의 containerd에 이미지가 없어요. 스크립트를 다시 돌리고 2단계를 확인하세요 |
| 로비 `CrashLoopBackOff`와 `ValueError … ESCAPE_` | `enableServiceLinks: false`가 없는 옛 매니페스트예요 — [08 · 문제 해결](../../../08-Troubleshooting/README/README.ko.md) |
| 방 Pod `Pending` | `escape.io/image=ready` 노드가 없거나 노드가 가득 찼어요 — `kubectl -n escape-rooms describe pod <이름>` |

## 코드를 바꾼 뒤 업데이트

`~/once-upon-an-escape`의 파일을 고치고 같은 스크립트를 다시 실행하세요. 이미지 태그가 계속 `0.1.0`이라서, 스크립트가 로비를 재시작하고 옛 방 Pod를 지워서 새 이미지를 확실히 쓰게 해요.

저장 기록은 `kube-cp`의 `/var/lib/escape`에 있어서 그대로 남아요.

## 삭제

```bash
kubectl delete -f k8s/escape.yaml                # 네임스페이스, RBAC, Deployment, Service (방 Pod도 모두)
rm -rf /var/lib/escape                           # 플레이어 프로필 — 지우고 싶을 때만
ctr -n k8s.io images rm localhost/escape:0.1.0   # 이미지가 있는 모든 노드에서
kubectl label node --all escape.io/image-
```

---

다음: [06-3 · 방과 확장 →](../../03-Rooms-and-Scaling/README/README.ko.md)
