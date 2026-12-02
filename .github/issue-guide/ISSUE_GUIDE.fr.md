# 📌 Guide des issues

[English](ISSUE_GUIDE.md) | [한국어](ISSUE_GUIDE.ko.md) | [日本語](ISSUE_GUIDE.ja.md) | [简体中文](ISSUE_GUIDE.zh-CN.md) | [Español](ISSUE_GUIDE.es.md) | **Français**

Bonjour, et merci de jouer ! 👋
ONCE UPON AN ESCAPE s'améliore parce que les joueurs et celles et ceux qui montent des clusters nous disent ce qui n'a pas marché et ce qu'ils aimeraient. Chaque signalement compte, même d'une seule ligne. Cette page explique comment écrire une issue qui sera corrigée rapidement. **Vous pouvez écrire dans n'importe laquelle des six langues.**

### Ce que vous pouvez publier ici

- 🐞 **Quelque chose ne marche plus dans le jeu** : écran noir, plantage, personnage bloqué, bouton sans effet
- 🧩 **Une énigme ou l'histoire semble fausse** : un indice qui ne correspond pas à son cadenas, une impasse, une coquille, un indice déroutant, une erreur de traduction
- ☸️ **Problème d'installation, de Kubernetes ou de Docker** : scripts du cluster, script de déploiement, Pods de salle, application Windows, édition autonome
- 💡 **Idées et traductions** : nouveaux thèmes, fonctionnalités, meilleures formulations, traduction des histoires
- ❓ **Questions** : vous ne savez pas si c'est un bug ? Demandez quand même, personne ne s'en offusquera.

### Avant de publier (2 minutes)

1. **Vérifiez votre édition et votre version** : le nom du fichier téléchargé (`…-v0.1.0…`) ou `curl -s http://<serveur>/api/health` → `"version": "0.1.0"`. Si une [version](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases) plus récente existe, essayez-la d'abord.
2. **Consultez le [dépannage](../../docs/08-Troubleshooting/README/README.fr.md)** : la plupart des problèmes d'installation et de cluster y sont, avec des captures d'écran.
3. **Cherchez dans les [issues existantes](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues?q=is%3Aissue)** : si quelqu'un l'a déjà signalé, ajoutez un 👍 ou un commentaire avec vos détails plutôt qu'une nouvelle issue.

### Choisissez le bon formulaire

Cliquez sur **[New issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)** et choisissez :

| Si… | Choisissez |
|---|---|
| le jeu a planté, s'est figé, s'affiche mal ou une commande ne marche pas | **🐞 Game bug** |
| une énigme, un indice, un dialogue, une fin ou une traduction semble faux | **🧩 Puzzle or story problem** |
| l'installation, le cluster, le déploiement, les Pods de salle, Docker ou le `.exe` pose problème | **☸️ Install / Kubernetes / Docker problem** |
| vous avez une idée ou souhaitez aider à traduire | **💡 Idea or translation** |

Vous hésitez ? Prenez le plus proche, nous le déplacerons si besoin.

### Ce qui fait un bon signalement

- **Votre édition** : web, application Windows, autonome (Python / Docker) ou Kubernetes
- **Où c'est arrivé** : thème et zone (par exemple *The Queen in the Mirror → Hall of mirrors*), ou script et étape (`build-and-deploy.sh [3/6]`)
- **Ce que vous avez fait, ce que vous attendiez, ce qui s'est réellement passé**
- **Une capture d'écran** pour le jeu ; **la sortie en texte** pour les commandes (une capture en plus est bienvenue)
- Navigateur et système pour les bugs du jeu ; système des nœuds et version de Kubernetes pour les problèmes de cluster

Les signalements d'énigmes peuvent contenir des spoilers. Mettez-les dans un bloc replié pour ne pas gâcher le jeu des autres :

```markdown
<details><summary>Spoiler</summary>

J'ai essayé le code 1234 parce que …

</details>
```

Commandes utiles pour un signalement Kubernetes (sur `kube-cp`) :

```bash
kubectl get nodes -o wide
kubectl -n escape-system get pods,svc -o wide
kubectl -n escape-system logs deploy/escape-lobby --tail=100
kubectl -n escape-rooms get pods -o wide
kubectl -n escape-rooms describe pod <pod-de-salle> | tail -20
```

Pour les bugs du jeu, `F12 → Console` dans le navigateur montre souvent la vraie erreur.

### 🔒 Protégez vos secrets

Les journaux et les captures peuvent contenir des informations à ne pas publier. Avant de poster, supprimez ou masquez :

- les mots de passe (par exemple le mot de passe root de vos VMs), les clés SSH, les jetons
- votre IP publique, vos vrais noms, les noms d'entreprise
- les chemins de dossiers contenant votre nom d'utilisateur (remplacez-les par `~` ou `%USERPROFILE%`)

Les adresses privées de laboratoire comme `192.168.x.x` ne posent pas de problème.
Vous avez trouvé un **problème de sécurité** ? Ne le publiez pas : suivez [SECURITY.md](../SECURITY.md).

### Et ensuite

- Nous lisons chaque issue et ajoutons une étiquette (`bug`, `puzzle`, `install`, `enhancement`, `translation`, …).
- C'est un projet open source personnel, une réponse peut donc prendre quelques jours. Merci de votre patience.
- Nous pouvons poser une question de suivi. Y répondre est souvent le chemin le plus rapide vers un correctif.
- Les corrections sont listées dans le [journal des modifications](../../CHANGELOG/CHANGELOG.fr.md) et annoncées dans les [Releases](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases). Cliquez sur **Watch → Custom → Releases** pour être averti.
