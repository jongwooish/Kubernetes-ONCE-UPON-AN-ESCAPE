#!/usr/bin/env bash
# Part 1 — 노드 기본 설정 (세 노드 모두)
# 사용법: bash prep-node.sh
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
ok()   { printf '\e[1;32m[ ok  ]\e[0m %s\n' "$*"; }
die()  { printf '\e[1;31m[error]\e[0m %s\n' "$*" >&2; exit 1; }
[ "$(id -u)" -eq 0 ] || die "root 로 실행하세요."

# DVD(ISO)로 설치한 VM 은 apt 소스에 cdrom 이 남아 있어 apt update 가 실패한다 → 주석 처리
if grep -rqs '^deb cdrom:' /etc/apt/sources.list /etc/apt/sources.list.d/ 2>/dev/null; then
  sed -i 's/^deb cdrom:/# deb cdrom:/' /etc/apt/sources.list /etc/apt/sources.list.d/*.list 2>/dev/null || true
  ok "apt 소스에서 cdrom 항목 비활성화"
fi
# 인터넷 미러가 하나도 없으면 Debian 공식 미러 추가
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
  ok "Debian 공식 미러 추가 (deb.debian.org)"
fi
apt-get update -qq
DEBIAN_FRONTEND=noninteractive apt-get install -y -qq vim curl ca-certificates conntrack socat ipset ethtool iptables
ok "필수 패키지"

swapoff -a
sed -i '/\sswap\s/ s/^\([^#]\)/#\1/' /etc/fstab
ok "swap 끄기"

install -m 0644 "$HERE/k8s.conf" /etc/modules-load.d/k8s.conf
modprobe overlay
modprobe br_netfilter
ok "커널 모듈 (overlay, br_netfilter)"

install -m 0644 "$HERE/99-k8s.conf" /etc/sysctl.d/99-k8s.conf
sysctl --system >/dev/null
ok "커널 파라미터 (ip_forward=$(sysctl -n net.ipv4.ip_forward))"

while read -r ip name; do
  grep -qw "$name" /etc/hosts || echo "$ip $name" >> /etc/hosts
done < "$HERE/hosts.add"
ok "/etc/hosts 등록"

echo
echo "  고정 IP 는 직접 설정하세요:"
echo "    cp $HERE/interfaces.kube-cp /etc/network/interfaces   (w1, w2 는 각자 파일)"
echo "    echo 'nameserver 192.168.126.2' > /etc/resolv.conf"
echo "    systemctl restart networking"
