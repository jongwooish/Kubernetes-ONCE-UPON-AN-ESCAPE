#!/usr/bin/env bash
# ONCE UPON AN ESCAPE - run as root on kube-cp
#   build (podman, downloads CC0 assets) -> import to containerd on kube-cp
#   -> copy the image to worker nodes (optional, needs root SSH) -> label nodes -> deploy
set -euo pipefail
cd "$(dirname "$0")/.."

IMAGE=localhost/escape:0.1.0
TAR=/tmp/escape-0.1.0.tar
LABEL=escape.io/image
# Set DISTRIBUTE=0 to keep every room Pod on kube-cp (no SSH to workers)
DISTRIBUTE=${DISTRIBUTE:-1}

echo "== [1/6] Build image: $IMAGE (downloads Poly Haven assets on first build)"
podman build -t "$IMAGE" .

echo "== [2/6] Import into containerd (k8s.io) on this node"
rm -f "$TAR"
podman save -o "$TAR" "$IMAGE"
ctr -n k8s.io images import "$TAR"
ctr -n k8s.io images ls | grep -F "$IMAGE" >/dev/null || { echo "!! image not found in containerd"; exit 1; }
SELF=$(hostname)
kubectl label node "$SELF" "$LABEL=ready" --overwrite

echo "== [3/6] Copy the image to worker nodes (room Pods can then run on any node)"
if [ "$DISTRIBUTE" = "1" ]; then
  for line in $(kubectl get nodes -o jsonpath='{range .items[*]}{.metadata.name}={.status.addresses[?(@.type=="InternalIP")].address}{"\n"}{end}'); do
    node=${line%%=*}; ip=${line#*=}
    [ "$node" = "$SELF" ] && continue
    echo "   -> $node ($ip)"
    if scp -o ConnectTimeout=5 -o StrictHostKeyChecking=accept-new "$TAR" "root@$ip:$TAR" \
       && ssh -o ConnectTimeout=5 "root@$ip" "ctr -n k8s.io images import $TAR && rm -f $TAR"; then
      kubectl label node "$node" "$LABEL=ready" --overwrite
    else
      echo "   !! could not copy to $node - room Pods will not be scheduled there"
      kubectl label node "$node" "$LABEL-" >/dev/null 2>&1 || true
    fi
  done
else
  echo "   skipped (DISTRIBUTE=0)"
fi
rm -f "$TAR"
kubectl get nodes -L "$LABEL"

echo "== [4/6] Remove old ORBIT (uses the same IP 192.168.126.100)"
kubectl delete namespace orbit-system --ignore-not-found --wait=true || true

echo "== [5/6] Deploy"
kubectl apply -f k8s/escape.yaml
kubectl -n escape-system rollout restart deployment/escape-lobby
kubectl -n escape-rooms delete pod -l app=escape-room --ignore-not-found --wait=false

echo "== [6/6] Wait for rollout"
kubectl -n escape-system rollout status deployment/escape-lobby --timeout=180s
kubectl -n escape-system get pods,svc -o wide

IP=$(kubectl -n escape-system get svc escape -o jsonpath='{.status.loadBalancer.ingress[0].ip}')
echo
echo "DONE - open http://${IP:-192.168.126.100}/ in your browser"
