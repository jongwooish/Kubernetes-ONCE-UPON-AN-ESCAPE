# 07 · 会话

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | **简体中文** | [Español](README.es.md) | [Français](README.fr.md)

[← 文档](../../README/README.zh-CN.md) · 上一篇：[06 · 配置](../../06-Configuration/README/README.zh-CN.md) · 下一篇：[08 · 故障排查 →](../../08-Troubleshooting/README/README.zh-CN.md)

本页讲两种“会话（session）”：

- **Part A —— 游戏会话：** 从玩家登录那一刻起，到他的房间 Pod 消失为止，中间发生了什么。
- **Part B —— 开发会话：** 这个项目是如何一次次对话构建起来的，每次改了什么。

---

# Part A —— 游戏会话

## A1. 身份：昵称 → 玩家 id

没有密码。`POST /api/login {"name": "Alice"}` 把昵称转换成一个**玩家 id**（`pid`）：转为小写，不支持的字符替换为 `_`，最多 24 个字符（`alice`）。档案是 `players/<pid>.json`。浏览器把 pid 保存在 `localStorage`（`escape.pid`）中，并在每个请求里以 `X-Player` 头发送（经过 URL 编码，所以韩文、日文或中文昵称都能用）。

再次输入同一个昵称，就会延续同一份档案 —— 在任何能访问同一台服务器的设备上都可以。

## A2. 游戏会话的生命周期

```mermaid
stateDiagram-v2
  [*] --> Booking: POST /api/book
  Booking --> PodRoom: Pod 就绪 (≤ 90 s)
  Booking --> LocalRoom: 关闭了 Pod、达到上限、<br>或 Pod 创建失败
  PodRoom --> Playing
  LocalRoom --> Playing
  Playing --> Escaped: escape 效果
  Playing --> Failed: 时间到
  Playing --> Abandoned: 放弃 / 离开
  Escaped --> Recorded: POST /api/finish
  Failed --> Recorded
  Abandoned --> Recorded
  Recorded --> Deleted: 最后一名成员离开 →<br>kubectl delete pod
  Deleted --> [*]
```

| 阶段 | 大厅做什么 | 看哪里 |
|---|---|---|
| **预约** | 检查主题是否已解锁，结束该玩家之前的会话（不记录），生成 4 个字母的**加入码** | `sessions.book` |
| **启动房间** | 如果 `ESCAPE_SESSION_PODS=1` 且房间数 < `ESCAPE_MAX_ROOMS`：`kubectl apply` 一个 Pod，`kubectl wait` 直到 Ready，读取它的 IP。否则 —— 或者任何一步失败 —— 就在大厅内存中运行一个 `Run` | `_start_pod`、`_pod_manifest` |
| **消耗品** | 应用玩家选择携带的沙漏 / 提示券 | `book` → `action(…, "consumable")` |
| **游戏** | 把每个 `/api/run/<action>` 转发给房间（Pod IP 或内存） | `sessions.action` |
| **结束** | 向房间索取最终状态，把金钥匙、评级、记录、结局、成就写入档案 | `end_session` → `store.finish` |
| **清理** | 把玩家从队伍中移除；如果没人了，就在后台删除 Pod（`--wait=false`） | `end_session` |

## A3. 防止房间被遗忘的三道保险

玩家可能会在游戏中途关掉浏览器。以下三样东西确保房间不会永远存在：

| 保险 | 时机 | 负责者 |
|---|---|---|
| 游戏计时器 | 超过主题的分钟数后，本局状态变为 `failed` | `Run._tick` |
| **Reaper** 线程 | 每 60 秒，结束存在超过 *分钟数 + 30 分钟* 的会话（协作队伍再加 60 分钟） | `sessions.reap` |
| `activeDeadlineSeconds` | Kubernetes 在 *分钟数 × 60 + 1800* 秒后杀掉 Pod | 房间 Pod 规格 |

