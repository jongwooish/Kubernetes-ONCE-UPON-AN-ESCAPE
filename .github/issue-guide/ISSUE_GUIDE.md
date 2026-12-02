# 📌 Issue guide

**English** | [한국어](ISSUE_GUIDE.ko.md) | [日本語](ISSUE_GUIDE.ja.md) | [简体中文](ISSUE_GUIDE.zh-CN.md) | [Español](ISSUE_GUIDE.es.md) | [Français](ISSUE_GUIDE.fr.md)

Hi, and thank you for playing! 👋
ONCE UPON AN ESCAPE gets better because players and cluster builders tell us what went wrong and what they wish for. Every report counts, even a one-line one. This page explains how to write an issue that gets fixed quickly. **Any of the six languages is fine.**

### What you can post here

- 🐞 **Something broke in the game**: a black screen, a crash, a stuck player, a button that does nothing
- 🧩 **A puzzle or the story felt wrong**: a clue that does not match its lock, a dead end, a typo, a confusing hint, a translation mistake
- ☸️ **Install, Kubernetes or Docker trouble**: the cluster scripts, the deploy script, room Pods, the Windows app, the standalone edition
- 💡 **Ideas and translations**: new themes, features, better wording, a translation of the story text
- ❓ **Questions**: not sure if it is a bug? Ask anyway. Nobody will mind.

### Before you post (2 minutes)

1. **Check your edition and version**: the file name you downloaded (`…-v0.1.0…`), or `curl -s http://<server>/api/health` → `"version": "0.1.0"`. If a newer [release](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases) exists, try it first.
2. **Look at [Troubleshooting](../../docs/08-Troubleshooting/README.md)**: most install and cluster problems are there, with screenshots.
3. **Search [existing issues](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues?q=is%3Aissue)**: if someone already reported it, add a 👍 or a comment with your details instead of a new issue.

### Pick the right form

Click **[New issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)** and choose:

| If… | Choose |
|---|---|
| the game crashed, froze, looked broken, or a control did not work | **🐞 Game bug** |
| a puzzle, clue, hint, dialogue, ending or translation seems wrong | **🧩 Puzzle or story problem** |
| installing, the cluster, deploying, room Pods, Docker or the `.exe` is the problem | **☸️ Install / Kubernetes / Docker problem** |
| you have an idea or want to help translate | **💡 Idea or translation** |

Not sure? Pick the closest one. We will move it if needed.

### What makes a great report

- **Your edition**: web, Windows app, standalone (Python / Docker) or Kubernetes
- **Where it happened**: theme and area (for example *The Queen in the Mirror → Hall of mirrors*), or the script and step (`build-and-deploy.sh [3/6]`)
- **What you did, what you expected, what actually happened**
- **A screenshot** for the game; **text output** for commands (screenshots are fine as an extra)
- Your browser and OS for game bugs; node OS and Kubernetes version for cluster problems

Puzzle reports may contain spoilers. Put them inside a folded block so other readers are not spoiled:

```markdown
<details><summary>Spoiler</summary>

The code I tried was 1234 because …

</details>
```

Handy commands for Kubernetes reports (run on `kube-cp`):

```bash
kubectl get nodes -o wide
kubectl -n escape-system get pods,svc -o wide
kubectl -n escape-system logs deploy/escape-lobby --tail=100
kubectl -n escape-rooms get pods -o wide
kubectl -n escape-rooms describe pod <room-pod> | tail -20
```

In the browser, `F12 → Console` often shows the real error for game bugs.

### 🔒 Please protect your secrets

Logs and screenshots can contain things you do not want to publish. Before posting, remove or hide:

- passwords (for example the root password of your VMs), SSH keys, tokens
- your public IP address, real names, company names
- folder paths that contain your user name (replace them with `~` or `%USERPROFILE%`)

Private lab addresses like `192.168.x.x` are fine.
Found a **security problem**? Please do not post it publicly — follow [SECURITY.md](../SECURITY.md).

### What happens next

- We read every issue and add a label (`bug`, `puzzle`, `install`, `enhancement`, `translation`, …).
- This is a personal open-source project, so a reply can take a few days. Thank you for your patience.
- We may ask a follow-up question. Answering it is often the fastest way to a fix.
- Fixes are listed in the [CHANGELOG](../../CHANGELOG/CHANGELOG.md) and announced in [Releases](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases). Click **Watch → Custom → Releases** to get notified.
