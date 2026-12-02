#!/usr/bin/env bash
# Part 3 — install kubeadm / kubelet / kubectl and pre-pull images (all three nodes)
# Usage: bash install-kubernetes.sh            (Kubernetes 1.34 by default)
#        K8S_MINOR=1.33 bash install-kubernetes.sh
set -euo pipefail
K8S_MINOR="${K8S_MINOR:-1.34}"
HERE="$(cd "$(dirname "$0")" && pwd)"
ok()   { printf '\e[1;32m[ ok  ]\e[0m %s\n' "$*"; }
warn() { printf '\e[1;33m[warn ]\e[0m %s\n' "$*"; }
die()  { printf '\e[1;31m[error]\e[0m %s\n' "$*" >&2; exit 1; }
[ "$(id -u)" -eq 0 ] || die "Run as root."
systemctl is-active -q containerd || die "containerd is not running. Do Part 2 first."

# 1) The official Kubernetes apt repository (pkgs.k8s.io)
DEBIAN_FRONTEND=noninteractive apt-get install -y -qq ca-certificates curl gnupg >/dev/null
mkdir -p -m 755 /etc/apt/keyrings
curl -fsSL "https://pkgs.k8s.io/core:/stable:/v${K8S_MINOR}/deb/Release.key" \
  | gpg --dearmor --yes -o /etc/apt/keyrings/kubernetes-apt-keyring.gpg
echo "deb [signed-by=/etc/apt/keyrings/kubernetes-apt-keyring.gpg] https://pkgs.k8s.io/core:/stable:/v${K8S_MINOR}/deb/ /" \
  > /etc/apt/sources.list.d/kubernetes.list
ok "pkgs.k8s.io repository added (v${K8S_MINOR})"

# 2) Install and hold the version (so apt upgrade does not bump it by accident)
apt-get update -qq
DEBIAN_FRONTEND=noninteractive apt-get install -y -qq kubelet kubeadm kubectl >/dev/null
apt-mark hold kubelet kubeadm kubectl >/dev/null
systemctl enable kubelet >/dev/null
K8S_VERSION="$(kubeadm version -o short)"
ok "kubeadm / kubelet / kubectl $K8S_VERSION (hold)"

# 3) Make containerd use the same pause image as kubeadm
PAUSE_IMAGE="$(kubeadm config images list --kubernetes-version "$K8S_VERSION" | grep '/pause:')"
sed -i -E "s#^([[:space:]]*)(sandbox_image|sandbox) = [\"'].*[\"']#\1\2 = \"${PAUSE_IMAGE}\"#" /etc/containerd/config.toml
grep -q "$PAUSE_IMAGE" /etc/containerd/config.toml && ok "containerd sandbox = $PAUSE_IMAGE" || warn "pause image setting not found"
systemctl restart containerd

# 4) Pre-pull the control-plane images (faster init, and network problems show up early)
kubeadm config images pull --kubernetes-version "$K8S_VERSION" >/dev/null
ok "control-plane images pulled"

# 5) Write the init config used on kube-cp
sed "s/__K8S_VERSION__/${K8S_VERSION}/" "$HERE/kubeadm-config.yaml" > /root/kubeadm-config.yaml
ok "/root/kubeadm-config.yaml written (used by kubeadm init on kube-cp)"
