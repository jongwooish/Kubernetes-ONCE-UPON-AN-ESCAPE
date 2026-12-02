# 06 · Configuration

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | **Français**

[← Documentation](../../README/README.fr.md) · Précédent : [05 · Architecture](../../05-Architecture/README/README.fr.md) · Suivant : [07 · Sessions →](../../07-Sessions/README/README.fr.md)

Des guides pas à pas pour faire tourner le jeu vous-même. Choisissez un chemin :

```mermaid
flowchart LR
  A{Comment voulez-vous le lancer ?} -- "Cluster Kubernetes<br>apprendre K8s" --> C1[01 Mise en place du cluster] --> C2[02 Déployer le jeu] --> C3[03 Salles et mise à l'échelle]
  A -- "Docker / Podman<br>sur une seule machine" --> D[04 Docker et autonome]
  C3 --> T[05 Thèmes personnalisés]
  D --> T
  T --> S[06 Référence des paramètres]
```

| | Guide | Durée | Vous allez |
|---|---|---|---|
| 1 | [01 · Mise en place du cluster](../01-Cluster-Setup/README/README.fr.md) | 60–90 min | construire un cluster kubeadm de 3 nœuds sur VMware Workstation : Debian 13, containerd, Kubernetes 1.34, Calico, MetalLB |
| 2 | [02 · Déployer le jeu](../02-Deploy-Game/README/README.fr.md) | 10–20 min | construire l'image, la copier sur chaque nœud, déployer le lobby, ouvrir `http://192.168.126.100/` |
| 3 | [03 · Salles et mise à l'échelle](../03-Rooms-and-Scaling/README/README.fr.md) | 15 min | regarder les Pods de salle apparaître sur les workers, modifier les limites, tester la coopération, faire le ménage |
| 4 | [04 · Docker et autonome](../04-Docker-Standalone/README/README.fr.md) | 5 min | lancer la même image avec Docker / Podman ou simplement Python, sans Kubernetes |
| 5 | [05 · Thèmes personnalisés](../05-Custom-Themes/README/README.fr.md) | 30 min et + | écrire votre propre JSON de thème et le charger avec une ConfigMap |
| 6 | [06 · Référence des paramètres](../06-Settings-Reference/README/README.fr.md) | — | chaque variable d'environnement, port, chemin et valeur qui dépend de l'hôte |

## Ce qu'il vous faut

| | Chemin Kubernetes | Chemin Docker |
|---|---|---|
| PC hôte | Windows 10/11 avec **VMware Workstation** (Pro est gratuit pour un usage personnel), 16 Go de RAM recommandés | n'importe quel OS avec Docker ou Podman |
| VM | 3 × Debian 13 (voir [01](../01-Cluster-Setup/README/README.fr.md#les-trois-machines-virtuelles)) | — |
| Internet | oui (paquets, images de conteneurs, ressources 3D) | oui |
| Fichier de release | [`ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip) | le même zip, ou [`…-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) |

## Ce que contient le zip Kubernetes

```text
once-upon-an-escape/
├── cluster/        01-node-prep … 06-test — scripts de construction du cluster
├── k8s/            escape.yaml — namespaces, RBAC, Deployment du lobby, Service LoadBalancer
├── scripts/        build-and-deploy.sh, fetch_assets.py
├── examples/       custom-theme/lantern.json — un petit thème personnalisé
├── server/ web/ data/
├── Dockerfile  .dockerignore
└── README.md
```

## Valeurs qui dépendent de l'hôte : changez-les d'abord

| Valeur | Labo de l'auteur | Où |
|---|---|---|
| Sous-réseau des VM (VMnet8) | `192.168.126.0/24`, passerelle `.2` | `cluster/01-node-prep/hosts.add`, `interfaces.*` |
| IP des nœuds | `.10` kube-cp, `.11` kube-w1, `.12` kube-w2 | mêmes fichiers + `cluster/03-kubernetes/kubeadm-config.yaml` |
| Pool MetalLB | `192.168.126.100-120` | `cluster/05-metallb/metallb-pool.yaml` |
| IP du jeu | `192.168.126.100` | `k8s/escape.yaml` (`metallb.universe.tf/loadBalancerIPs`) |
| Interface réseau | `ens33` | `cluster/01-node-prep/interfaces.*` |
| Nœud du lobby | `kube-cp` | `k8s/escape.yaml` (`nodeSelector`) |

[Comment trouver votre sous-réseau →](../01-Cluster-Setup/README/README.fr.md#vérifiez-dabord-votre-sous-réseau)

---

Suivant : [01 · Mise en place du cluster →](../01-Cluster-Setup/README/README.fr.md)
