# 04 · Concepts

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | **Français**

[← Documentation](../../README/README.fr.md) · Suivant : [05 · Architecture →](../../05-Architecture/README/README.fr.md)

La théorie dont vous avez besoin pour le parcours Kubernetes / Docker, expliquée avec le moins de jargon possible.
Chaque idée se termine par **« Dans ce jeu »** : l'endroit de ce dépôt où vous pouvez la voir à l'œuvre.

> [!TIP]
> Inutile de lire cette page de haut en bas avant de commencer. Gardez-la ouverte à côté de [06 · Configuration](../../06-Configuration/README/README.fr.md) et revenez-y quand un mot est nouveau.

## Sommaire

1. [Vue d'ensemble : un café d'escape game](#1-vue-densemble--un-café-descape-game)
2. [Programme, processus, serveur, port](#2-programme-processus-serveur-port)
3. [Machines virtuelles et conteneurs](#3-machines-virtuelles-et-conteneurs)
4. [Images, conteneurs et registres](#4-images-conteneurs-et-registres)
5. [Docker, Podman, containerd : qui fait quoi](#5-docker-podman-containerd--qui-fait-quoi)
6. [Pourquoi Kubernetes ?](#6-pourquoi-kubernetes-)
7. [Les composants d'un cluster Kubernetes](#7-les-composants-dun-cluster-kubernetes)
8. [Décrire ce que vous voulez : YAML et `kubectl apply`](#8-décrire-ce-que-vous-voulez--yaml-et-kubectl-apply)
9. [Les objets Kubernetes utilisés par ce jeu](#9-les-objets-kubernetes-utilisés-par-ce-jeu)
10. [Choisir un nœud : labels, sélecteurs, affinité, taints](#10-choisir-un-nœud--labels-sélecteurs-affinité-taints)
11. [Santé et ressources : sondes, requests, limits](#11-santé-et-ressources--sondes-requests-limits)
12. [Réseau : IP de Pod, CNI, Services, LoadBalancer](#12-réseau--ip-de-pod-cni-services-loadbalancer)
13. [Stockage : où vivent les sauvegardes](#13-stockage--où-vivent-les-sauvegardes)
14. [Permissions : ServiceAccount et RBAC](#14-permissions--serviceaccount-et-rbac)
15. [Tout sur une seule carte](#15-tout-sur-une-seule-carte)
16. [Glossaire](#16-glossaire)
17. [Pour aller plus loin](#17-pour-aller-plus-loin)

---

## 1. Vue d'ensemble : un café d'escape game

Imaginez un vrai café d'escape game.

| Dans le café | Dans ce projet |
|---|---|
| L'**accueil** reçoit les clients, vend des extras et prend les réservations | Le **lobby** : un seul serveur web pour tout le jeu |
| Chaque réservation obtient **sa propre salle privée** | Chaque réservation obtient **son propre Pod de salle** |
| Quand les clients partent, la salle est nettoyée et fermée | Quand la partie se termine, le Pod de salle est **supprimé** |
| Le **gérant** décide à quel étage il reste une salle libre | **Kubernetes** décide quel ordinateur (nœud) fait tourner la salle |
| Le bâtiment du café | Le **cluster** : trois machines virtuelles qui travaillent ensemble |
| L'adresse inscrite sur l'enseigne | L'**IP LoadBalancer** `192.168.126.100` |

C'est toute l'idée. Tout ce qui suit explique les pièces qui la font fonctionner.

## 2. Programme, processus, serveur, port

- Un **programme** est un fichier sur le disque, par exemple `server/main.py`.
- Un **processus** est un programme en cours d'exécution. Il a de la mémoire, et le système d'exploitation lui attribue un identifiant.
- Un **serveur** est un processus qui attend des requêtes et y répond. Notre serveur de jeu attend les navigateurs.
- Un **port** est une porte numérotée sur un ordinateur. Un ordinateur a de nombreux ports ; un processus écoute sur l'un d'eux.
  Notre serveur écoute sur **8080**. Les navigateurs web utilisent **80** par défaut, c'est pourquoi le Service Kubernetes fait correspondre `80 → 8080`.

> **Dans ce jeu :** `python3 -m server.main` démarre le serveur. `ESCAPE_LISTEN_PORT=8080` choisit le port.

## 3. Machines virtuelles et conteneurs

Les deux permettent d'exécuter un logiciel dans une boîte isolée, mais à des niveaux différents.

```mermaid
flowchart TB
  subgraph VM["Machines virtuelles"]
    direction TB
    H1[Matériel] --> HV[Hyperviseur<br>VMware Workstation]
    HV --> G1[OS invité<br>noyau Debian] --> A1[Application]
    HV --> G2[OS invité<br>noyau Debian] --> A2[Application]
  end
  subgraph CT["Conteneurs"]
    direction TB
    H2[Matériel] --> OS[Un seul noyau<br>Linux]
    OS --> R[Runtime de conteneurs]
    R --> C1[Conteneur<br>application + bibliothèques]
    R --> C2[Conteneur<br>application + bibliothèques]
  end
```

| | Machine virtuelle | Conteneur |
|---|---|---|
| Ce qu'il y a dedans | un système d'exploitation complet avec son propre noyau | seulement l'application et les fichiers dont elle a besoin |
| Démarre en | de quelques dizaines de secondes à quelques minutes | environ une seconde |
| Taille | des gigaoctets | de quelques mégaoctets à quelques centaines de Mo |
| Isolation | très forte (noyau séparé) | suffisante pour la plupart des applications (noyau partagé, séparation par *namespaces* et *cgroups*) |
| Idéal pour | faire tourner des systèmes d'exploitation différents, des labos | empaqueter et lancer de nombreuses copies d'une application |

Deux fonctionnalités de Linux rendent les conteneurs possibles :

- Les **namespaces** donnent à un processus sa propre vue du système : sa propre liste de processus, son propre réseau, ses propres fichiers. Dans la boîte, l'application se croit seule.
- Les **cgroups** (control groups) limitent la quantité de CPU et de mémoire que la boîte peut utiliser.

> **Dans ce jeu :** nous utilisons **les deux**. Trois **VM** (`kube-cp`, `kube-w1`, `kube-w2`) sont les « ordinateurs » du cluster. Sur elles, le lobby et chaque salle tournent sous forme de **conteneurs**. Une salle démarre en environ une seconde, c'est pourquoi chaque réservation peut en obtenir une toute neuve.

## 4. Images, conteneurs et registres

- Une **image** est un paquet en lecture seule : une base de système d'exploitation, Python, notre code, les ressources 3D et la commande de démarrage. Voyez-la comme une **recette congelée + ses ingrédients**.
- Un **conteneur** est une copie en cours d'exécution d'une image. Vous pouvez lancer de nombreux conteneurs à partir d'une seule image, comme on cuit plusieurs gâteaux avec une seule recette.
- Un **registre** est une boutique d'images (Docker Hub, GitHub Container Registry …). `docker.io/library/python:3.13-slim` vient de Docker Hub.
- Un **Dockerfile** (aussi appelé *Containerfile*) est la recette qui construit une image, une couche par étape.

Notre [`Dockerfile`](../../../Dockerfile), étape par étape :

```dockerfile
FROM docker.io/library/python:3.13-slim        # 1. partir d'une petite image Debian + Python
RUN python3 -c "...urlretrieve(.../kubectl)"   # 2. ajouter kubectl, pour que le lobby puisse créer des Pods de salle
WORKDIR /app
COPY server/ data/ ...                         # 3. copier le serveur de jeu et les données des thèmes
RUN python3 scripts/fetch_assets.py            # 4. télécharger les ressources 3D CC0 DANS l'image
COPY web/ /app/web/                            # 5. copier le client navigateur
ENV ESCAPE_LISTEN_PORT=8080 ESCAPE_SAVE_DIR=/save
EXPOSE 8080
CMD ["python3", "-m", "server.main"]           # 6. ce qu'il faut lancer au démarrage d'un conteneur
```

**Couches et cache.** Chaque étape crée une couche. Si une étape et tout ce qui la précède n'ont pas changé, le constructeur réutilise l'ancienne couche. C'est pourquoi le lent téléchargement des ressources (étape 4) vient *avant* `COPY web/` : modifier le JavaScript ne retélécharge pas les ressources.

> **Dans ce jeu :** une seule image, `localhost/escape:0.1.0`, joue **deux rôles**. La variable d'environnement `ESCAPE_MODE` décide : `lobby` (web + boutique + réservation) ou `room` (un thème, une partie).

## 5. Docker, Podman, containerd : qui fait quoi

Beaucoup d'outils ont « conteneur » dans leur description. Ils travaillent à des niveaux différents :

```mermaid
flowchart LR
  U[Vous] --> P[Podman / Docker<br>construire, lancer, enregistrer des images]
  K[kubelet<br>agent de nœud Kubernetes] -->|CRI| CD[containerd<br>conserve et lance les conteneurs]
  CD --> RC[runc<br>démarre le processus Linux]
  P -. podman save → ctr import .-> CD
```

| Outil | Niveau | Utilisé ici pour |
|---|---|---|
| **Docker** | outil de développement : build, run, compose | l'édition autonome (`docker compose up`) |
| **Podman** | compatible Docker, sans démon en arrière-plan, souvent préinstallé sur Linux | construire l'image sur `kube-cp` (`podman build`) |
| **containerd** | le runtime auquel Kubernetes parle sur chaque nœud | faire tourner les Pods du lobby et des salles |
| **ctr** | l'outil en ligne de commande propre à containerd | importer notre image dans containerd |
| **CRI** | Container Runtime Interface : la « prise » entre le kubelet et un runtime | (automatique) |
| **runc** | la plus petite pièce : c'est elle qui démarre réellement le processus Linux isolé | (automatique) |

**Pourquoi `podman save` et `ctr import` ?** D'habitude, on pousse une image vers un registre et chaque nœud la récupère. Nous n'avons pas de registre dans ce labo, donc `scripts/build-and-deploy.sh` le fait à la main :

```bash
podman build -t localhost/escape:0.1.0 .                     # construire
podman save -o /tmp/escape-0.1.0.tar localhost/escape:0.1.0  # image → un seul fichier .tar
ctr -n k8s.io images import /tmp/escape-0.1.0.tar            # .tar → containerd (namespace k8s.io = celui qu'utilise Kubernetes)
scp /tmp/escape-0.1.0.tar root@kube-w1:/tmp/ && ssh root@kube-w1 ctr -n k8s.io images import ...   # pareil sur chaque worker
```

Comme l'image est déjà sur le nœud, les Pods utilisent `imagePullPolicy: Never` : « n'essaie pas de la télécharger ».

> **Dans ce jeu :** un nœud qui possède l'image reçoit le label `escape.io/image=ready`. Les Pods de salle ne sont placés que sur les nœuds qui portent ce label ([section 10](#10-choisir-un-nœud--labels-sélecteurs-affinité-taints)).

## 6. Pourquoi Kubernetes ?

Docker seul fait tourner des conteneurs sur **un seul** ordinateur. Dès que vous avez plusieurs ordinateurs et beaucoup de conteneurs, quelqu'un doit répondre à des questions comme :

- Quel ordinateur a de la place pour le prochain conteneur ?
- Un conteneur a planté : qui le redémarre ?
- Les conteneurs vont et viennent avec de nouvelles adresses IP : comment les utilisateurs les trouvent-ils ?
- Qui a le droit de créer ou de supprimer des conteneurs ?

**Kubernetes** (souvent écrit **K8s** : K, 8 lettres, s) répond à ces questions. Vous lui dites **ce que vous voulez** (« un lobby, joignable à cette IP »), et il continue de travailler jusqu'à ce que la réalité corresponde. On appelle cela la gestion par **état désiré** ou **déclarative**.

```mermaid
flowchart LR
  D[État désiré<br>le YAML que vous avez écrit] --> C{Contrôleur<br>compare}
  A[État réel<br>ce qui tourne] --> C
  C -->|différent ?| F[Corriger :<br>démarrer, arrêter, déplacer]
  F --> A
```

Cette boucle ne s'arrête jamais. Supprimez le Pod du lobby à la main, et le contrôleur de Deployment en crée un nouveau quelques secondes plus tard.

## 7. Les composants d'un cluster Kubernetes

Un **cluster** est un groupe de machines (**nœuds**). Un ou plusieurs forment le **plan de contrôle** (le cerveau) ; les autres sont des **workers** (les mains).

```mermaid
flowchart TB
  subgraph CP["kube-cp — plan de contrôle (192.168.126.10)"]
    API[kube-apiserver<br>porte d'entrée de toute requête]
    ETCD[(etcd<br>la base de données de l'état désiré)]
    SCH[kube-scheduler<br>choisit un nœud pour les nouveaux Pods]
    CM[controller-manager<br>les boucles de correction]
    API <--> ETCD
    SCH --> API
    CM --> API
  end
  subgraph W1["kube-w1 — worker (.11)"]
    K1[kubelet] --> C1[containerd]
    P1[kube-proxy]
  end
  subgraph W2["kube-w2 — worker (.12)"]
    K2[kubelet] --> C2[containerd]
    P2[kube-proxy]
  end
  K1 --> API
  K2 --> API
  U[kubectl] --> API
```

| Composant | Tourne sur | Rôle |
|---|---|---|
| **kube-apiserver** | plan de contrôle | La seule porte d'entrée du cluster. `kubectl`, les kubelets et les contrôleurs lui parlent tous |
| **etcd** | plan de contrôle | Petite base de données clé-valeur fiable qui stocke chaque objet |
| **kube-scheduler** | plan de contrôle | Regarde les nouveaux Pods sans nœud et choisit le meilleur nœud |
| **kube-controller-manager** | plan de contrôle | Fait tourner les contrôleurs (Deployment, ReplicaSet, Node …) qui maintiennent désiré = réel |
| **kubelet** | chaque nœud | L'agent du nœud. Reçoit les Pods de son nœud et demande à containerd de les lancer |
| **kube-proxy** | chaque nœud | Programme les règles réseau pour que les IP des Services atteignent les bons Pods |
| **runtime de conteneurs** | chaque nœud | containerd dans notre cas |
| **plugin CNI** | chaque nœud | Donne des adresses IP aux Pods et les connecte (Calico) |

Les outils que vous taperez :

- **kubeadm** construit le cluster : `kubeadm init` sur le plan de contrôle, `kubeadm join` sur les workers.
- **kubectl** est la télécommande : `kubectl get pods`, `kubectl apply -f`, `kubectl logs`.
- **kubeconfig** (`~/.kube/config`) est le fichier qui indique à kubectl où se trouve le serveur d'API et qui vous êtes. Ici, il n'existe que sur `kube-cp`, c'est pourquoi `kubectl` échoue sur un worker ([08 · Dépannage](../../08-Troubleshooting/README/README.fr.md)).

> **Dans ce jeu :** le cluster est construit par les scripts de [`cluster/`](../../../cluster/) : Debian 13, Kubernetes 1.34, containerd, Calico, MetalLB.

## 8. Décrire ce que vous voulez : YAML et `kubectl apply`

Les objets Kubernetes s'écrivent en **YAML** : du texte `clé: valeur` indenté. Chaque objet a les mêmes quatre parties :

```yaml
apiVersion: apps/v1          # quelle version d'API définit ce type
kind: Deployment             # quel type d'objet
metadata:                    # nom, namespace, labels
  name: escape-lobby
  namespace: escape-system
spec:                        # ce que vous voulez (état désiré)
  replicas: 1
  ...
```

`kubectl apply -f k8s/escape.yaml` envoie tout le fichier au serveur d'API. Le relancer est sans danger : Kubernetes ne modifie que ce qui diffère. Plusieurs objets peuvent cohabiter dans un même fichier, séparés par `---`.

> **Dans ce jeu :** tout ce qui est permanent se trouve dans un seul fichier, [`k8s/escape.yaml`](../../../k8s/escape.yaml). Les Pods de salle ne sont **pas** dans ce fichier : le lobby les crée à la volée depuis Python (`server/sessions.py`, `_pod_manifest`).

## 9. Les objets Kubernetes utilisés par ce jeu

### Namespace : des dossiers pour les objets

Un **Namespace** regroupe des objets et permet de définir des permissions par groupe. Les noms n'ont besoin d'être uniques qu'à l'intérieur d'un namespace.

> **Dans ce jeu :** `escape-system` contient le lobby ; `escape-rooms` contient les Pods de salle. Nettoyer toutes les salles tient en une commande : `kubectl -n escape-rooms delete pod -l app=escape-room`.

### Pod : la plus petite chose que Kubernetes fait tourner

Un **Pod** est un ou plusieurs conteneurs qui partagent une adresse IP et tournent sur le même nœud. En général : un Pod = un conteneur.

- Les Pods sont **jetables**. Quand un Pod meurt, il n'est pas réparé ; on en crée un nouveau.
- Chaque Pod reçoit sa propre adresse IP du CNI (par ex. `10.244.1.23`).

> **Dans ce jeu :** chaque réservation crée un Pod nommé par exemple `room-tower-3fa9c1`. Il a `restartPolicy: Never` (une partie terminée ne doit pas redémarrer) et `activeDeadlineSeconds` = limite de temps + 30 minutes, si bien qu'une salle oubliée se supprime d'elle-même.

### Deployment : « garde N copies de ce Pod en marche »

Un **Deployment** gère un **ReplicaSet**, qui maintient en vie le nombre demandé de copies du Pod (**replicas**) et les remplace lors des mises à jour.

> **Dans ce jeu :** `escape-lobby` a `replicas: 1` et `strategy: Recreate`. Une seule copie, car les parties en cours sont gardées dans la mémoire du lobby ; *Recreate* arrête l'ancien lobby avant de démarrer le nouveau, pour que deux lobbies ne se disputent jamais les mêmes fichiers de sauvegarde.

### Service : un nom et une adresse stables

Les IP de Pod changent à chaque fois qu'un Pod est recréé. Un **Service** donne à un groupe de Pods (choisis par **labels**) une adresse stable unique et leur répartit le trafic.

| Type | Joignable depuis | Usage typique |
|---|---|---|
| `ClusterIP` (par défaut) | l'intérieur du cluster uniquement | de Pod à Pod |
| `NodePort` | `<IP de n'importe quel nœud>:30000–32767` | tests rapides |
| `LoadBalancer` | une vraie IP externe | utilisateurs hors du cluster |

> **Dans ce jeu :** le Service `escape` est de `type: LoadBalancer`, sélectionne les Pods avec `app: escape-lobby` et fait correspondre le port **80 → 8080**. MetalLB lui attribue `192.168.126.100`. Les Pods de salle n'ont **pas** de Service : seul le lobby leur parle, directement par l'IP du Pod.

### ConfigMap : des réglages et des fichiers sous forme d'objet

Une **ConfigMap** stocke du texte (réglages, petits fichiers) et peut être montée dans un Pod sous forme de fichiers.

> **Dans ce jeu :** la ConfigMap facultative `escape-custom-themes` est montée sur `/extra-themes`. Placez-y votre propre JSON de thème et il apparaît dans le lobby ([06 · Configuration → Thèmes personnalisés](../../06-Configuration/05-Custom-Themes/README/README.fr.md)).

### ServiceAccount, Role, RoleBinding : voir la [section 14](#14-permissions--serviceaccount-et-rbac).

## 10. Choisir un nœud : labels, sélecteurs, affinité, taints

Les **labels** sont des étiquettes `clé=valeur` posées sur n'importe quel objet. Les **sélecteurs** trouvent des objets par label.

```bash
kubectl label node kube-w1 escape.io/image=ready
kubectl get nodes -L escape.io/image          # afficher ce label sous forme de colonne
kubectl get pods -l app=escape-room           # sélectionner par label
```

Les moyens d'influencer l'endroit où tourne un Pod, du plus simple au plus souple :

| Outil | Signification | Dans ce jeu |
|---|---|---|
| `nodeSelector` | « seulement les nœuds qui ont exactement ce label » | le lobby : `kubernetes.io/hostname: kube-cp` (les sauvegardes vivent sur ce nœud) |
| **affinité de nœud** (obligatoire) | pareil, mais avec des opérateurs comme `In`, `NotIn`, `Exists` | Pods de salle : uniquement les nœuds où `escape.io/image` vaut `ready` |
| **anti-affinité de Pod** (préférée) | « essaie de ne pas me placer à côté de Pods comme ceux-ci » | les Pods de salle préfèrent les nœuds qui ont moins de salles (`weight: 50`), donc les salles se répartissent |
| **taint** (sur un nœud) | « éloigne les Pods sauf s'ils tolèrent ceci » | le plan de contrôle a `node-role.kubernetes.io/control-plane:NoSchedule` |
| **toleration** (sur un Pod) | « j'accepte ce taint » | les Pods du lobby et des salles le tolèrent, donc ils *peuvent* tourner sur `kube-cp` |

Les règles *obligatoires* doivent être respectées, sinon le Pod reste `Pending`. Les règles *préférées* sont des souhaits avec un poids.

## 11. Santé et ressources : sondes, requests, limits

Les **sondes** (probes) permettent au kubelet de vérifier un conteneur :

| Sonde | Question | En cas d'échec |
|---|---|---|
| `readinessProbe` | « Es-tu prêt à recevoir du trafic ? » | retiré du Service jusqu'à ce qu'il soit prêt |
| `livenessProbe` | « Es-tu toujours en vie ? » | conteneur redémarré |
| `startupProbe` | « As-tu fini de démarrer ? » | (non utilisée ici) |

> **Dans ce jeu :** le lobby répond à `GET /api/health` ; les Pods de salle répondent à `GET /room/health` chaque seconde. Le lobby attend avec `kubectl wait --for=condition=Ready` avant d'envoyer le joueur : la salle est donc prête au moment où l'écran apparaît en fondu.

Les **requests et limits** décrivent le CPU et la mémoire :

- **request** = ce qui est garanti au Pod. Le scheduler ne place un Pod que là où ses requests tiennent.
- **limit** = le maximum. Utiliser plus de mémoire que la limite tue le conteneur (**OOMKilled**).
- Le CPU se compte en **millicores** : `1000m` = un cœur de CPU, `20m` = 2 % d'un cœur.

| Pod | Request CPU | Request mémoire | Limit mémoire |
|---|---|---|---|
| lobby | 100m | 96 Mi | 384 Mi |
| chaque salle | 20m | 32 Mi | 128 Mi |

Une salle est minuscule parce qu'elle ne fait que vérifier les règles ; tout le rendu 3D se fait dans le navigateur du joueur.

## 12. Réseau : IP de Pod, CNI, Services, LoadBalancer

Trois plages d'adresses différentes existent dans ce labo. Bien les distinguer est l'idée réseau la plus importante ici :

| Plage | Qui l'utilise | Exemple |
|---|---|---|
| `192.168.126.0/24` | les VM sur le réseau NAT de VMware (**VMnet8**) | `kube-cp` = `.10`, jeu = `.100` |
| `10.244.0.0/16` | les **IP de Pod**, attribuées par Calico | `10.244.1.23` |
| `10.96.0.0/12` | les **ClusterIP des Services**, virtuelles | `10.96.0.10` (DNS) |

**CNI et Calico.** Kubernetes ne connecte pas les Pods lui-même. Un **plugin CNI** (Container Network Interface) donne une IP à chaque Pod et achemine le trafic entre les nœuds. Nous utilisons **Calico**. Tant qu'aucun CNI n'est installé, chaque nœud est `NotReady`.

> [!IMPORTANT]
> La plage de Pods par défaut de Calico est `192.168.0.0/16`, qui **contient** notre réseau de VM `192.168.126.0/24`. Deux réseaux qui revendiquent les mêmes adresses cassent le routage. C'est pourquoi `cluster/04-calico/prepare-calico.sh` la réécrit en `10.244.0.0/16`, le même `podSubnet` que celui donné à `kubeadm init`.

**kube-proxy** transforme l'IP virtuelle d'un Service en vraies IP de Pod grâce à des règles iptables sur chaque nœud.

**LoadBalancer et MetalLB.** Dans un cloud (AWS, GCP …), `type: LoadBalancer` demande une IP publique au cloud. Sur nos propres VM, il n'y a pas de cloud, donc le Service resterait `<pending>` pour toujours. **MetalLB** comble ce manque :

1. Vous donnez à MetalLB un **pool** d'adresses libres sur le réseau des VM : `192.168.126.100–120`.
2. Quand un Service LoadBalancer apparaît, MetalLB choisit une adresse dans le pool.
3. En **mode L2**, un nœud répond aux requêtes **ARP** pour cette adresse (« `192.168.126.100`, c'est moi ! »), si bien que le trafic de votre navigateur Windows atteint le cluster.

```mermaid
sequenceDiagram
  participant B as Navigateur sous Windows
  participant N as Un nœud (speaker MetalLB)
  participant S as Service escape
  participant L as Pod du lobby 10.244.x.x:8080
  participant R as Pod de salle 10.244.y.y:8080
  B->>N: ARP : qui a 192.168.126.100 ?
  N-->>B: moi (MAC de ce nœud)
  B->>N: GET http://192.168.126.100/
  N->>S: règles kube-proxy
  S->>L: port 80 → 8080
  B->>L: POST /api/run/unlock (essayer un cadenas)
  L->>R: POST http://10.244.y.y:8080/room/unlock
  R-->>L: résultat
  L-->>B: résultat
```

**Liens de Service.** Par défaut, Kubernetes injecte chaque Service du namespace dans chaque conteneur sous forme de variables d'environnement comme `ESCAPE_PORT=tcp://10.96.x.x:80`. Notre application lit aussi des variables `ESCAPE_*`, donc un Service nommé `escape` la cassait. Tous nos Pods définissent `enableServiceLinks: false` ([08 · Dépannage](../../08-Troubleshooting/README/README.fr.md)).

## 13. Stockage : où vivent les sauvegardes

Les fichiers écrits dans un conteneur disparaissent avec lui. Pour conserver des données, on monte un **volume**.

| Type de volume | Signification | Dans ce jeu |
|---|---|---|
| `hostPath` | un dossier sur le nœud lui-même | `/var/lib/escape` sur `kube-cp` → `/save` dans le lobby (profils des joueurs) |
| `configMap` | des fichiers issus d'une ConfigMap | thèmes personnalisés dans `/extra-themes` |
| `persistentVolumeClaim` | du stockage fourni par un système de stockage | (non utilisé : un dossier sur un seul nœud suffit pour un labo) |

Comme `hostPath` est lié à un seul nœud, le lobby est épinglé sur `kube-cp` avec `nodeSelector`. Les Pods de salle ne gardent **aucun fichier** : quand une partie se termine, le lobby écrit le résultat dans le profil du joueur.

## 14. Permissions : ServiceAccount et RBAC

Un Pod qui parle au serveur d'API a besoin d'une identité et de permissions.

- Un **ServiceAccount** est une identité pour les Pods. Son jeton est monté automatiquement dans le Pod, et `kubectl` à l'intérieur du Pod l'utilise.
- Le **RBAC** (Role-Based Access Control) dit ce qu'une identité a le droit de faire :
  - un **Role** liste les `verbs` autorisés sur des `resources` à l'intérieur d'**un seul namespace** ;
  - un **RoleBinding** attribue ce Role à un ServiceAccount (ou à un utilisateur).

> **Dans ce jeu :** le ServiceAccount `escape-game` (dans `escape-system`) est lié au Role `escape-room-manager` dans `escape-rooms`, qui n'autorise que `create, get, list, watch, delete, patch` sur `pods`. Le lobby ne peut toucher à rien d'autre : ni aux Services, ni aux Secrets, ni aux autres namespaces. C'est le **principe du moindre privilège**.

```bash
kubectl auth can-i create pods -n escape-rooms --as=system:serviceaccount:escape-system:escape-game   # yes
kubectl auth can-i delete pods -n kube-system  --as=system:serviceaccount:escape-system:escape-game   # no
```

## 15. Tout sur une seule carte

```mermaid
flowchart TB
  subgraph NET["NAT VMware · 192.168.126.0/24"]
    WIN[Navigateur Windows]
    subgraph CL["Cluster Kubernetes"]
      MLB[[MetalLB<br>192.168.126.100]]
      subgraph SYS["namespace escape-system"]
        SVC[Service escape<br>LoadBalancer 80→8080]
        DEP[Deployment escape-lobby<br>replicas 1]
        LOB[Pod lobby<br>ServiceAccount escape-game]
        HP[(hostPath<br>/var/lib/escape)]
        CMAP[(ConfigMap<br>escape-custom-themes)]
      end
      subgraph RMS["namespace escape-rooms"]
        R1[Pod room-tower-…]
        R2[Pod room-rose-…]
      end
      RB{{Role + RoleBinding<br>pods uniquement}}
      API[kube-apiserver]
    end
  end
  WIN --> MLB --> SVC --> LOB
  DEP --> LOB
  LOB --- HP
  LOB --- CMAP
  LOB -- kubectl apply/delete --> API
  RB -. autorise .-> LOB
  API --> R1
  API --> R2
  LOB -- /api/run/* → /room/* --> R1
  LOB -- /api/run/* → /room/* --> R2
```

| Concept | Fichier | À chercher |
|---|---|---|
| Image, couches | [`Dockerfile`](../../../Dockerfile) | `FROM`, `RUN fetch_assets.py`, `CMD` |
| Namespaces, RBAC, Deployment, Service | [`k8s/escape.yaml`](../../../k8s/escape.yaml) | lignes `kind:` |
| Spécification du Pod de salle (affinité, sonde, limits, échéance) | [`server/sessions.py`](../../../server/sessions.py) | `_pod_manifest` |
| Créer / attendre / supprimer les Pods de salle | [`server/sessions.py`](../../../server/sessions.py) | `_start_pod`, `end_session` |
| Construire → importer → étiqueter → déployer | [`scripts/build-and-deploy.sh`](../../../scripts/build-and-deploy.sh) | `[1/6]` … `[6/6]` |
| Construction du cluster | [`cluster/`](../../../cluster/) | `01-node-prep` … `06-test` |

## 16. Glossaire

| Mot | Sens en bref |
|---|---|
| **Cluster** | des machines que Kubernetes gère comme une seule |
| **Nœud (Node)** | une machine du cluster (ici : une VM) |
| **Plan de contrôle (Control plane)** | les nœuds qui font tourner le serveur d'API, etcd, le scheduler et les contrôleurs |
| **Worker** | un nœud qui fait tourner les Pods applicatifs |
| **Pod** | la plus petite unité que Kubernetes fait tourner : un ou plusieurs conteneurs avec une seule IP |
| **Deployment / ReplicaSet** | maintient N copies d'un Pod en marche et les met à jour |
| **Service** | adresse stable placée devant un groupe de Pods |
| **Namespace** | un dossier pour les objets |
| **Label / sélecteur** | étiquette sur un objet / requête par étiquette |
| **Taint / toleration** | marque « restez à l'écart » sur un nœud / permission de l'ignorer |
| **Affinité** | règles indiquant où un Pod préfère ou doit tourner |
| **Sonde (Probe)** | vérification de santé effectuée par le kubelet |
| **CNI** | plugin qui donne des adresses réseau aux Pods (Calico) |
| **MetalLB** | donne une vraie IP aux Services LoadBalancer sur des clusters bare-metal ou de VM |
| **ARP** | la question « qui a cette IP ? » sur un réseau local |
| **RBAC** | les règles qui disent qui peut faire quoi |
| **kubeadm / kubectl / kubelet** | construit le cluster / télécommande / agent de nœud |
| **containerd / ctr** | runtime de conteneurs sur chaque nœud / son outil en ligne de commande |
| **OOMKilled** | conteneur arrêté parce qu'il a utilisé plus de mémoire que sa limite |
| **État désiré** | ce que vous avez déclaré en YAML ; Kubernetes maintient la réalité en accord avec lui |

## 17. Pour aller plus loin

- Documentation Kubernetes — Concepts : https://kubernetes.io/docs/concepts/
- kubeadm : https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/
- Calico : https://docs.tigera.io/calico/latest/about/
- MetalLB — concepts et mode L2 : https://metallb.universe.tf/concepts/
- containerd : https://containerd.io/docs/
- Podman : https://docs.podman.io/

---

Suivant : [05 · Architecture →](../../05-Architecture/README/README.fr.md)
