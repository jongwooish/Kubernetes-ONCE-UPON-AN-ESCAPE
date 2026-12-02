# 06-1 · Mise en place du cluster

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | **Français**

[← 06 · Configuration](../../README/README.fr.md) · Suivant : [06-2 · Déployer le jeu →](../../02-Deploy-Game/README/README.fr.md)

Construisez pas à pas un cluster Kubernetes de trois nœuds sur VMware Workstation. Les scripts se trouvent dans [`cluster/`](../../../../cluster/).
Les mots de cette page sont nouveaux pour vous ? Gardez [04 · Concepts](../../../04-Concepts/README/README.fr.md) ouvert.

```mermaid
flowchart LR
  P0[Vérifier le sous-réseau] --> P1[1 · Préparation des nœuds<br>tous les nœuds] --> P2[2 · containerd<br>tous les nœuds] --> P3[3 · kubeadm<br>init + join] --> P4[4 · Calico<br>kube-cp] --> P5[5 · MetalLB<br>kube-cp] --> P6[6 · Application de test<br>kube-cp]
```

## Sommaire

- [Vérifiez d'abord votre sous-réseau](#vérifiez-dabord-votre-sous-réseau)
- [Les trois machines virtuelles](#les-trois-machines-virtuelles)
- [Copier les fichiers sur les VM](#copier-les-fichiers-sur-les-vm)
- [Partie 1 · Préparer chaque nœud](#partie-1--préparer-chaque-nœud)
- [Partie 2 · containerd](#partie-2--containerd)
- [Partie 3 · Kubernetes et kubeadm](#partie-3--kubernetes-et-kubeadm)
- [Partie 4 · Calico](#partie-4--calico)
- [Partie 5 · MetalLB](#partie-5--metallb)
- [Partie 6 · Tester le cluster](#partie-6--tester-le-cluster)
- [Recommencer à zéro](#recommencer-à-zéro)

> [!NOTE]
> Les captures d'écran proviennent du premier essai de l'auteur. Certaines montrent d'anciens noms (`orbit-…`, dossier `KUBE-ESCAPE-v0.1.0`) et des `♦` là où la console de la VM ne pouvait pas afficher le texte coréen. Les scripts affichent désormais de l'anglais, et les noms sont `escape-…`.

## Vérifiez d'abord votre sous-réseau

Le réseau NAT de VMware (**VMnet8**) utilise un sous-réseau différent sur chaque PC. Celui de l'auteur est `192.168.126.0/24` : **le vôtre est probablement différent**.

1. VMware Workstation → **Edit → Virtual Network Editor**.
2. Trouvez **VMnet8 (NAT)** et lisez la **Subnet Address**.

<img src="../images/vmnet8-subnet.png" width="560" alt="Sous-réseau VMnet8 dans le Virtual Network Editor">

3. Cliquez sur **NAT Settings…** et lisez la **Gateway IP** (en général `x.x.x.2`).

Si votre sous-réseau est par exemple `192.168.80.0`, remplacez `192.168.126.` par `192.168.80.` dans :

```bash
cd once-upon-an-escape
grep -rl '192\.168\.126\.' cluster k8s          # lister les fichiers à modifier
sed -i 's/192\.168\.126\./192.168.80./g' $(grep -rl '192\.168\.126\.' cluster k8s)
```

Choisissez des adresses **en dehors** de la plage DHCP de VMware (par défaut `.128–.254`) pour qu'elles n'entrent jamais en conflit : `.10–.12` pour les nœuds et `.100–.120` pour MetalLB fonctionnent sur tout VMnet8 par défaut.

## Les trois machines virtuelles

| VM | Rôle | IP (auteur) | vCPU | RAM | Disque |
|---|---|---|---|---|---|
| `kube-cp` | plan de contrôle + lobby + construction de l'image | `192.168.126.10` | 2+ | 4 Go+ | 30 Go |
| `kube-w1` | worker (Pods de salle) | `192.168.126.11` | 2 | 2–4 Go | 20 Go |
| `kube-w2` | worker (Pods de salle) | `192.168.126.12` | 2 | 2–4 Go | 20 Go |

- **OS :** Debian 13 (trixie), amd64. *Standard system utilities* + *SSH server* ; pas besoin d'environnement de bureau.
- **Carte réseau :** NAT (VMnet8).
- **Nom d'hôte :** exactement `kube-cp`, `kube-w1`, `kube-w2`.
- kubeadm a besoin d'**au moins 2 CPU et 2 Go de RAM** sur chaque nœud ; le plan de contrôle construit aussi l'image, donnez-lui donc davantage.

**Connectez-vous en SSH depuis Windows**, et non par la console VMware : le copier-coller fonctionne et le texte s'affiche correctement :

```powershell
ssh root@192.168.126.10
```

<img src="../images/ssh-kube-cp.png" width="720" alt="Connexion SSH à kube-cp depuis PowerShell">

> [!WARNING]
> Se connecter en `root` avec un mot de passe est pratique pour un labo, mais ne le faites pas sur une machine joignable depuis Internet.
> Debian ne le permet que si vous définissez `PermitRootLogin yes` dans `/etc/ssh/sshd_config`. L'alternative est un utilisateur normal avec `sudo -i`.

## Copier les fichiers sur les VM

Sous Windows (PowerShell), dans le dossier où vous avez téléchargé la release :

```powershell
scp .\ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip root@192.168.126.10:/root/
```

Sur `kube-cp` :

```bash
apt-get install -y unzip
cd /root && unzip ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip && cd once-upon-an-escape
sed -i 's/\r$//' cluster/*/*.sh scripts/*.sh      # nécessaire seulement si les fichiers sont passés par un éditeur Windows
scp -r cluster root@192.168.126.11:/root/       # copier les scripts du cluster sur les deux workers
scp -r cluster root@192.168.126.12:/root/
```

> [!IMPORTANT]
> Décompressez **d'abord**, puis copiez. Ne faites pas `rm -rf` sur le dossier que vous venez d'envoyer, et ne décompressez pas un zip qui se trouve dans un autre dossier du même nom : voir [08 · Dépannage](../../../08-Troubleshooting/README/README.fr.md).

## Partie 1 · Préparer chaque nœud

**Où :** les trois nœuds · **Script :** [`cluster/01-node-prep/prep-node.sh`](../../../../cluster/01-node-prep/prep-node.sh)

```bash
cd ~/once-upon-an-escape/cluster/01-node-prep     # sur les workers : cd ~/cluster/01-node-prep
bash prep-node.sh
```

Ce qu'il fait et pourquoi :

| Étape | Pourquoi |
|---|---|
| Commenter `deb cdrom:` dans les sources apt, ajouter `deb.debian.org` s'il n'y a pas de miroir | Une VM installée depuis l'ISO fait encore pointer apt vers le DVD, donc `apt update` échoue |
| Installer `curl ca-certificates conntrack socat ipset ethtool iptables` | outils dont kubeadm et kube-proxy ont besoin |
| `swapoff -a` et commenter le swap dans `/etc/fstab` | par défaut, le kubelet refuse de tourner quand le swap est actif |
| Charger `overlay`, `br_netfilter` (`/etc/modules-load.d/k8s.conf`) | systèmes de fichiers des conteneurs et trafic de Pods ponté |
| `net.bridge.bridge-nf-call-iptables=1`, `net.ipv4.ip_forward=1` (`/etc/sysctl.d/99-k8s.conf`) | le trafic des Pods doit passer par iptables et être routé entre les nœuds |
| Ajouter les trois nœuds à `/etc/hosts` | les nœuds se trouvent par leur nom (`kube-cp:6443`) |

**IP statique** : le script affiche les commandes. Sur chaque nœud, utilisez son propre fichier :

```bash
cp interfaces.kube-cp /etc/network/interfaces      # kube-w1 : interfaces.kube-w1, kube-w2 : interfaces.kube-w2
echo 'nameserver 192.168.126.2' > /etc/resolv.conf
systemctl restart networking
```

Vérifiez d'abord le nom de l'interface avec `ip -br a` (les fichiers supposent `ens33`).

**Vérification :**

```bash
free -h | grep -i swap            # Swap: 0B
sysctl net.ipv4.ip_forward        # = 1
ping -c 2 kube-w1 && ping -c 2 kube-w2
```

## Partie 2 · containerd

**Où :** les trois nœuds · **Script :** [`cluster/02-containerd/setup-containerd.sh`](../../../../cluster/02-containerd/setup-containerd.sh)

```bash
cd ../02-containerd && bash setup-containerd.sh
```

| Réglage | Pourquoi |
|---|---|
| `SystemdCgroup = true` | le kubelet utilise le pilote cgroup **systemd** ; containerd doit utiliser le même, sinon les Pods redémarrent en boucle |
| CNI `bin_dir = "/opt/cni/bin"` | le containerd de Debian cherche dans `/usr/lib/cni`, mais Calico installe ses plugins dans `/opt/cni/bin`. Sans ce réglage, chaque Pod reste en `ContainerCreating` |

**Vérification :**

```bash
systemctl is-active containerd                    # active
grep -E 'SystemdCgroup|bin_dir' /etc/containerd/config.toml
```

## Partie 3 · Kubernetes et kubeadm

**Script :** [`cluster/03-kubernetes/install-kubernetes.sh`](../../../../cluster/03-kubernetes/install-kubernetes.sh) · **Configuration :** [`kubeadm-config.yaml`](../../../../cluster/03-kubernetes/kubeadm-config.yaml)

### 3-1 · Les trois nœuds

```bash
cd ../03-kubernetes && bash install-kubernetes.sh          # Kubernetes 1.34 (K8S_MINOR=1.33 pour une autre version)
```

<img src="../images/install-kubernetes.png" width="760" alt="Sortie de install-kubernetes.sh">

Il ajoute le dépôt officiel `pkgs.k8s.io`, installe kubeadm/kubelet/kubectl et les **bloque** (pour que `apt upgrade` ne change pas la version du cluster par accident), règle l'image pause de containerd sur celle qu'attend kubeadm, pré-télécharge les images du plan de contrôle et écrit `/root/kubeadm-config.yaml`.

### 3-2 · kube-cp uniquement

```bash
kubeadm init --config /root/kubeadm-config.yaml
mkdir -p ~/.kube && cp /etc/kubernetes/admin.conf ~/.kube/config
```

La configuration définit : adresse de l'API `192.168.126.10:6443`, `controlPlaneEndpoint: kube-cp:6443`, **CIDR des Pods `10.244.0.0/16`**, CIDR des Services `10.96.0.0/12`, `cgroupDriver: systemd`.

À la fin, `kubeadm init` affiche une commande `kubeadm join …`. **Copiez-la.** Vous l'avez perdue ? `kubeadm token create --print-join-command`.

### 3-3 · kube-w1 et kube-w2

```bash
kubeadm join kube-cp:6443 --token <token> --discovery-token-ca-cert-hash sha256:<hash>
```

### Vérification (kube-cp)

```bash
kubectl get nodes
```

<img src="../images/nodes-notready.png" width="620" alt="Trois nœuds NotReady avant le CNI">

Les trois nœuds en **`NotReady`, c'est normal à ce stade** : il n'y a pas encore de réseau de Pods.

> [!TIP]
> Lancez `kubectl` uniquement sur `kube-cp`. Sur un worker, il essaie `localhost:8080` et échoue, parce que seul `kube-cp` possède `~/.kube/config`.

## Partie 4 · Calico

**Où :** kube-cp · **Script :** [`cluster/04-calico/prepare-calico.sh`](../../../../cluster/04-calico/prepare-calico.sh)

```bash
cd ../04-calico && bash prepare-calico.sh
kubectl apply -f /root/calico-escape.yaml
kubectl get pods -n kube-system -w        # attendre que les 3 calico-node soient Running, puis Ctrl+C
kubectl get nodes
```

<img src="../images/nodes-ready.png" width="620" alt="Trois nœuds Ready après Calico">

Pourquoi une copie modifiée ? La plage de Pods par défaut de Calico, `192.168.0.0/16`, **contient** le sous-réseau des VM `192.168.126.0/24`. Le script la remplace par `10.244.0.0/16`, le même `podSubnet` que kubeadm ([04 · Concepts › Réseau](../../../04-Concepts/README/README.fr.md#12-réseau--ip-de-pod-cni-services-loadbalancer)).

| Si vous voyez | Faites |
|---|---|
| `ImagePullBackOff` + `toomanyrequests` | La limite anonyme de Docker Hub. Attendez quelques minutes, puis `kubectl -n kube-system delete pod -l k8s-app=calico-node` |
| Pods bloqués en `ContainerCreating`, `failed to find plugin "calico"` | Le `bin_dir` de la partie 2 manque sur ce nœud : [08 · Dépannage](../../../08-Troubleshooting/README/README.fr.md) |

## Partie 5 · MetalLB

**Où :** kube-cp · **Fichier :** [`cluster/05-metallb/metallb-pool.yaml`](../../../../cluster/05-metallb/metallb-pool.yaml)

```bash
cd ../05-metallb
kubectl apply -f https://raw.githubusercontent.com/metallb/metallb/v0.14.8/config/manifests/metallb-native.yaml
kubectl wait -n metallb-system --for=condition=Ready pod --all --timeout=180s
kubectl apply -f metallb-pool.yaml
kubectl get pods -n metallb-system -o wide
kubectl get ipaddresspool -n metallb-system
```

<img src="../images/metallb-ready.png" width="760" alt="Controller et speakers MetalLB Running, pool d'adresses">

Vous devez voir **1 controller** et **3 speakers** (un par nœud) en `Running`, ainsi qu'un pool `192.168.126.100-192.168.126.120`.
Si `apply -f metallb-pool.yaml` échoue avec une erreur de **webhook**, MetalLB n'est pas encore prêt : attendez 30 secondes et relancez la commande.

## Partie 6 · Tester le cluster

**Où :** kube-cp · **Fichier :** [`cluster/06-test/escape-beacon.yaml`](../../../../cluster/06-test/escape-beacon.yaml)

```bash
cd ../06-test
kubectl apply -f escape-beacon.yaml
kubectl get pods -o wide                 # 2 × Running, idéalement sur kube-w1 et kube-w2
kubectl get svc escape-beacon            # EXTERNAL-IP 192.168.126.100
curl http://192.168.126.100
```

<img src="../images/beacon-test.png" width="760" alt="nginx qui répond sur l'IP LoadBalancer">

`Welcome to nginx!` renvoyé par `curl`, et la même page dans votre **navigateur Windows** sur `http://192.168.126.100`, prouvent trois choses d'un coup : les Pods tournent sur les workers, le réseau de Pods fonctionne, et MetalLB distribue une IP joignable. 🎉

Faites le ménage, car le jeu utilisera la même IP :

```bash
kubectl delete -f escape-beacon.yaml
```

## Recommencer à zéro

Sur chaque nœud :

```bash
kubeadm reset -f
rm -rf /etc/cni/net.d ~/.kube
systemctl restart containerd kubelet
```

Puis reprenez à partir de la [partie 3-2](#3-2--kube-cp-uniquement).

---

Suivant : [06-2 · Déployer le jeu →](../../02-Deploy-Game/README/README.fr.md)
