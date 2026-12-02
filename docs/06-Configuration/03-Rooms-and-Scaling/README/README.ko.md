# 06-3 · 방과 확장

[English](../README.md) | **한국어** | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← 06-2 · 게임 배포](../../02-Deploy-Game/README/README.ko.md) · 다음: [06-4 · Docker와 스탠드얼론 →](../../04-Docker-Standalone/README/README.ko.md)

쿠버네티스판의 재미있는 부분이에요. 예약 하나하나가 진짜 Pod예요. 방 Pod를 지켜보는 법, 어디에 뜨는지, 한도를 바꾸는 법, 여러 명으로 테스트하는 법을 알려 드려요.

## 목차

- [방 Pod가 태어나는 모습 보기](#방-pod가-태어나는-모습-보기)
- [방은 어디서 도나요?](#방은-어디서-도나요)
- [방이 몇 개나 들어가나요?](#방이-몇-개나-들어가나요)
- [방 한도 바꾸기](#방-한도-바꾸기)
- [Pod 없이 방 돌리기](#pod-없이-방-돌리기)
- [여러 명으로 테스트하기](#여러-명으로-테스트하기)
- [워커를 잠시 빼서 점검하기](#워커를-잠시-빼서-점검하기)
- [워커 추가하기](#워커-추가하기)
- [방 정리하기](#방-정리하기)

## 방 Pod가 태어나는 모습 보기

`kube-cp`에 SSH 창을 두 개 여세요.

```bash
# 창 1
kubectl -n escape-rooms get pods -o wide -w
# 창 2
kubectl -n escape-system logs deploy/escape-lobby -f
```

이제 브라우저에서 *높은 탑의 소녀*를 예약해요. 창 1에:

```text
NAME                 READY   STATUS              NODE
room-tower-3fa9c1    0/1     Pending             <none>
room-tower-3fa9c1    0/1     ContainerCreating   kube-w2
room-tower-3fa9c1    1/1     Running             kube-w2       ← 이때 브라우저 화면이 밝아져요
...
room-tower-3fa9c1    1/1     Terminating         kube-w2       ← 탈출했거나 나갔어요
```

방 Pod 안을 들여다보기:

```bash
kubectl -n escape-rooms get pod room-tower-3fa9c1 -o yaml | less     # 로비가 만든 명세
kubectl -n escape-rooms get pods -L theme,player                     # 라벨: theme, player (해시)
kubectl -n escape-rooms logs room-tower-3fa9c1
```

## 방은 어디서 도나요?

로비는 방 Pod마다 이런 배치 규칙을 넣어요(`server/sessions.py`의 `_pod_manifest`).

| 규칙 | 효과 |
|---|---|
| 노드 어피니티 **required**: `escape.io/image In [ready]` | 이미지가 있는 노드에만 |
| Pod 안티 어피니티 **preferred** (가중치 50), `kubernetes.io/hostname` 기준 | 되도록 방을 노드마다 흩어 놓기 |
| `node-role.kubernetes.io/control-plane` 톨러레이션 | `kube-cp`도 방을 받을 수 있어요 |

```bash
kubectl get nodes -L escape.io/image
kubectl -n escape-rooms get pods -o wide        # NODE 열
```

방을 **워커에서만** 돌리고 싶다면 컨트롤 플레인의 라벨을 지우세요.

```bash
kubectl label node kube-cp escape.io/image-
```

(로비 자체는 자기 `nodeSelector` 때문에 `kube-cp`에 그대로 있어요.)

## 방이 몇 개나 들어가나요?

방 하나는 **CPU 20m**, 메모리 **32 Mi**를 요청해요(limit 128 Mi). 스케줄러는 요청량만 봐요.

| 노드 | 할당 가능량 (예) | CPU 기준 방 수 | 메모리 기준 방 수 |
|---|---|---|---|
| vCPU 2개, 4 GB 워커 | ~1900m, ~3.5 Gi | ~90 | ~100 |

실제로는 그 전에 로비의 한도(`ESCAPE_MAX_ROOMS`, 기본 **12**)에 먼저 닿아요.

```bash
kubectl describe node kube-w1 | sed -n '/Allocated resources/,/Events/p'
kubectl top pods -n escape-rooms          # metrics-server 필요 (기본으로 설치 안 됨)
```

## 방 한도 바꾸기

```bash
kubectl -n escape-system set env deployment/escape-lobby ESCAPE_MAX_ROOMS=30
kubectl -n escape-system rollout status deployment/escape-lobby
```

또는 `k8s/escape.yaml`을 고치고 `kubectl apply -f k8s/escape.yaml` 하면 다음 배포 때도 유지돼요.

> [!WARNING]
> 환경변수를 바꾸면 **로비가 재시작돼요**. 진행 중인 게임은 로비 메모리에 있어서 끝나 버려요. 아무도 플레이하지 않을 때 하고, 남은 방은 지워 주세요: `kubectl -n escape-rooms delete pod -l app=escape-room`.

한도에 닿아도 새 예약은 **계속 돼요**. Pod 대신 로비 프로세스 안에서 돌아요(현황판에 `(local)`로 보여요). 거절당하는 사람은 없어요.

## Pod 없이 방 돌리기

```bash
kubectl -n escape-system set env deployment/escape-lobby ESCAPE_SESSION_PODS=0
```

이제 모든 방이 로비 안에서 돌아요. 스탠드얼론판과 같아요. 다시 Pod를 쓰려면 `1`로 바꾸세요. 같은 게임을 플레이어별 Pod가 있을 때와 없을 때로 비교해 보기 좋아요.

## 여러 명으로 테스트하기

PC 한 대로도 여러 명이 될 수 있어요.

1. 일반 창에서 `http://192.168.126.100/`을 열고 `alice`로 로그인해요.
2. **시크릿 창**(또는 다른 브라우저)을 열고 `bob`으로 로그인해요.
3. `alice`가 테마를 예약하고, 오른쪽 위 **참가 코드**를 확인해요.
4. `bob`: *로비 → 테마 → 협동 참가* → 코드 → **참가**.

파티에는 방 Pod가 **하나**만 있어요.

```bash
kubectl -n escape-rooms get pods      # Pod 하나, 플레이어 둘
```

`alice`로 자물쇠를 열면 약 0.3초 안에 `bob`에게도 보여요. `bob`이 나가도 Pod는 `alice`를 위해 계속 돌아요. `alice`까지 나가면 Pod가 지워져요.

방을 *따로따로* 여러 개 띄우려면, 닉네임이 다른 시크릿 창을 더 열고 코드 없이 예약하세요. 노드마다 흩어지는 모습을 볼 수 있어요.

## 워커를 잠시 빼서 점검하기

```bash
kubectl cordon kube-w1                 # 새 Pod는 거기 안 가요
kubectl label node kube-w1 escape.io/image-
# … kube-w1의 게임이 끝나기를 기다리거나:
kubectl -n escape-rooms delete pod --field-selector spec.nodeName=kube-w1
# … 점검 …
kubectl uncordon kube-w1
kubectl label node kube-w1 escape.io/image=ready
```

방 Pod는 `restartPolicy: Never`이고 Deployment가 관리하지 않아서, 지운 방 Pod는 **다시 생기지 않아요**. 그 게임은 끝나요. 방은 예약 하나에 속한 것이라 일부러 이렇게 했어요.

## 워커 추가하기

1. 네 번째 VM(`kube-w3`, 예: `192.168.126.13`)을 만들고, 모든 노드의 `cluster/01-node-prep/hosts.add`에 추가해요.
2. 그 VM에서 [06-1 · 클러스터 구축](../../01-Cluster-Setup/README/README.ko.md)의 Part 1–3을 하고 `kubeadm join` 해요.
3. `bash scripts/build-and-deploy.sh`를 다시 실행해요. `kubectl get nodes`의 **모든** 노드에 이미지를 복사하고 라벨을 붙여요.

## 방 정리하기

```bash
kubectl -n escape-rooms get pods
kubectl -n escape-rooms delete pod -l app=escape-room          # 모든 방 (진행 중인 게임은 끝남)
kubectl -n escape-rooms delete pod --field-selector=status.phase=Failed
```

이럴 일은 거의 없어요. 게임이 끝나면 방이 지워지고, 로비의 리퍼가 버려진 세션을 치우고, 방 Pod마다 마지막 안전장치로 `activeDeadlineSeconds` = 제한 시간 + 30분이 있어요. 자세한 건 [07 · 세션](../../../07-Sessions/README/README.ko.md)에 있어요.

---

다음: [06-4 · Docker와 스탠드얼론 →](../../04-Docker-Standalone/README/README.ko.md)
