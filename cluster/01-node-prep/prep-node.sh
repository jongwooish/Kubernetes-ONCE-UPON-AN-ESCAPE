#!/usr/bin/env bash
# Part 1 — basic node setup (run on all three nodes)
# Usage: bash prep-node.sh
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
ok()   { printf '\e[1;32m[ ok  ]\e[0m %s\n' "$*"; }
die()  { printf '\e[1;31m[error]\e[0m %s\n' "$*" >&2; exit 1; }
[ "$(id -u)" -eq 0 ] || die "Run as root."

# A VM installed from the DVD (ISO) keeps a cdrom entry in its apt sources, which makes apt update fail -> comment it out
if grep -rqs '^deb cdrom:' /etc/apt/sources.list /etc/apt/sources.list.d/ 2>/dev/null; then
  sed -i 's/^deb cdrom:/# deb cdrom:/' /etc/apt/sources.list /etc/apt/sources.list.d/*.list 2>/dev/null || true
  ok "disabled the cdrom entry in apt sources"
fi
# If there is no internet mirror at all, add the official Debian mirror
if ! grep -rqs 'deb.debian.org\|ftp\..*debian\|mirror' /etc/apt/sources.list /etc/apt/sources.list.d/ 2>/dev/null; then
  cat > /etc/apt/sources.list.d/debian.sources <<'EOF'
Types: deb
URIs: http://deb.debian.org/debian
Suites: trixie trixie-updates
Components: main contrib non-free non-free-firmware
Signed-By: /usr/share/keyrings/debian-archive-keyring.gpg

Types: deb
URIs: http://security.debian.org/debian-security
Suites: trixie-security
Components: main contrib non-free non-free-firmware
Signed-By: /usr/share/keyrings/debian-archive-keyring.gpg
EOF
  ok "added the official Debian mirror (deb.debian.org)"
fi
apt-get update -qq
DEBIAN_FRONTEND=noninteractive apt-get install -y -qq vim curl ca-certificates conntrack socat ipset ethtool iptables
ok "required packages"

swapoff -a
sed -i '/\sswap\s/ s/^\([^#]\)/#\1/' /etc/fstab
ok "swap off"

install -m 0644 "$HERE/k8s.conf" /etc/modules-load.d/k8s.conf
modprobe overlay
modprobe br_netfilter
ok "kernel modules (overlay, br_netfilter)"

install -m 0644 "$HERE/99-k8s.conf" /etc/sysctl.d/99-k8s.conf
sysctl --system >/dev/null
ok "kernel parameters (ip_forward=$(sysctl -n net.ipv4.ip_forward))"

while read -r ip name; do
  grep -qw "$name" /etc/hosts || echo "$ip $name" >> /etc/hosts
done < "$HERE/hosts.add"
ok "/etc/hosts entries"

echo
echo "  Set the static IP yourself:"
echo "    cp $HERE/interfaces.kube-cp /etc/network/interfaces   (w1 and w2 use their own file)"
echo "    echo 'nameserver 192.168.126.2' > /etc/resolv.conf"
echo "    systemctl restart networking"