reaper 经过了包装，单个出错的会话永远无法让它停下（`_reap_once` 包在 `try/except` 中）。

## A4. 协作会话

```mermaid
sequenceDiagram
  participant A as Alice 房主
  participant L as 大厅
  participant R as 房间 Pod
  participant B as Bob
  A->>L: 预约 "tower" → 加入码 KQ7M
  L->>R: 创建 Pod
  B->>L: POST /api/party/join {code:"KQ7M"}
  L->>L: 两个 pid 共用同一个会话对象
  loop 每 300 ms
    A->>L: /api/run/pos
    B->>L: /api/run/pos
    L->>R: pos → players, rev
  end
  B->>L: finish （离开）
  L->>L: Bob 记为 "abandoned"，Alice 继续游戏
  A->>L: finish （逃脱）
  L->>R: kubectl delete pod （最后一名成员）
```

- 所有队伍成员共用一个 `SESSIONS` 条目；他们都指向同一个房间。
- `ESCAPE_MAX_PARTY`（默认 4）限制成员数；第五个人会看到*房间已满*。
- 如果已经在另一个会话中，加入时会先结束那个会话。
- 游戏仍处于 `playing` 时离开的成员，会被记为**放弃（abandoned）**；房间继续为其他人运行。

## A5. 保存什么、何时保存

档案**只由大厅**写入，格式为 JSON，并且是原子写入（先写到 `.tmp`，再重命名）：

```json
{
 "name": "Alice", "coins": 640, "perks": ["uv"], "consumables": {"hint_ticket": 1, "hourglass": 0},
 "tickets": [], "cosmetics": ["lantern_rose"], "look": {"skin": 2, "hair": 1, "…": "…"},
 "title": "novice", "titles": ["novice"],
 "clears": {"tower": 1}, "records": {"tower": [{"time": 1712, "hints": 1, "items": 0, "grade": "A", "date": "2026-12-01", "ending": "true"}]},
 "plays": 2, "achievements": {"first_escape": "2026-12-01"}, "diaries": {"tower": ["d_birthday", "d_witch"]},
 "endings": {"tower": ["princess"]}, "ending_kinds": {"tower": ["true"]},
 "stats": {"combos": 2, "boss_wins": 0, "fails": 1, "hints": 1, "escapes": 1},
 "tutorial_done": true, "created": "2026-12-01 21:04"
}
```

| 时机 | 写入内容 |
|---|---|
| 首次登录 | 一份新档案，带 200 把金钥匙和 1 张提示券 |
| 商店购买、修改角色、完成教程 | 该项变更 |
| 游戏结束（逃脱、失败或放弃） | 金钥匙、游玩次数、统计、找到的记录、通关次数与最佳用时、结局、成就 |
| *设置 → 重置进度* | 一份同名的全新档案 |

房间 Pod 从不写文件 —— 即使某个房间 Pod 崩溃，磁盘上也不会丢失任何东西。

## A6. 大厅重启时

进行中的会话保存在大厅的内存里。如果大厅 Pod 重启（更新、`set env`、节点重启）：

- 磁盘上的档案是安全的；
- 进行中的游戏会丢失 —— 玩家回到标题画面，重新预约；
- 他们原来的房间 Pod 会成为孤儿，直到 `activeDeadlineSeconds` 把它们移除。`build-and-deploy.sh` 会立刻删除它们；手动删除：`kubectl -n escape-rooms delete pod -l app=escape-room`。

这就是大厅以 `replicas: 1` 和 `strategy: Recreate` 运行的原因。把会话放到外部存储（Redis、数据库）中，就能运行多个大厅副本 —— 这是路线图上的一个想法。

## A7. 实时观察会话

```bash
kubectl -n escape-rooms get pods -L theme,player -o wide -w
kubectl -n escape-system logs deploy/escape-lobby -f
curl -s http://192.168.126.100/api/rooms | python3 -m json.tool    # 运营看板
```

