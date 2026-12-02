#!/usr/bin/env bash
# Part 4 — Calico 매니페스트를 받아 Pod 대역을 맞춘 사본 생성 (kube-cp 에서만)
# 사용법: bash prepare-calico.sh
set -euo pipefail
CALICO_VERSION="${CALICO_VERSION:-v3.31.5}"
ok()   { printf '\e[1;32m[ ok  ]\e[0m %s\n' "$*"; }
warn() { printf '\e[1;33m[warn ]\e[0m %s\n' "$*"; }
die()  { printf '\e[1;31m[error]\e[0m %s\n' "$*" >&2; exit 1; }

curl -fsSL -o /root/calico.yaml \
  "https://raw.githubusercontent.com/projectcalico/calico/${CALICO_VERSION}/manifests/calico.yaml" \
  || die "calico.yaml 다운로드 실패"
ok "calico.yaml ${CALICO_VERSION} 다운로드"

# Calico 기본 Pod 대역(192.168.0.0/16)은 노드 대역(192.168.126.0/24)을 포함하므로
# kubeadm podSubnet 과 같은 10.244.0.0/16 으로 바꾼 사본을 만든다.
sed -e 's|# - name: CALICO_IPV4POOL_CIDR|- name: CALICO_IPV4POOL_CIDR|' \
    -e 's|#   value: "192.168.0.0/16"|  value: "10.244.0.0/16"|' \
    /root/calico.yaml > /root/calico-escape.yaml
grep -q '10.244.0.0/16' /root/calico-escape.yaml \
  && ok "/root/calico-escape.yaml 생성 (Pod 대역 10.244.0.0/16)" \
  || warn "CIDR 수정 위치를 찾지 못함 — /root/calico-escape.yaml 을 직접 확인하세요"
