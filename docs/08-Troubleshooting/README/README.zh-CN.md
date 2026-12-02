# 08 · 故障排除

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | **简体中文** | [Español](README.es.md) | [Français](README.fr.md)

[← 文档目录](../../README/README.zh-CN.md) · 上一篇：[07 · 会话](../../07-Sessions/README/README.zh-CN.md) · 下一篇：[09 · 参考资料 →](../../09-Reference/README/README.zh-CN.md)

本页列出的每个问题，都是在开发或游玩这个项目时真实遇到过的。每个问题都按**症状 → 原因 → 解决**来写；截图中的红框标出了需要关注的地方。

> [!NOTE]
> 较早的截图里会出现项目以前的名字（`orbit-…`、`KUBE-ESCAPE-v0.1.0`），以及虚拟机控制台无法显示韩文时出现的 `♦`。解决方法是一样的。

## 找到你的问题

| 分类 | 问题 |
|---|---|
| 🎮 [游玩](#-游玩) | [黑屏](#黑屏或页面一直加载不出来) · [家具变成普通方块](#家具看起来像普通方块) · [卡顿](#游戏很慢或卡顿) · [鼠标转不动视角](#鼠标转不动视角) · [卡在墙里](#我被卡住了动不了) · [选择让我锁死了结局](#某个选择让我无法达成真结局) · [朋友无法加入](#朋友无法加入) · [Windows 拦截了 .exe](#windows-已保护你的电脑) |
| 🖥️ [虚拟机与文件](#️-虚拟机与文件) | [韩文显示为 ♦](#虚拟机控制台中的文字变成了--符号) · [`unzip: command not found`](#unzip-command-not-found) · [复制后文件夹不见了](#复制之后文件夹不见了) · [文件夹套文件夹](#在-windows-上解压后出现文件夹套文件夹) · [`bad interpreter: ^M`](#bad-interpreter-m) |
| ☸️ [集群搭建](#️-集群搭建) | [apt `cdrom://` 错误](#apt-update-因-cdrom-而失败) · [`Unable to locate package`](#unable-to-locate-package) · [`localhost:8080 refused`](#kubectl-the-connection-to-the-server-localhost8080-was-refused) · [Pod 卡在 `ContainerCreating`](#pod-卡在-containercreatingcalico-not-found-in-usrlibcni) · [LoadBalancer IP 没有响应](#访问-loadbalancer-ip-的-curl-失败) · [`toomanyrequests`](#imagepullbackoff-并出现-toomanyrequests) · [MetalLB webhook 错误](#应用地址池时出现-metallb-webhook-错误) |
| 🚀 [游戏部署](#-游戏部署) | [`ValueError: … 'tcp://…'`](#大厅-crashloopbackoff出现关于-tcp-的-valueerror) · [`ErrImageNeverPull`](#errimageneverpull) · [`EXTERNAL-IP <pending>`](#external-ip-一直是-pending) · [房间 Pod `Pending`](#房间-pod-一直处于-pending) · [房间总是 `(local)`](#运营看板上所有房间都显示-local) |
| 📮 [还是解决不了？](#-还是解决不了) | 如何反馈 |

---

## 🎮 游玩

### 黑屏，或页面一直加载不出来

**原因。** 浏览器要从 CDN（`cdn.jsdelivr.net`、Google Fonts）加载 three.js 和字体。**运行浏览器的那台电脑**如果没有联网，3D 引擎就无法启动。
**解决。** 检查运行浏览器的电脑的网络连接，然后按 `Ctrl+F5` 刷新。公司网络有时会屏蔽 CDN——换一个网络试试。

### 家具看起来像普通方块

**原因。** CC0 3D 素材没有下载下来（首次启动或构建镜像时出现网络错误）。游戏会退回使用内置形状，以保证仍然可以游玩。
**解决。**
- Windows 应用：删除 `%LOCALAPPDATA%\OnceUponAnEscape\assets`，然后重新启动。
- 独立版：`python scripts/fetch_assets.py`。
- Kubernetes：重新构建镜像（`bash scripts/build-and-deploy.sh`），并留意输出中的 `assets in image:` 一行。

### 游戏很慢或卡顿

**解决。** *设置 → 画质 → 低*（或*中*）。*高*会加入环境光遮蔽和实时柔和阴影，需要性能不错的显卡。关闭其他占资源的标签页；在 Chrome 中确认已开启*使用图形加速功能（如果可用）*。

### 鼠标转不动视角

**原因。** 浏览器只有在页面内点击之后才会锁定鼠标指针。
**解决。** 在游戏画面上点击一次（*点击开始*）。按过 `Esc` 或打开过窗口后，需要再点击一次。

### 我被卡住了，动不了

**v0.1.0 之前**，从区域 2 回到区域 1 时，玩家会出现在书桌里面。**已修复：** 到达点和地板活门都挪了位置，而且现在游戏会自动把你推到最近的空位。如果再次发生，请按 `Esc` → *继续*，往后退，然后附上主题和区域[反馈给我们](#-还是解决不了)。

### 某个选择让我无法达成真结局

**v0.1.0 之前**，和乌鸦对话时选择 *Later* 会让另一个选项无法再选。**已修复：**
- 没有后果的选项可以重新选择；
- 每个坏的选择都能在同一局的后面撤回——再去和祭坛、西翼之门、Hansel、玻璃棺或继姐交谈（[03 · 游戏指南](../../03-Game-Guide/README/README.zh-CN.md#结局如何决定)）。

### 朋友无法加入

| 检查项 | 方法 |
|---|---|
| 不是网页版 | 协作需要 Windows 应用、独立版或 Kubernetes |
| 同一网络 | 所有人连接同一个 Wi-Fi / 局域网 |
| 地址正确 | 使用主机的 IPv4 地址（`ipconfig` / `ip a`），而不是 `localhost` |
| 防火墙 | 放行 8080 端口（Windows：*专用网络*） |
| 加入码正确 | 主机房间画面上的 4 个字符；主机必须已经在房间里 |
| 房间未满 | 最多 4 名玩家 |

### "Windows 已保护你的电脑"

**原因。** 这个 `.exe` 还没有代码签名，所以 SmartScreen 不认识它。
**解决。** *更多信息 → 仍要运行*。如果愿意，可以先校验文件：运行 `Get-FileHash .\OnceUponAnEscape-v0.1.0.exe -Algorithm SHA256`，并与发布页面上的 `SHA256SUMS.txt` 比较。

<details>
<summary>修复前后：第一人称视角（v0.1.0 开发期间）</summary>

<img src="../images/ts-bright-hands-before.jpg" width="760" alt="修复前：过亮的手、悬空的书、发光的提灯">

早期版本中，手显得过亮，书悬浮在书桌上方，画面正中还有提灯的眩光。v0.1.0 采用没有手的纯第一人称视角，提灯光源位于头顶上方，所有物品都会贴合到下方的表面上。

</details>

---

## 🖥️ 虚拟机与文件

### 虚拟机控制台中的文字变成了 `♦` 符号

<img src="../images/ts-console-hangul.png" width="760" alt="VMware 控制台中的韩文显示为菱形">

**原因。** Linux 文本控制台无法显示韩文（或其他中日韩）字符。
**解决。** **从 Windows 使用 SSH**（在 PowerShell 或 Windows Terminal 中运行 `ssh root@192.168.126.10`）——可以复制粘贴，所有文字也都能正常显示。从 v0.1.0 起，脚本输出都是英文。

### `unzip: command not found`

<img src="../images/ts-unzip-missing.png" width="620" alt="unzip command not found">

**解决。** 运行 `apt-get install -y unzip`，然后重新解压。

### 复制之后文件夹不见了

**原因。** 先用 `scp` 复制了文件夹，然后又在同一个位置运行了 `rm -rf once-upon-an-escape` 之类的清理命令——把刚复制过来的东西删掉了（上面的截图中可以看到）。
**解决。** 复制 **zip 文件**，在虚拟机上解压，然后再把文件夹复制到 worker 节点。没有用 `ls` 确认过的路径，千万不要对它运行 `rm -rf`。

### 在 Windows 上解压后出现文件夹套文件夹

**原因。** Windows 的*全部解压缩…*会创建一个以 zip 命名的文件夹，而 zip 里本身已经包含 `once-upon-an-escape/`，于是就变成了 `…/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s/once-upon-an-escape/`。
**解决。** 复制**里面那层**的 `once-upon-an-escape` 文件夹；更好的做法是：把 zip 本身复制到虚拟机上再解压。

### `bad interpreter: ^M`

**原因。** 脚本被 Windows 编辑器打开并保存过，换行符被改成了 `CRLF`。
**解决。** `sed -i 's/\r$//' cluster/*/*.sh scripts/*.sh`。用 `bash script.sh` 的方式运行脚本，也能避免执行权限丢失的问题。仓库的 `.gitattributes` 会让 `*.sh` 保持 `LF`。

---

## ☸️ 集群搭建

### `apt update` 因 `cdrom://` 而失败

<img src="../images/ts-apt-cdrom.png" width="760" alt="The repository cdrom does not have a Release file">

**原因。** 用 Debian ISO 安装的虚拟机，`/etc/apt/sources.list` 中会保留 `deb cdrom:…`。
**解决。** 现在 `prep-node.sh` 会自动处理；手动处理的方法：`sed -i 's/^deb cdrom:/# deb cdrom:/' /etc/apt/sources.list`。

### `Unable to locate package`

<img src="../images/ts-apt-unable-locate.png" width="620" alt="Unable to locate package conntrack, socat, ipset, iptables">

**原因。** 注释掉 DVD 源之后，软件源里**完全没有网络镜像**（离线安装）。
**解决。** 现在当没有任何镜像时，`prep-node.sh` 会添加包含 `deb.debian.org` 和 `security.debian.org` 的 `/etc/apt/sources.list.d/debian.sources`。手动处理的话，创建这个文件后运行 `apt-get update`。

### `kubectl`: *The connection to the server localhost:8080 was refused*

<img src="../images/ts-kubectl-on-worker.png" width="760" alt="在 worker 上运行 kubectl 时尝试连接 localhost:8080">

**原因。** 在 **worker 节点**（`kube-w2`）上运行了 `kubectl`。只有 `kube-cp` 上有 `~/.kube/config`；没有它时，kubectl 会去连接 `localhost:8080`。
**解决。** 在 `kube-cp` 上运行 `kubectl`。（如果在 `kube-cp` 上也出现同样的错误，说明你跳过了 `cp /etc/kubernetes/admin.conf ~/.kube/config`。）

### Pod 卡在 `ContainerCreating`，*calico not found in /usr/lib/cni*

<img src="../images/ts-containercreating.png" width="620" alt="coredns 和 calico-kube-controllers 卡在 ContainerCreating">

`kubectl -n kube-system describe pod -l k8s-app=kube-dns` 会显示原因：

<img src="../images/ts-calico-cni-path.png" width="760" alt="failed to find plugin calico in path /usr/lib/cni">

**原因。** Debian 的 containerd 在 `/usr/lib/cni` 中查找 CNI 插件，而 Calico 把插件安装在 `/opt/cni/bin`。
**解决。** 在**每个**节点上，把 `/etc/containerd/config.toml` 中的 `bin_dir` 设为 `"/opt/cni/bin"`，重启 containerd，然后重新创建卡住的 Pod：

```bash
sed -i -E 's#^([[:space:]]*bin_dir = )"/usr/lib/cni"#\1"/opt/cni/bin"#' /etc/containerd/config.toml
systemctl restart containerd
kubectl -n kube-system delete pod -l k8s-app=kube-dns
kubectl -n kube-system delete pod -l k8s-app=calico-kube-controllers
```

<img src="../images/ts-cni-bin-dir-fixed.png" width="760" alt="bin_dir 已修正，/opt/cni/bin 中有插件，节点 Ready">

从 v0.1.0 起，`setup-containerd.sh`（第 2 部分）会自动应用这个修复。

### 访问 LoadBalancer IP 的 `curl` 失败

<img src="../images/ts-lb-curl-failed.png" width="760" alt="测试 Pod 处于 ContainerCreating，curl 失败">

**原因。** Service 已经拿到了 `192.168.126.100`，但它的 Pod 还处于 `ContainerCreating`（就是上面的 CNI 问题），所以没有任何东西响应。
**解决。** 先修好 Pod（`kubectl get pods -o wide` 必须显示 `Running`）。如果 Pod 已经在运行却仍然失败：这个 IP 在你的 VMnet8 子网内吗？MetalLB 的 speaker 是 `Running` 吗？有没有其他设备在用这个 IP？

### `ImagePullBackOff` 并出现 `toomanyrequests`

**原因。** Docker Hub 会按 IP 限制匿名拉取镜像的次数；VMware NAT 后面的所有虚拟机共用你电脑的公网 IP。
**解决。** 等几分钟，然后删除失败的 Pod 让它们重试：`kubectl -n kube-system delete pod -l k8s-app=calico-node`。

### 应用地址池时出现 MetalLB webhook 错误

**原因。** 在 MetalLB 的 webhook 就绪之前就应用了 `metallb-pool.yaml`。
**解决。** 先运行 `kubectl wait -n metallb-system --for=condition=Ready pod --all --timeout=180s`，然后再应用一次。

---

## 🚀 游戏部署

### 大厅 `CrashLoopBackOff`，出现关于 `tcp://` 的 `ValueError`

<img src="../images/ts-service-links-error.png" width="760" alt="ValueError: invalid literal for int() with base 10: tcp://10.106.133.141:80">

**原因。** Kubernetes 会为命名空间中的每个 Service 注入环境变量。名为 `orbit`（现在是 `escape`）的 Service 生成了 `ORBIT_PORT=tcp://10.106.133.141:80`，服务器把它当成了自己的端口号。
**解决。** 在 Pod spec 中设置 `enableServiceLinks: false`——`k8s/escape.yaml` 和每个房间 Pod 中都已经设置好了。对于旧的部署：

```bash
kubectl -n escape-system patch deployment escape-lobby --type=json \
  -p='[{"op":"add","path":"/spec/template/spec/enableServiceLinks","value":false}]'
```

<img src="../images/ts-service-links-fixed.png" width="760" alt="打补丁后 rollout 成功">

### `ErrImageNeverPull`

**原因。** 设置了 `imagePullPolicy: Never`，而该节点的 containerd 中没有这个镜像。
**解决。** 在该节点上用 `ctr -n k8s.io images ls | grep escape` 检查。重新运行 `bash scripts/build-and-deploy.sh`（第 2 步在 kube-cp 上导入，第 3 步在 worker 上导入）。

### `EXTERNAL-IP` 一直是 `<pending>`

**原因。** MetalLB 没有与 `metallb.universe.tf/loadBalancerIPs` 匹配的空闲地址——常见原因是测试应用还占着 `.100`，或者地址池不在你的子网内。
**解决。** 运行 `kubectl delete -f cluster/06-test/escape-beacon.yaml`；用 `kubectl get ipaddresspool -n metallb-system` 检查地址池；让 `k8s/escape.yaml` 中的 IP 与地址池一致。

### 房间 Pod 一直处于 `Pending`

```bash
kubectl -n escape-rooms describe pod <room-pod> | tail -5
```

| 消息 | 解决 |
|---|---|
| `didn't match Pod's node affinity/selector` | 没有任何节点带有 `escape.io/image=ready`——重新运行部署脚本，或执行 `kubectl label node kube-cp escape.io/image=ready` |
| `Insufficient cpu` / `memory` | 节点资源已满——调低 `ESCAPE_MAX_ROOMS` 或增加一个 worker |

90 秒后，大厅会放弃这个 Pod，改为在内存中运行房间，玩家仍然可以继续游玩。

### 运营看板上所有房间都显示 `(local)`

**原因。** 大厅无法创建 Pod，于是退回到内存中的房间。常见原因：设置了 `ESCAPE_SESSION_PODS=0`、达到了 `ESCAPE_MAX_ROOMS` 上限、缺少 RBAC，或者镜像里的 kubectl 无法访问 API。
**解决。** 在大厅日志中查找 `pod_error`，并检查：

```bash
kubectl auth can-i create pods -n escape-rooms --as=system:serviceaccount:escape-system:escape-game
kubectl -n escape-system get deploy escape-lobby -o jsonpath='{.spec.template.spec.containers[0].env}'
```

---

## 📮 还是解决不了？

1. 搜索[已有的 issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues?q=is%3Aissue)。
2. 阅读 [issue 指南](../../../.github/issue-guide/ISSUE_GUIDE.zh-CN.md)（6 种语言任选其一都可以）。
3. [提交 issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)，写明所用版本、你做了什么、期望的结果，并附上截图或日志。

可以附上的有用输出（请删除不想公开的密码和私有 IP）：

```bash
kubectl get nodes -o wide
kubectl -n escape-system get pods,svc -o wide
kubectl -n escape-system logs deploy/escape-lobby --tail=100
kubectl -n escape-rooms get pods -o wide
```

---

下一篇：[09 · 参考资料 →](../../09-Reference/README/README.zh-CN.md)
