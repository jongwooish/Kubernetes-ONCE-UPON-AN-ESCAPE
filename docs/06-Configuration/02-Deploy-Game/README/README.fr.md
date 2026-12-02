# 06-2 · Déployer le jeu

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | **Français**

[← 06-1 · Mise en place du cluster](../../01-Cluster-Setup/README/README.fr.md) · Suivant : [06-3 · Salles et mise à l'échelle →](../../03-Rooms-and-Scaling/README/README.fr.md)

Construisez l'image du jeu sur `kube-cp`, placez-la sur chaque nœud et déployez le lobby. Un seul script fait tout : [`scripts/build-and-deploy.sh`](../../../../scripts/build-and-deploy.sh).

## Sommaire

- [Avant de commencer](#avant-de-commencer)
- [Facultatif : clés SSH vers les workers](#facultatif--clés-ssh-vers-les-workers)
- [Lancer le script de déploiement](#lancer-le-script-de-déploiement)
- [Ce que fait chaque étape](#ce-que-fait-chaque-étape)
- [Ouvrir le jeu](#ouvrir-le-jeu)
- [Vérifier que tout est en bonne santé](#vérifier-que-tout-est-en-bonne-santé)
- [Mettre à jour après une modification du code](#mettre-à-jour-après-une-modification-du-code)
- [Désinstaller](#désinstaller)

## Avant de commencer

- [06-1 · Mise en place du cluster](../../01-Cluster-Setup/README/README.fr.md) est terminé : 3 nœuds `Ready`, MetalLB en marche, l'application de test **supprimée**.
- Vous êtes `root` sur `kube-cp`, dans le dossier décompressé `~/once-upon-an-escape`.
- `k8s/escape.yaml` utilise **votre** IP si votre sous-réseau n'est pas `192.168.126.0/24` ([comment](../../01-Cluster-Setup/README/README.fr.md#vérifiez-dabord-votre-sous-réseau)).
- **Podman** est installé sur `kube-cp` (`apt-get install -y podman`). Kubernetes lui-même n'a pas besoin de Podman ; nous ne l'utilisons que pour construire l'image.

## Facultatif : clés SSH vers les workers

Pour que les Pods de salle puissent tourner sur les workers, le script copie l'image sur chaque worker avec `scp` et `ssh` en root. Sans clés, il demande deux fois le mot de passe de chaque worker. Configurez les clés une fois pour l'éviter :

```bash
ssh-keygen -t ed25519 -N '' -f ~/.ssh/id_ed25519      # à sauter si vous avez déjà une clé
ssh-copy-id root@192.168.126.11
ssh-copy-id root@192.168.126.12
```

Vous ne voulez pas toucher aux workers ? Utilisez `DISTRIBUTE=0` ci-dessous : chaque Pod de salle tournera alors sur `kube-cp`.

## Lancer le script de déploiement

```bash
cd ~/once-upon-an-escape
sed -i 's/\r$//' scripts/*.sh           # seulement si les fichiers sont passés par Windows
bash scripts/build-and-deploy.sh         # salles sur tous les nœuds
# ou
DISTRIBUTE=0 bash scripts/build-and-deploy.sh   # salles uniquement sur kube-cp, pas de SSH vers les workers
```

La première construction prend plusieurs minutes, car elle télécharge Python, kubectl et les ressources 3D. Les suivantes réutilisent le cache.

<img src="../images/build-image.png" width="760" alt="podman build et import dans containerd">

*(Capture d'une ancienne construction sans l'étape des ressources ; la vôtre a quelques lignes `STEP` de plus.)*

## Ce que fait chaque étape

| Étape | Commande (simplifiée) | Pourquoi |
|---|---|---|
| **1/6** Construire | `podman build -t localhost/escape:0.1.0 .` | Créer l'image à partir du [`Dockerfile`](../../../../Dockerfile) |
| **2/6** Importer | `podman save` → `ctr -n k8s.io images import` → `kubectl label node kube-cp escape.io/image=ready` | Kubernetes utilise containerd, pas Podman. Placer l'image dans le namespace `k8s.io` de containerd et marquer ce nœud comme « possède l'image » |
| **3/6** Distribuer | `scp` du `.tar` vers chaque worker → `ctr images import` → poser le label sur le worker | Les Pods de salle ne peuvent démarrer que là où l'image existe (`imagePullPolicy: Never`). Un worker en échec voit son label **retiré**, donc aucune salle n'y est jamais planifiée |
| **4/6** Supprimer l'ancien | `kubectl delete namespace orbit-system --ignore-not-found` | Nettoyage lié à l'ancien nom du projet ; sans effet s'il n'existe pas |
| **5/6** Déployer | `kubectl apply -f k8s/escape.yaml`, redémarrer le lobby, supprimer les anciens Pods de salle | Créer / mettre à jour les namespaces, le RBAC, le Deployment et le Service ; repartir à neuf avec la nouvelle image |
| **6/6** Attendre | `kubectl rollout status deployment/escape-lobby` | Attendre que la readiness probe du lobby réussisse, puis afficher les Pods, le Service et l'URL |

À la fin, vous voyez le lobby en `Running` et le Service avec `EXTERNAL-IP 192.168.126.100` :

<img src="../images/deploy-done.png" width="760" alt="Déploiement terminé : lobby Running, IP LoadBalancer">

## Ouvrir le jeu

Sur votre PC Windows, ouvrez **http://192.168.126.100/** (ou votre adresse MetalLB). Connectez-vous avec un pseudo et réservez un thème.

Surveillez le journal du lobby et les Pods de salle pendant que vous jouez :

```bash
kubectl -n escape-system logs deploy/escape-lobby -f       # le lobby
kubectl -n escape-rooms get pods -o wide -w                # les Pods de salle apparaissent et disparaissent
```

<img src="../images/lobby-log.png" width="620" alt="Journal du lobby et surveillance des Pods de salle">

Le lobby a aussi son propre **Tableau des salles** : *Hall → Tableau des salles* liste chaque salle en cours, son nœud et l'IP de son Pod.

## Vérifier que tout est en bonne santé

```bash
kubectl get nodes -L escape.io/image                       # quels nœuds possèdent l'image
kubectl -n escape-system get deploy,pods,svc -o wide
kubectl -n escape-rooms get pods -o wide
curl -s http://192.168.126.100/api/health                  # {"ok": true, "version": "0.1.0"}
kubectl auth can-i create pods -n escape-rooms --as=system:serviceaccount:escape-system:escape-game   # yes
```

| Vous voyez | Signification |
|---|---|
| Service `EXTERNAL-IP <pending>` | MetalLB n'a plus d'adresse libre : vérifiez le pool et que l'application de test est bien supprimée |
| Lobby `ErrImageNeverPull` | l'image n'est pas dans containerd sur `kube-cp` : relancez le script, vérifiez l'étape 2 |
| Lobby `CrashLoopBackOff` avec `ValueError … ESCAPE_` | un ancien manifeste sans `enableServiceLinks: false` : [08 · Dépannage](../../../08-Troubleshooting/README/README.fr.md) |
| Pod de salle `Pending` | aucun nœud n'a `escape.io/image=ready`, ou le nœud est plein : `kubectl -n escape-rooms describe pod <name>` |

## Mettre à jour après une modification du code

Modifiez les fichiers dans `~/once-upon-an-escape`, puis relancez le même script. Le tag de l'image reste `0.1.0`, donc le script redémarre le lobby et supprime les anciens Pods de salle pour s'assurer que la nouvelle image est utilisée.

Les sauvegardes sont conservées, car elles vivent sur `kube-cp` dans `/var/lib/escape`.

## Désinstaller

```bash
kubectl delete -f k8s/escape.yaml                # namespaces, RBAC, Deployment, Service (et tous les Pods de salle)
rm -rf /var/lib/escape                           # profils des joueurs — seulement si vous voulez les effacer
ctr -n k8s.io images rm localhost/escape:0.1.0   # sur chaque nœud qui possède l'image
kubectl label node --all escape.io/image-
```

---

Suivant : [06-3 · Salles et mise à l'échelle →](../../03-Rooms-and-Scaling/README/README.fr.md)
