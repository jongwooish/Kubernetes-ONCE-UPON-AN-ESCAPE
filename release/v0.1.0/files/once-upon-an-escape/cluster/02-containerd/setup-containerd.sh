#!/usr/bin/env bash
# Part 2 — install containerd and configure it for Kubernetes (all three nodes)
# Usage: bash setup-containerd.sh
set -euo pipefail
ok()   { printf '\e[1;32m[ ok  ]\e[0m %s\n' "$*"; }
warn() { printf '\e[1;33m[warn ]\e[0m %s\n' "$*"; }
die()  { printf '\e[1;31m[error]\e[0m %s\n' "$*" >&2; exit 1; }
[ "$(id -u)" -eq 0 ] || die "Run as root."

if ! command -v containerd >/dev/null 2>&1; then
  apt-get update -qq
  DEBIAN_FRONTEND=noninteractive apt-get install -y -qq containerd
fi
ok "containerd $(containerd --version | awk '{print $3}')"

mkdir -p /etc/containerd
[ -f /etc/containerd/config.toml ] && cp /etc/containerd/config.toml "/etc/containerd/config.toml.bak.$(date +%s)"
containerd config default > /etc/containerd/config.toml
# Use the systemd cgroup driver, the same as the kubelet
sed -i 's/SystemdCgroup = false/SystemdCgroup = true/' /etc/containerd/config.toml
grep -q 'SystemdCgroup = true' /etc/containerd/config.toml && ok "SystemdCgroup = true" || warn "SystemdCgroup setting not found"
# Debian's containerd package looks for CNI plugins in /usr/lib/cni by default,
# but Calico installs them into /opt/cni/bin -> use the standard location
sed -i -E 's#^([[:space:]]*bin_dir = )"/usr/lib/cni"#\1"/opt/cni/bin"#' /etc/containerd/config.toml
mkdir -p /opt/cni/bin
grep -q 'bin_dir = "/opt/cni/bin"' /etc/containerd/config.toml && ok "CNI bin_dir = /opt/cni/bin" || warn "check the CNI bin_dir setting"
# The pause (sandbox) image version is pinned to the kubeadm version in Part 3

systemctl enable containerd >/dev/null
systemctl restart containerd
ok "containerd $(systemctl is-active containerd)"
