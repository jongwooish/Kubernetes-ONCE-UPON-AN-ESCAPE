#!/usr/bin/env bash
# Part 2 — containerd 설치 + 쿠버네티스용 설정 (세 노드 모두)
# 사용법: bash setup-containerd.sh
set -euo pipefail
ok()   { printf '\e[1;32m[ ok  ]\e[0m %s\n' "$*"; }
warn() { printf '\e[1;33m[warn ]\e[0m %s\n' "$*"; }
die()  { printf '\e[1;31m[error]\e[0m %s\n' "$*" >&2; exit 1; }
[ "$(id -u)" -eq 0 ] || die "root 로 실행하세요."

if ! command -v containerd >/dev/null 2>&1; then
  apt-get update -qq
  DEBIAN_FRONTEND=noninteractive apt-get install -y -qq containerd
fi
ok "containerd $(containerd --version | awk '{print $3}')"

mkdir -p /etc/containerd
[ -f /etc/containerd/config.toml ] && cp /etc/containerd/config.toml "/etc/containerd/config.toml.bak.$(date +%s)"
containerd config default > /etc/containerd/config.toml
# kubelet 과 같은 systemd cgroup 드라이버 사용
sed -i 's/SystemdCgroup = false/SystemdCgroup = true/' /etc/containerd/config.toml
grep -q 'SystemdCgroup = true' /etc/containerd/config.toml && ok "SystemdCgroup = true" || warn "SystemdCgroup 설정을 찾지 못함"
# Debian 패키지 containerd 는 CNI 플러그인 경로 기본값이 /usr/lib/cni 인데,
# Calico 는 /opt/cni/bin 에 설치한다 → 경로를 표준 위치로 맞춘다
sed -i -E 's#^([[:space:]]*bin_dir = )"/usr/lib/cni"#\1"/opt/cni/bin"#' /etc/containerd/config.toml
mkdir -p /opt/cni/bin
grep -q 'bin_dir = "/opt/cni/bin"' /etc/containerd/config.toml && ok "CNI bin_dir = /opt/cni/bin" || warn "CNI bin_dir 설정을 확인하세요"
# pause(sandbox) 이미지 버전은 Part 3 에서 kubeadm 버전에 맞춰 고정한다

systemctl enable containerd >/dev/null
systemctl restart containerd
ok "containerd $(systemctl is-active containerd)"
