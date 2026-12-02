#!/usr/bin/env bash
# Part 4 — download the Calico manifest and make a copy with our Pod CIDR (kube-cp only)
# Usage: bash prepare-calico.sh
set -euo pipefail
CALICO_VERSION="${CALICO_VERSION:-v3.31.5}"
ok()   { printf '\e[1;32m[ ok  ]\e[0m %s\n' "$*"; }
warn() { printf '\e[1;33m[warn ]\e[0m %s\n' "$*"; }
die()  { printf '\e[1;31m[error]\e[0m %s\n' "$*" >&2; exit 1; }

curl -fsSL -o /root/calico.yaml \
  "https://raw.githubusercontent.com/projectcalico/calico/${CALICO_VERSION}/manifests/calico.yaml" \
  || die "could not download calico.yaml"
ok "calico.yaml ${CALICO_VERSION} downloaded"

# Calico's default Pod CIDR (192.168.0.0/16) contains the node subnet (192.168.126.0/24),
# so make a copy that uses 10.244.0.0/16, the same as the kubeadm podSubnet.
sed -e 's|# - name: CALICO_IPV4POOL_CIDR|- name: CALICO_IPV4POOL_CIDR|' \
    -e 's|#   value: "192.168.0.0/16"|  value: "10.244.0.0/16"|' \
    /root/calico.yaml > /root/calico-escape.yaml
grep -q '10.244.0.0/16' /root/calico-escape.yaml \
  && ok "/root/calico-escape.yaml written (Pod CIDR 10.244.0.0/16)" \
  || warn "CIDR line not found — check /root/calico-escape.yaml yourself"
