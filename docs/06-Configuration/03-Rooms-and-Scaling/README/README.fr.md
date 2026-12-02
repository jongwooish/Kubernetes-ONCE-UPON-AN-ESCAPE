# 06-3 · Salles et mise à l'échelle

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | **Français**

[← 06-2 · Déployer le jeu](../../02-Deploy-Game/README/README.fr.md) · Suivant : [06-4 · Docker et autonome →](../../04-Docker-Standalone/README/README.fr.md)

La partie amusante de l'édition Kubernetes : chaque réservation est un vrai Pod. Cette page montre comment les observer, où ils atterrissent, comment changer les limites et comment tester à plusieurs joueurs.

## Sommaire

- [Regarder naître un Pod de salle](#regarder-naître-un-pod-de-salle)
- [Où tournent les salles ?](#où-tournent-les-salles-)
- [Combien de salles peuvent tenir ?](#combien-de-salles-peuvent-tenir-)
- [Changer la limite de salles](#changer-la-limite-de-salles)
- [Des salles sans Pods](#des-salles-sans-pods)
- [Tester à plusieurs joueurs](#tester-à-plusieurs-joueurs)
- [Retirer un worker pour maintenance](#retirer-un-worker-pour-maintenance)
- [Ajouter un worker](#ajouter-un-worker)
- [Nettoyer les salles](#nettoyer-les-salles)

## Regarder naître un Pod de salle

Ouvrez deux fenêtres SSH vers `kube-cp`.

```bash
# fenêtre 1
kubectl -n escape-rooms get pods -o wide -w
# fenêtre 2
kubectl -n escape-system logs deploy/escape-lobby -f
```

Réservez maintenant *The Girl in the High Tower* (la jeune fille de la haute tour) dans le navigateur. Dans la fenêtre 1 :

```text
NAME                 READY   STATUS              NODE
room-tower-3fa9c1    0/1     Pending             <none>
room-tower-3fa9c1    0/1     ContainerCreating   kube-w2
room-tower-3fa9c1    1/1     Running             kube-w2       ← le navigateur apparaît en fondu à ce moment
...
room-tower-3fa9c1    1/1     Terminating         kube-w2       ← vous vous êtes échappé ou vous êtes parti
```

Regardez à l'intérieur d'un Pod de salle :

```bash
kubectl -n escape-rooms get pod room-tower-3fa9c1 -o yaml | less     # la spec générée par le lobby
kubectl -n escape-rooms get pods -L theme,player                     # labels : theme, player (haché)
kubectl -n escape-rooms logs room-tower-3fa9c1
```

## Où tournent les salles ?

Le lobby construit chaque Pod de salle avec ces règles de placement (`server/sessions.py`, `_pod_manifest`) :

| Règle | Effet |
|---|---|
| affinité de nœud **obligatoire** : `escape.io/image In [ready]` | uniquement les nœuds qui possèdent l'image |
| anti-affinité de Pod **préférée** (poids 50) sur `kubernetes.io/hostname` | répartir les salles entre les nœuds quand c'est possible |
| toleration pour `node-role.kubernetes.io/control-plane` | `kube-cp` peut aussi accueillir des salles |

```bash
kubectl get nodes -L escape.io/image
kubectl -n escape-rooms get pods -o wide        # colonne NODE
```

Vous voulez des salles **uniquement sur les workers** ? Retirez le label du plan de contrôle :

```bash
kubectl label node kube-cp escape.io/image-
```

(Le lobby lui-même reste sur `kube-cp` à cause de son propre `nodeSelector`.)

## Combien de salles peuvent tenir ?

Chaque salle demande **20m de CPU** et **32 Mi** de mémoire (limite 128 Mi). Le scheduler ne vérifie que les requests :

| Nœud | Allocatable (exemple) | Salles selon le CPU | Salles selon la mémoire |
|---|---|---|---|
| worker 2 vCPU, 4 Go | ~1900m, ~3.5 Gi | ~90 | ~100 |

En pratique, la limite du lobby (`ESCAPE_MAX_ROOMS`, **12** par défaut) est atteinte bien avant.

```bash
kubectl describe node kube-w1 | sed -n '/Allocated resources/,/Events/p'
kubectl top pods -n escape-rooms          # nécessite metrics-server (non installé par défaut)
```

## Changer la limite de salles

```bash
kubectl -n escape-system set env deployment/escape-lobby ESCAPE_MAX_ROOMS=30
kubectl -n escape-system rollout status deployment/escape-lobby
```

Ou modifiez `k8s/escape.yaml` puis faites `kubectl apply -f k8s/escape.yaml`, pour que le changement survive au prochain déploiement.

> [!WARNING]
> Changer une variable d'environnement **redémarre le lobby**. Les parties en cours sont gardées dans la mémoire du lobby, elles se terminent donc. Faites-le quand personne ne joue, puis supprimez les salles restantes : `kubectl -n escape-rooms delete pod -l app=escape-room`.

Quand la limite est atteinte, les nouvelles réservations **fonctionnent toujours** : elles tournent dans le processus du lobby au lieu d'un Pod (le Tableau des salles les affiche comme `(local)`). Personne n'est refusé.

## Des salles sans Pods

```bash
kubectl -n escape-system set env deployment/escape-lobby ESCAPE_SESSION_PODS=0
```

Toutes les salles tournent désormais dans le lobby, comme dans l'édition autonome. Remettez `1` pour réutiliser les Pods. C'est pratique pour comparer : le même jeu, avec et sans Pods par joueur.

## Tester à plusieurs joueurs

Vous pouvez être plusieurs joueurs sur un seul PC :

1. Ouvrez `http://192.168.126.100/` dans une fenêtre normale et connectez-vous en tant que `alice`.
2. Ouvrez une **fenêtre de navigation privée** (ou un autre navigateur) et connectez-vous en tant que `bob`.
3. `alice` réserve un thème ; notez le **Code** en haut à droite.
4. `bob` : *Hall → Thèmes → Rejoindre un ami* → code → **Rejoindre**.

Un **seul** Pod de salle existe pour le groupe :

```bash
kubectl -n escape-rooms get pods      # un Pod, deux joueurs
```

Ouvrez un cadenas en tant que `alice` : `bob` le voit en environ 0,3 seconde. Partez en tant que `bob` : le Pod continue de tourner pour `alice`. Partez en tant que `alice` : le Pod est supprimé.

Pour plusieurs salles *séparées*, utilisez d'autres fenêtres privées avec des pseudos différents et réservez sans code. Regardez-les se répartir entre les nœuds.

## Retirer un worker pour maintenance

```bash
kubectl cordon kube-w1                 # plus de nouveaux Pods ici
kubectl label node kube-w1 escape.io/image-
# … attendre que les parties en cours sur kube-w1 se terminent, ou :
kubectl -n escape-rooms delete pod --field-selector spec.nodeName=kube-w1
# … maintenance …
kubectl uncordon kube-w1
kubectl label node kube-w1 escape.io/image=ready
```

Les Pods de salle utilisent `restartPolicy: Never` et ne sont pas gérés par un Deployment : un Pod de salle supprimé n'est **pas recréé**, et cette partie se termine. C'est voulu : une salle appartient à une seule réservation.

## Ajouter un worker

1. Créez une quatrième VM (`kube-w3`, par ex. `192.168.126.13`) et ajoutez-la à `cluster/01-node-prep/hosts.add` sur chaque nœud.
2. Exécutez les parties 1 à 3 de [06-1 · Mise en place du cluster](../../01-Cluster-Setup/README/README.fr.md) sur cette VM, puis `kubeadm join`.
3. Relancez `bash scripts/build-and-deploy.sh` : il copie l'image sur **chaque** nœud de `kubectl get nodes` et pose le label.

## Nettoyer les salles

```bash
kubectl -n escape-rooms get pods
kubectl -n escape-rooms delete pod -l app=escape-room          # toutes les salles (les parties en cours se terminent)
kubectl -n escape-rooms delete pod --field-selector=status.phase=Failed
```

Vous en aurez rarement besoin : les salles sont supprimées à la fin d'une partie, le reaper du lobby supprime les sessions abandonnées, et chaque Pod de salle a `activeDeadlineSeconds` = limite de temps + 30 minutes comme ultime filet de sécurité. Détails : [07 · Sessions](../../../07-Sessions/README/README.fr.md).

---

Suivant : [06-4 · Docker et autonome →](../../04-Docker-Standalone/README/README.fr.md)