---

# Part B —— 开发会话

项目按时间顺序的成长过程。每一步都列出了玩家或集群管理者注意到了什么，以及改了什么。每项修复的细节见 [08 · 故障排查](../../08-Troubleshooting/README/README.zh-CN.md) 和[更新日志](../../../CHANGELOG/CHANGELOG.zh-CN.md)。

```mermaid
timeline
  title 从集群实验到 ONCE UPON AN ESCAPE v0.1.0
  集群 : VMware 上的 3 台 VM : kubeadm、Calico、MetalLB : .100 上的测试应用
  第一个游戏 : ORBIT 原型 : 每个主题一个房间 : 大厅 + 房间 Pod
  重新设计 : 童话主题 : 每个四个区域 : 剧情、结局、协作
  打磨 : 第一人称、不显示双手 : 动画 : 说话人头像
  公平游戏 : 选择可以撤销 : 全面排查 bug
  多版本 : 网页版、Windows .exe : 独立版
  发布 : GitHub、6 种语言 : 两个发布版本
```

| # | 会话 | 发生了什么 | 结果 |
|---|---|---|---|
| 1 | **搭建集群** | VMware NAT 上的三台 Debian 13 VM。遇到的问题：apt 指向 DVD、在工作节点上运行 `kubectl`、Calico 的 CNI 路径、Pod 卡在 `ContainerCreating`、控制台里韩文显示为 `♦` | `cluster/01–06` 脚本及其修复 |
| 2 | **集群上的第一个游戏** | 第一个原型（*ORBIT*）验证了这个想法：一个位于 MetalLB IP 后面、**每次预约创建一个 Pod** 的大厅。被注入的 `ORBIT_*` service 变量导致崩溃，于是加上了 `enableServiceLinks: false` | 大厅 / 房间 Pod 架构 |
| 3 | **“做成真正的密室逃脱”** | 反馈：每个主题只有一个房间显得单薄；需要更多剧情、角色自定义、针对 `Tab` 组合的帮助系统、成就、好得多的 3D | 五个童话主题 × 四个区域、过场动画、记录、NPC 对话、三种结局、教程、23 项成就、商店与外观、协作、CC0 照片扫描资源 |
| 4 | **图形打磨** | “一个画面里东西太多；双手太亮；书飘在空中” | 不显示双手的纯第一人称、提灯光源移到头顶上方、物体贴合到表面、移除重复模型、锁 / 门 / 箱子动画 |
| 5 | **卡在房间之间** | 从区域 2 返回区域 1 后，玩家无法移动 | 把到达点移出书桌、移动活板门、在移动逻辑中加入 `nearestFree()` 和重叠脱困、`check_space.py` 测试 |
| 6 | **向其他游戏学习** | 研究了热门的密室游戏：文字上方的说话人头像、更清晰的线索符号、提示码 | 为每个说话人配上头像、线索 ↔ 锁的符号、背面带线索的 3D 物体查看器 |
| 7 | **“必须永远可解”** | 渡鸦的 *Later* 选项锁死了另一个选项 | 只记录带效果的选择、用 🔒 标记最终选择、每个主题都有一段**补救对话**撤销糟糕的选择；全面排查 bug（按键处理器泄漏、协作放弃、reaper 健壮性、日志崩溃、带韩文名称的 Pod 标签、把只适用英文的谜题换成数字） |
| 8 | **两个版本** | “只想玩游戏的人，能不能不用 Kubernetes 就玩到？” | 网页版（规则在浏览器中运行）、Windows `.exe`、独立版 zip；Kubernetes 版仍是主项目 |
| 9 | **发布** | GitHub 仓库、六种语言的文档、issue 表单、两个发布版本 | 就是这个仓库 |

---

下一篇：[08 · 故障排查 →](../../08-Troubleshooting/README/README.zh-CN.md)
