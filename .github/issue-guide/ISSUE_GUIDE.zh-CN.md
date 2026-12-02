# 📌 Issue 指南

[English](ISSUE_GUIDE.md) | [한국어](ISSUE_GUIDE.ko.md) | [日本語](ISSUE_GUIDE.ja.md) | **简体中文** | [Español](ISSUE_GUIDE.es.md) | [Français](ISSUE_GUIDE.fr.md)

你好，谢谢你来玩！👋
ONCE UPON AN ESCAPE 之所以会变好，是因为玩家和搭建集群的朋友告诉我们哪里出了问题、希望有什么。每一份报告都很重要，哪怕只有一行。本页介绍如何写出能被快速解决的 Issue。**六种语言任选其一都可以。**

### 可以在这里发布什么

- 🐞 **游戏坏了**：黑屏、卡死、角色被卡住、按钮没有反应
- 🧩 **谜题或剧情不对**：线索与锁对不上、死路、错别字、令人困惑的提示、翻译错误
- ☸️ **安装、Kubernetes 或 Docker 问题**：集群脚本、部署脚本、房间 Pod、Windows 应用、独立版
- 💡 **想法与翻译**：新主题、新功能、更好的措辞、剧情文本的翻译
- ❓ **提问**：不确定是不是 bug？尽管问，没人会介意。

### 发布之前（2 分钟）

1. **确认版本和版本类型**：下载的文件名（`…-v0.1.0…`），或 `curl -s http://<服务器>/api/health` → `"version": "0.1.0"`。如果有更新的[发布](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases)，请先试试新版本。
2. **查看[故障排查](../../docs/08-Troubleshooting/README/README.zh-CN.md)**：大多数安装和集群问题都在那里，并附有截图。
3. **搜索[已有的 Issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues?q=is%3Aissue)**：如果已经有人报告过，请点 👍 或留言补充你的情况，而不是新建 Issue。

### 选择合适的表单

点击 **[New issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)** 并选择：

| 如果… | 选择 |
|---|---|
| 游戏崩溃、卡住、显示异常或操作无效 | **🐞 Game bug** |
| 谜题、线索、提示、对话、结局或翻译似乎有误 | **🧩 Puzzle or story problem** |
| 安装、集群、部署、房间 Pod、Docker 或 `.exe` 出了问题 | **☸️ Install / Kubernetes / Docker problem** |
| 有想法，或想帮忙翻译 | **💡 Idea or translation** |

拿不准？选最接近的就好，需要时我们会调整。

### 好的报告包含什么

- **版本类型**：网页版、Windows 应用、独立版（Python / Docker）或 Kubernetes
- **发生的位置**：主题和区域（例如 *The Queen in the Mirror → Hall of mirrors*），或脚本和步骤（`build-and-deploy.sh [3/6]`）
- **你做了什么、期望什么、实际发生了什么**
- 游戏问题请附**截图**；命令问题请附**文本输出**（额外附截图也欢迎）
- 游戏 bug 请写浏览器和操作系统；集群问题请写节点操作系统和 Kubernetes 版本

谜题报告可能包含剧透。请把它折叠起来，免得剧透给其他读者：

```markdown
<details><summary>剧透</summary>

我输入了 1234，因为 …

</details>
```

Kubernetes 报告中常用的命令（在 `kube-cp` 上运行）：

```bash
kubectl get nodes -o wide
kubectl -n escape-system get pods,svc -o wide
kubectl -n escape-system logs deploy/escape-lobby --tail=100
kubectl -n escape-rooms get pods -o wide
kubectl -n escape-rooms describe pod <房间-pod> | tail -20
```

对于游戏 bug，浏览器的 `F12 → Console` 中通常能看到真正的错误。

### 🔒 请保护好你的隐私

日志和截图中可能有你不想公开的内容。发布前请删除或遮盖：

- 密码（例如虚拟机的 root 密码）、SSH 密钥、令牌
- 公网 IP 地址、真实姓名、公司名称
- 含有你用户名的文件夹路径（替换为 `~` 或 `%USERPROFILE%`）

`192.168.x.x` 这类私有实验地址没有问题。
发现了**安全问题**？请不要公开发布，请按照 [SECURITY.md](../SECURITY.md) 私下报告。

### 接下来会怎样

- 我们会阅读每一个 Issue 并加上标签（`bug`、`puzzle`、`install`、`enhancement`、`translation` 等）。
- 这是个人开源项目，回复可能需要几天，感谢耐心等待。
- 我们可能会追问细节。回答问题往往是最快的修复途径。
- 修复会记录在[更新日志](../../CHANGELOG/CHANGELOG.zh-CN.md)中，并在 [Releases](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases) 中公布。点击 **Watch → Custom → Releases** 即可收到通知。
