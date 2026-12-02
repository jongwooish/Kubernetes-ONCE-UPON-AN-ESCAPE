# 更新日志

[English](CHANGELOG.md) | [한국어](CHANGELOG.ko.md) | [日本語](CHANGELOG.ja.md) | **简体中文** | [Español](CHANGELOG.es.md) | [Français](CHANGELOG.fr.md)

所有值得注意的变更都记录在这里。格式遵循 [Keep a Changelog](https://keepachangelog.com/zh-CN/1.1.0/)，版本号遵循[语义化版本](https://semver.org/lang/zh-CN/)。每个版本以两个发布形式提供：**🎮 Play**（标签 `play-vX.Y.Z`）和 **☸️ Kubernetes**（标签 `k8s-vX.Y.Z`）。

## [Unreleased]

### 计划

- 主题剧情文本的日本語、简体中文、Español、Français 版本（菜单已翻译）。
- 带代码签名的 Windows 应用。
- 会话存放在外部存储中，大厅可运行多个副本。
- 更多主题。

## [0.1.0] - 2026-12-03 — Play v0.1.0 · Kubernetes v0.1.0

首个公开发布。链接：[🎮 Play v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0) · [☸️ Kubernetes v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/k8s-v0.1.0) · [网页版](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/)

### 新增 — 游戏

- **五个童话主题，每个四个区域**：*The Girl in the High Tower*（高塔少女）、*The Castle of the Rose and the Beast*（玫瑰与野兽之城）、*The Witch of the Candy House*（糖果屋的女巫，恐怖）、*The Queen in the Mirror*（镜中王后）、*The Midnight Ball*（午夜舞会，含 Boss 战的终章）。
- **剧情**：开场过场动画、区域之间的场景切换、21 篇日记和信件、可以对话的角色、有后果的选择、**每个主题三种结局**（真结局 / 普通 / 坏结局）。
- 对话上方显示**说话者头像**（左边是你，右边是对方）、对话记录、带摘要的跳过、自动模式。
- **密室机关**：数字锁、字母锁、方向锁；多段式机关盒；镜像文字；三面可转动的镜子反射光束；紫外线文字；物品组合（`Tab`）；钥匙和工具；符号 Boss 战。
- 使用线索上印着的提示码的**提示电话**（每个码 2 级，每局 3 次）、**解锁辅助**选项、线索 ↔ 锁的符号。
- **3D 物品查看器**：转动小物品，寻找背面的线索。
- **逼真的画面**：来自 Poly Haven 的 CC0 照片扫描模型、PBR 纹理和 HDRI 照明，实时阴影、环境光遮蔽、轮廓高亮、泛光、SMAA、灰尘粒子，用 WebAudio 制作的环境音和音效。
- **动画**：锁、门、抽屉、盒子、飞入物品栏的物品、聚焦放大、事件时的灯光闪烁和镜头晃动。
- **进度**：昵称档案、金币、S–F 评级、最佳记录、排行榜、可获得称号和装饰的 **23 项成就**。
- **角色自定义**：肤色、发型和发色、瞳色、服装、手套、灯笼颜色、称号 —— 带旋转的 3D 预览。
- **商店**：提示券、沙漏、放大镜、紫外线手电、主题地图、主题通行证和装饰。
- 第一局的**教程**（7 步）和 `F1` **帮助**。
- 用 4 位加入码最多 4 人**合作**；共享物品栏、计时器和锁；房间里能看到队友。
- **6 种界面语言**：English、한국어、日本語、简体中文、Español、Français。

### 新增 — Kubernetes 与 Docker

- **每次预约一个房间 Pod**：大厅通过 Kubernetes API 在 `escape-rooms` 中创建专属 Pod，等待其 readiness 探针，转发游戏操作，最后一名玩家离开时删除。
- 调度到带有 `escape.io/image=ready` 标签的节点，用 Pod 反亲和性分散，用容忍度允许调度到控制平面。
- 最小权限 RBAC：大厅的 ServiceAccount 只能管理 `escape-rooms` 中的 Pod。
- 关闭 Pod（`ESCAPE_SESSION_PODS=0`）、达到上限 `ESCAPE_MAX_ROOMS` 或 Pod 失败时，自动改用内存中的房间。
- 三道清理保障：游戏计时器、回收线程、`activeDeadlineSeconds`。
- 来自 ConfigMap `escape-custom-themes` 的自定义主题，整体传给房间 Pod；示例主题 `examples/custom-theme/lantern.json`。
- 大厅的房间看板：运行中的房间、节点和 Pod IP。
- `cluster/01–06`：在 VMware Workstation 上搭建三节点 kubeadm 集群的脚本（Debian 13、containerd、Kubernetes 1.34、Calico v3.31.5、MetalLB v0.14.8）和测试应用。
- `scripts/build-and-deploy.sh`：用 Podman 构建、导入 containerd、复制到工作节点（`DISTRIBUTE=0` 可跳过）、给节点打标签、部署、等待。

### 新增 — 版本与发布

- GitHub Pages 上的**网页版**：规则在浏览器中运行（`offline.js`），进度保存在 `localStorage`。
- **Windows 应用**：一个 `.exe`（PyInstaller），首次启动时下载资源并打开浏览器。
- **独立版**：`start.bat` / `start.sh` / `docker compose`。
- 6 种语言的文档：入门、玩法、游戏指南、概念、架构、配置、会话、带截图的故障排查、参考。
- 6 种语言的 Issue 表单和 Issue 指南、安全策略、贡献指南。
- GitHub Actions：Pages 部署、带校验和的两个版本发布、隐私检查。

### 变更

- 最初是原型 *ORBIT: Escape the Loop*（每个主题一个房间），重新设计为拥有童话主题、每个主题四个区域的 *ONCE UPON AN ESCAPE*。名称从 `orbit-*` 改为 `escape-*`。
- 纯第一人称：去掉了双手，灯笼光移到头顶。
- 依赖英文单词的谜题改为数字或符号，任何语言都能解开。
- 集群脚本改为输出英文（虚拟机控制台无法显示韩文）。

### 修复

- 坏选择导致无法达成真结局 —— 不再记录没有效果的选择，最终选择标记 🔒，每个主题都有撤销坏选择的对话。
- 从区域 2 返回区域 1 时被卡在桌子里 —— 移动了到达点和地板门，移动时会自动脱离重叠（`nearestFree`）。
- 悬浮在家具上方的物品；重叠的重复模型。
- 过亮的双手和灯笼眩光。
- 已关闭的锁窗口的键盘处理程序仍在响应；`Esc` 处理程序叠加。
- 合作中一人离开会结束所有人的游戏 —— 现在只将离开者记录为中途放弃。
- 出错后回收线程可能停止。
- 某些状态码下请求日志崩溃。
- 非 ASCII 昵称的 Pod 标签被拒绝 —— 玩家标签改为哈希。
- 镜像构建中的 `COPY web/` 覆盖了资源索引。
- Kubernetes 服务链接变量导致的 `ValueError` —— `enableServiceLinks: false`。
- Debian 上 Pod 卡在 `ContainerCreating` —— containerd 的 CNI `bin_dir` 设为 `/opt/cni/bin`。
- 用 ISO 安装的虚拟机上 `apt update` 失败 —— 禁用 `cdrom` 源并添加镜像源。
- 机关盒的 `glow` 函数被局部变量遮蔽；共享的金色材质不再变色。

### 已知问题

- 在日本語、简体中文、Español、Français 中，主题剧情文本显示为英文。
- `.exe` 没有代码签名，SmartScreen 会询问一次。
- 大厅重启时进行中的游戏会丢失（会话在内存中）。
- 网页版没有合作模式。

[Unreleased]: https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/compare/play-v0.1.0...HEAD
[0.1.0]: https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0
