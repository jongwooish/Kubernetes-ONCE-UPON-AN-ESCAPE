#!/usr/bin/env bash
# Part 3 — kubeadm / kubelet / kubectl 설치 + 이미지 미리 받기 (세 노드 모두)
# 사용법: bash install-kubernetes.sh            (기본 쿠버네티스 1.34)
#        K8S_MINOR=1.33 bash install-kubernetes.sh
set -euo pipefail
K8S_MINOR="${K8S_MINOR:-1.34}"
HERE="$(cd "$(dirname "$0")" && pwd)"
ok()   { printf '\e[1;32m[ ok  ]\e[0m %s\n' "$*"; }
warn() { printf '\e[1;33m[warn ]\e[0m %s\n' "$*"; }
die()  { printf '\e[1;31m[error]\e[0m %s\n' "$*" >&2; exit 1; }
[ "$(id -u)" -eq 0 ] || die "root 로 실행하세요."
systemctl is-active -q containerd || die "containerd 가 실행 중이 아닙니다. Part 2 를 먼저 하세요."

# 1) 쿠버네티스 공식 apt 저장소 (pkgs.k8s.io)
DEBIAN_FRONTEND=noninteractive apt-get install -y -qq ca-certificates curl gnupg >/dev/null
mkdir -p -m 755 /etc/apt/keyrings
curl -fsSL "https://pkgs.k8s.io/core:/stable:/v${K8S_MINOR}/deb/Release.key" \
  | gpg --dearmor --yes -o /etc/apt/keyrings/kubernetes-apt-keyring.gpg
echo "deb [signed-by=/etc/apt/keyrings/kubernetes-apt-keyring.gpg] https://pkgs.k8s.io/core:/stable:/v${K8S_MINOR}/deb/ /" \
  > /etc/apt/sources.list.d/kubernetes.list
ok "pkgs.k8s.io 저장소 등록 (v${K8S_MINOR})"

# 2) 설치 + 버전 고정 (apt upgrade 로 실수로 올라가지 않게)
apt-get update -qq
DEBIAN_FRONTEND=noninteractive apt-get install -y -qq kubelet kubeadm kubectl >/dev/null
apt-mark hold kubelet kubeadm kubectl >/dev/null
systemctl enable kubelet >/dev/null
K8S_VERSION="$(kubeadm version -o short)"
ok "kubeadm / kubelet / kubectl $K8S_VERSION (hold)"

# 3) containerd 의 pause 이미지를 kubeadm 이 쓰는 버전으로 맞춤
PAUSE_IMAGE="$(kubeadm config images list --kubernetes-version "$K8S_VERSION" | grep '/pause:')"
sed -i -E "s#^([[:space:]]*)(sandbox_image|sandbox) = [\"'].*[\"']#\1\2 = \"${PAUSE_IMAGE}\"#" /etc/containerd/config.toml
grep -q "$PAUSE_IMAGE" /etc/containerd/config.toml && ok "containerd sandbox = $PAUSE_IMAGE" || warn "pause 이미지 설정을 찾지 못함"
systemctl restart containerd

# 4) 컨트롤 플레인 이미지 미리 받기 (init 이 빨라지고, 네트워크 문제를 미리 발견)
kubeadm config images pull --kubernetes-version "$K8S_VERSION" >/dev/null
ok "컨트롤 플레인 이미지 pull 완료"

# 5) kube-cp 에서 쓸 init 설정 생성
sed "s/__K8S_VERSION__/${K8S_VERSION}/" "$HERE/kubeadm-config.yaml" > /root/kubeadm-config.yaml
ok "/root/kubeadm-config.yaml 생성 (kube-cp 에서 init 할 때 사용)"
