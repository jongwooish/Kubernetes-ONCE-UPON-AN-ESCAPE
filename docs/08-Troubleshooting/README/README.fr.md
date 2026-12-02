# 08 · Dépannage

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | [简体中文](README.zh-CN.md) | [Español](README.es.md) | **Français**

[← Documentation](../../README/README.fr.md) · Précédent : [07 · Sessions](../../07-Sessions/README/README.fr.md) · Suivant : [09 · Référence →](../../09-Reference/README/README.fr.md)

Chaque problème de cette page s'est réellement produit pendant la création du projet ou en y jouant. Chacun suit le schéma **symptôme → cause → solution** ; les cadres rouges des captures d'écran montrent ce qu'il faut regarder.

> [!NOTE]
> Les captures plus anciennes montrent les anciens noms du projet (`orbit-…`, `KUBE-ESCAPE-v0.1.0`) et des `♦` là où la console de la VM ne pouvait pas afficher le coréen. Les solutions restent les mêmes.

## Trouver votre problème

| Domaine | Problèmes |
|---|---|
| 🎮 [Jouer](#-jouer) | [écran noir](#écran-noir-ou-la-page-ne-se-charge-jamais) · [des boîtes au lieu des meubles](#les-meubles-ressemblent-à-de-simples-boîtes) · [lenteur](#le-jeu-est-lent-ou-saccadé) · [la souris ne tourne pas](#la-souris-ne-tourne-pas-la-vue) · [coincé dans un mur](#je-suis-coincé-et-ne-peux-plus-bouger) · [un choix m'a bloqué](#un-choix-ma-bloqué-laccès-à-la-vraie-fin) · [les amis ne peuvent pas rejoindre](#vos-amis-ne-peuvent-pas-rejoindre) · [Windows bloque le .exe](#windows-a-protégé-votre-ordinateur) |
| 🖥️ [VM et fichiers](#️-vm-et-fichiers) | [le coréen s'affiche en ♦](#le-texte-saffiche-en--dans-la-console-de-la-vm) · [`unzip: command not found`](#unzip-command-not-found) · [dossier disparu après la copie](#le-dossier-a-disparu-après-la-copie) · [dossier en double](#un-dossier-dans-un-dossier-après-décompression-sous-windows) · [`bad interpreter: ^M`](#bad-interpreter-m) |
| ☸️ [Construction du cluster](#️-construction-du-cluster) | [erreur apt `cdrom://`](#apt-update-échoue-avec-cdrom) · [`Unable to locate package`](#unable-to-locate-package) · [`localhost:8080 refused`](#kubectl--the-connection-to-the-server-localhost8080-was-refused) · [Pods bloqués en `ContainerCreating`](#pods-bloqués-en-containercreating-calico-not-found-in-usrlibcni) · [l'IP du LoadBalancer ne répond pas](#curl-vers-lip-du-loadbalancer-échoue) · [`toomanyrequests`](#imagepullbackoff-avec-toomanyrequests) · [erreur de webhook MetalLB](#erreur-de-webhook-metallb-à-lapplication-du-pool) |
| 🚀 [Déploiement du jeu](#-déploiement-du-jeu) | [`ValueError: … 'tcp://…'`](#lobby-en-crashloopbackoff-avec-une-valueerror-à-propos-de-tcp) · [`ErrImageNeverPull`](#errimageneverpull) · [`EXTERNAL-IP <pending>`](#external-ip-reste-à-pending) · [Pods de salle `Pending`](#les-pods-de-salle-restent-en-pending) · [salles toujours `(local)`](#toutes-les-salles-affichent-local-sur-le-tableau-des-salles) |
| 📮 [Toujours bloqué ?](#-toujours-bloqué-) | comment signaler |

---

## 🎮 Jouer

### Écran noir, ou la page ne se charge jamais

**Cause.** Le navigateur charge three.js et les polices depuis un CDN (`cdn.jsdelivr.net`, Google Fonts). Sans Internet sur l'ordinateur **du navigateur**, le moteur 3D ne démarre jamais.
**Solution.** Vérifiez la connexion Internet du PC qui exécute le navigateur et rechargez avec `Ctrl+F5`. Les réseaux d'entreprise bloquent parfois les CDN — essayez un autre réseau.

### Les meubles ressemblent à de simples boîtes

**Cause.** Les ressources 3D CC0 n'ont pas été téléchargées (erreur réseau au premier lancement ou pendant la construction de l'image). Le jeu se rabat sur des formes intégrées pour rester jouable.
**Solution.**
- Application Windows : supprimez `%LOCALAPPDATA%\OnceUponAnEscape\assets`, puis relancez.
- Édition autonome : `python scripts/fetch_assets.py`.
- Kubernetes : reconstruisez l'image (`bash scripts/build-and-deploy.sh`) et surveillez la ligne `assets in image:`.

### Le jeu est lent ou saccadé

**Solution.** *Paramètres → Qualité graphique → Basse* (ou *Moyenne*). *Haute* ajoute l'occlusion ambiante et des ombres douces en temps réel, qui demandent un GPU correct. Fermez les autres onglets lourds ; dans Chrome, vérifiez que *Utiliser l'accélération graphique si disponible* est activé.

### La souris ne tourne pas la vue

**Cause.** Les navigateurs ne verrouillent le pointeur qu'après un clic dans la page.
**Solution.** Cliquez une fois dans le jeu (*Cliquez pour jouer*). Après `Esc` ou une fenêtre, cliquez de nouveau.

### Je suis coincé et ne peux plus bouger

**Avant la v0.1.0**, revenir de la zone 2 à la zone 1 plaçait le joueur à l'intérieur du bureau. **Corrigé :** le point d'arrivée et la trappe ont été déplacés, et le jeu vous pousse désormais automatiquement vers l'endroit libre le plus proche. Si cela se reproduit, appuyez sur `Esc` → *Reprendre*, reculez, et [signalez-le](#-toujours-bloqué-) en précisant le thème et la zone.

### Un choix m'a bloqué l'accès à la vraie fin

**Avant la v0.1.0**, choisir *Later* avec le corbeau bloquait l'autre réponse. **Corrigé :**
- les choix sans conséquence peuvent être refaits ;
- chaque mauvais choix peut être annulé plus tard dans la même partie — parlez de nouveau à l'autel, à la porte de l'aile ouest, à Hansel, au cercueil de verre ou à votre demi-sœur ([03 · Guide du jeu](../../03-Game-Guide/README/README.fr.md#comment-les-fins-sont-décidées)).

### Vos amis ne peuvent pas rejoindre

| Vérification | Comment |
|---|---|
| Pas l'édition web | la coopération nécessite l'application Windows, l'édition autonome ou Kubernetes |
| Même réseau | tout le monde sur le même Wi-Fi / LAN |
| Bonne adresse | l'IPv4 de l'hôte (`ipconfig` / `ip a`), pas `localhost` |
| Pare-feu | autorisez le port 8080 (Windows : *réseaux privés*) |
| Bon code | 4 caractères affichés sur l'écran de salle de l'hôte ; l'hôte doit déjà être dans la salle |
| Pas complet | 4 joueurs au maximum |

### "Windows a protégé votre ordinateur"

**Cause.** Le `.exe` n'est pas encore signé, donc SmartScreen ne le connaît pas.
**Solution.** *Informations complémentaires → Exécuter quand même*. Si vous le souhaitez, vérifiez d'abord le fichier : `Get-FileHash .\OnceUponAnEscape-v0.1.0.exe -Algorithm SHA256`, puis comparez avec `SHA256SUMS.txt` sur la page de la release.

<details>
<summary>Avant / après : la vue à la première personne (développement de la v0.1.0)</summary>

<img src="../images/ts-bright-hands-before.jpg" width="760" alt="Mains trop lumineuses, livres flottants et lanterne éblouissante avant la correction">

Les premières versions affichaient des mains bien trop lumineuses, des livres flottant au-dessus du bureau et un éblouissement de lanterne au milieu de l'écran. La v0.1.0 est en vue subjective pure, sans mains, la lumière de la lanterne est placée au-dessus de la tête, et chaque objet est posé sur la surface en dessous.

</details>

---

## 🖥️ VM et fichiers

### Le texte s'affiche en `♦` dans la console de la VM

<img src="../images/ts-console-hangul.png" width="760" alt="Texte coréen affiché en losanges dans la console VMware">

**Cause.** La console texte de Linux ne sait pas afficher le hangeul (ni les autres caractères CJK).
**Solution.** Utilisez **SSH depuis Windows** (`ssh root@192.168.126.10` dans PowerShell ou Windows Terminal) — le copier-coller fonctionne et tout le texte s'affiche. Depuis la v0.1.0, les scripts affichent leurs messages en anglais.

### `unzip: command not found`

<img src="../images/ts-unzip-missing.png" width="620" alt="unzip command not found">

**Solution.** `apt-get install -y unzip`, puis décompressez de nouveau.

### Le dossier a disparu après la copie

**Cause.** Le dossier a été copié avec `scp`, puis une commande de nettoyage comme `rm -rf once-upon-an-escape` a été lancée au même endroit — ce qui a supprimé ce qui venait d'arriver (visible sur la capture ci-dessus).
**Solution.** Copiez le **zip**, décompressez-le sur la VM, et seulement ensuite copiez les dossiers vers les workers. Ne lancez jamais `rm -rf` sur un chemin que vous n'avez pas vérifié avec `ls`.

### Un dossier dans un dossier après décompression sous Windows

**Cause.** *Extraire tout…* sous Windows crée un dossier portant le nom du zip, et le zip contient déjà `once-upon-an-escape/` : vous obtenez donc `…/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s/once-upon-an-escape/`.
**Solution.** Copiez le dossier `once-upon-an-escape` **intérieur**, ou mieux : copiez le zip lui-même sur la VM et décompressez-le là-bas.

### `bad interpreter: ^M`

**Cause.** Un script a été ouvert et enregistré par un éditeur Windows, qui a ajouté des fins de ligne `CRLF`.
**Solution.** `sed -i 's/\r$//' cluster/*/*.sh scripts/*.sh`. Lancer les scripts avec `bash script.sh` évite aussi les problèmes de bit d'exécution perdu. Le `.gitattributes` du dépôt garde les `*.sh` en `LF`.

---

## ☸️ Construction du cluster

### `apt update` échoue avec `cdrom://`

<img src="../images/ts-apt-cdrom.png" width="760" alt="The repository cdrom does not have a Release file">

**Cause.** Une VM installée depuis l'ISO Debian garde `deb cdrom:…` dans `/etc/apt/sources.list`.
**Solution.** `prep-node.sh` s'en charge désormais ; à la main : `sed -i 's/^deb cdrom:/# deb cdrom:/' /etc/apt/sources.list`.

### `Unable to locate package`

<img src="../images/ts-apt-unable-locate.png" width="620" alt="Unable to locate package conntrack, socat, ipset, iptables">

**Cause.** Après avoir commenté le DVD, il n'y avait **plus aucun miroir Internet** dans les sources (installation hors ligne).
**Solution.** `prep-node.sh` ajoute maintenant `/etc/apt/sources.list.d/debian.sources` avec `deb.debian.org` et `security.debian.org` quand aucun miroir n'existe. À la main, créez ce fichier et lancez `apt-get update`.

### `kubectl` : *The connection to the server localhost:8080 was refused*

<img src="../images/ts-kubectl-on-worker.png" width="760" alt="kubectl sur un worker essaie localhost:8080">

**Cause.** `kubectl` a été lancé sur un **worker** (`kube-w2`). Seul `kube-cp` possède `~/.kube/config` ; sans ce fichier, kubectl essaie `localhost:8080`.
**Solution.** Lancez `kubectl` sur `kube-cp`. (Sur `kube-cp` lui-même, la même erreur signifie que vous avez sauté `cp /etc/kubernetes/admin.conf ~/.kube/config`.)

### Pods bloqués en `ContainerCreating`, *calico not found in /usr/lib/cni*

<img src="../images/ts-containercreating.png" width="620" alt="coredns et calico-kube-controllers bloqués en ContainerCreating">

`kubectl -n kube-system describe pod -l k8s-app=kube-dns` donne la raison :

<img src="../images/ts-calico-cni-path.png" width="760" alt="failed to find plugin calico in path /usr/lib/cni">

**Cause.** Le containerd de Debian cherche les plugins CNI dans `/usr/lib/cni`, mais Calico les installe dans `/opt/cni/bin`.
**Solution.** Sur **chaque** nœud, définissez `bin_dir = "/opt/cni/bin"` dans `/etc/containerd/config.toml`, redémarrez containerd et recréez les Pods bloqués :

```bash
sed -i -E 's#^([[:space:]]*bin_dir = )"/usr/lib/cni"#\1"/opt/cni/bin"#' /etc/containerd/config.toml
systemctl restart containerd
kubectl -n kube-system delete pod -l k8s-app=kube-dns
kubectl -n kube-system delete pod -l k8s-app=calico-kube-controllers
```

<img src="../images/ts-cni-bin-dir-fixed.png" width="760" alt="bin_dir corrigé, plugins présents dans /opt/cni/bin, nœuds Ready">

Depuis la v0.1.0, `setup-containerd.sh` (partie 2) applique cette correction automatiquement.

### `curl` vers l'IP du LoadBalancer échoue

<img src="../images/ts-lb-curl-failed.png" width="760" alt="Pods de test en ContainerCreating, échec de curl">

**Cause.** Le Service a obtenu `192.168.126.100`, mais ses Pods étaient encore en `ContainerCreating` (le problème de CNI ci-dessus), donc rien ne répondait.
**Solution.** Réparez d'abord les Pods (`kubectl get pods -o wide` doit afficher `Running`). Si les Pods tournent et que ça échoue toujours : l'IP est-elle dans votre sous-réseau VMnet8 ? Les speakers MetalLB sont-ils `Running` ? Un autre appareil utilise-t-il cette IP ?

### `ImagePullBackOff` avec `toomanyrequests`

**Cause.** Docker Hub limite les téléchargements anonymes d'images par IP ; tout ce qui se trouve derrière le NAT de VMware partage l'IP publique de votre PC.
**Solution.** Attendez quelques minutes, puis supprimez les Pods en échec pour qu'ils réessaient : `kubectl -n kube-system delete pod -l k8s-app=calico-node`.

### Erreur de webhook MetalLB à l'application du pool

**Cause.** `metallb-pool.yaml` a été appliqué avant que le webhook de MetalLB soit prêt.
**Solution.** `kubectl wait -n metallb-system --for=condition=Ready pod --all --timeout=180s`, puis appliquez de nouveau.

---

## 🚀 Déploiement du jeu

### Lobby en `CrashLoopBackOff` avec une `ValueError` à propos de `tcp://`

<img src="../images/ts-service-links-error.png" width="760" alt="ValueError: invalid literal for int() with base 10: tcp://10.106.133.141:80">

**Cause.** Kubernetes injecte des variables pour chaque Service du namespace. Un Service nommé `orbit` (aujourd'hui `escape`) produisait `ORBIT_PORT=tcp://10.106.133.141:80`, et le serveur lisait cette valeur comme son numéro de port.
**Solution.** `enableServiceLinks: false` dans la spec du Pod — déjà présent dans `k8s/escape.yaml` et dans chaque Pod de salle. Pour un ancien déploiement :

```bash
kubectl -n escape-system patch deployment escape-lobby --type=json \
  -p='[{"op":"add","path":"/spec/template/spec/enableServiceLinks","value":false}]'
```

<img src="../images/ts-service-links-fixed.png" width="760" alt="Rollout réussi après le patch">

### `ErrImageNeverPull`

**Cause.** `imagePullPolicy: Never` et l'image n'est pas dans le containerd de ce nœud.
**Solution.** Vérifiez `ctr -n k8s.io images ls | grep escape` sur le nœud. Relancez `bash scripts/build-and-deploy.sh` (l'étape 2 importe l'image sur kube-cp, l'étape 3 sur les workers).

### `EXTERNAL-IP` reste à `<pending>`

**Cause.** MetalLB n'a aucune adresse libre correspondant à `metallb.universe.tf/loadBalancerIPs` — souvent parce que l'application de test occupe encore `.100`, ou parce que le pool n'est pas dans votre sous-réseau.
**Solution.** `kubectl delete -f cluster/06-test/escape-beacon.yaml` ; vérifiez `kubectl get ipaddresspool -n metallb-system` ; faites correspondre l'IP de `k8s/escape.yaml` au pool.

### Les Pods de salle restent en `Pending`

```bash
kubectl -n escape-rooms describe pod <room-pod> | tail -5
```

| Message | Solution |
|---|---|
| `didn't match Pod's node affinity/selector` | aucun nœud n'a `escape.io/image=ready` — relancez le script de déploiement, ou `kubectl label node kube-cp escape.io/image=ready` |
| `Insufficient cpu` / `memory` | les nœuds sont pleins — baissez `ESCAPE_MAX_ROOMS` ou ajoutez un worker |

Au bout de 90 secondes, le lobby abandonne ce Pod et fait tourner la salle en mémoire : le joueur peut quand même jouer.

### Toutes les salles affichent `(local)` sur le tableau des salles

**Cause.** Le lobby n'a pas pu créer de Pods, il s'est donc rabattu sur des salles en mémoire. Raisons typiques : `ESCAPE_SESSION_PODS=0`, la limite `ESCAPE_MAX_ROOMS` est atteinte, le RBAC manque, ou kubectl dans l'image ne peut pas joindre l'API.
**Solution.** Cherchez `pod_error` dans les logs du lobby, et vérifiez :

```bash
kubectl auth can-i create pods -n escape-rooms --as=system:serviceaccount:escape-system:escape-game
kubectl -n escape-system get deploy escape-lobby -o jsonpath='{.spec.template.spec.containers[0].env}'
```

---

## 📮 Toujours bloqué ?

1. Cherchez dans les [issues existantes](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues?q=is%3Aissue).
2. Lisez le [guide des issues](../../../.github/issue-guide/ISSUE_GUIDE.fr.md) (n'importe laquelle des 6 langues convient).
3. [Ouvrez une issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose) en indiquant l'édition, ce que vous avez fait, ce que vous attendiez, et une capture d'écran ou un log.

Sorties utiles à joindre (retirez les mots de passe et les IP privées que vous ne voulez pas partager) :

```bash
kubectl get nodes -o wide
kubectl -n escape-system get pods,svc -o wide
kubectl -n escape-system logs deploy/escape-lobby --tail=100
kubectl -n escape-rooms get pods -o wide
```

---

Suivant : [09 · Référence →](../../09-Reference/README/README.fr.md)
