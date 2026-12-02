# 06-5 · 自定义主题

[English](../README.md) | [한국어](README.ko.md) | [日本語](README.ja.md) | **简体中文** | [Español](README.es.md) | [Français](README.fr.md)

[← 06-4 · Docker 与独立版](../../04-Docker-Standalone/README/README.zh-CN.md) · 下一篇：[06-6 · 设置参考 →](../../06-Settings-Reference/README/README.zh-CN.md)

一个主题就是一个 JSON 文件。把它放进一个文件夹（独立版）或一个 ConfigMap（Kubernetes），它就会出现在大厅里 —— 不用写代码，也不用重新构建镜像。

## 目录

- [试用示例](#试用示例)
- [在 Kubernetes 上加载](#在-kubernetes-上加载)
- [不用 Kubernetes 加载](#不用-kubernetes-加载)
- [加载前先测试](#加载前先测试)
- [逐项说明文件字段](#逐项说明文件字段)
- [物体](#物体)
- [锁](#锁)
- [效果](#效果)
- [剧情：对话、选择、记录、结局](#剧情对话选择记录结局)
- [限制与技巧](#限制与技巧)

## 试用示例

[`examples/custom-theme/lantern.json`](../../../../examples/custom-theme/lantern.json) 是一个十分钟、单房间的主题：一张放着字条的桌子、一组提灯，还有一扇带 4 位数字锁的门。可以把它当作起点。

## 在 Kubernetes 上加载

大厅会把一个名为 `escape-custom-themes` 的**可选** ConfigMap 挂载到 `/extra-themes`。其中每个 `<id>.json` 键都会成为一个主题。

```bash
kubectl -n escape-system create configmap escape-custom-themes \
  --from-file=examples/custom-theme/lantern.json
# 更多文件就加更多 --from-file=…；更新时：
kubectl -n escape-system create configmap escape-custom-themes \
  --from-file=examples/custom-theme/lantern.json --dry-run=client -o yaml | kubectl apply -f -
kubectl -n escape-system rollout restart deployment/escape-lobby
```

自定义主题是怎样到达房间 Pod 的：房间 Pod 并不挂载这个 ConfigMap。预约自定义主题时，大厅会通过环境变量 `ESCAPE_THEME_INLINE` 把整个主题 JSON 传给房间 Pod。

> [!NOTE]
> 文件名（不含 `.json`）必须与主题的 `"id"` 相同。内置主题的 id（`tower`、`rose`、`candy`、`mirror`、`midnight`）不能用这种方式替换。

## 不用 Kubernetes 加载

让 `ESCAPE_EXTRA_THEMES` 指向一个文件夹：

```bash
mkdir -p my-themes && cp examples/custom-theme/lantern.json my-themes/
ESCAPE_SESSION_PODS=0 ESCAPE_EXTRA_THEMES="$PWD/my-themes" python3 -m server.main
```

使用 Docker Compose 时，添加卷 `- ./my-themes:/extra-themes:ro`（默认路径是 `/extra-themes`）。

有 JSON 错误的主题文件会被**悄悄跳过**，所以如果你的主题没有出现，请先测试它。

## 加载前先测试

```bash
ESCAPE_EXTRA_THEMES=my-themes python3 - <<'EOF'
import json, sys; sys.path.insert(0, ".")
from server import themes, run
tid = "lantern"
print(themes.card(tid, "en")["title"])
t = themes.load(tid); r = run.Run(tid, [], "en")
for step in t["solution"]:
    a = step[0]
    body = {"inspect": {"obj": step[1]}, "take": {"obj": step[1]},
            "unlock": {"obj": step[1], "code": step[-1]},
            "use": {"item": step[1], "obj": step[-1]}}.get(a, {})
    print(a, step[1:], r.dispatch(a, body).get("ok"))
print("status:", r.status, "ending:", r.ending, "(expected", t.get("expect_ending"), ")")
EOF
```

## 逐项说明文件字段

文本字段是**语言映射**：`{"en": "…", "ko": "…"}`。缺少的语言会先退回英语，再退回韩语。至少要提供 `en`。

| 字段 | 类型 | 示例 | 说明 |
|---|---|---|---|
| `id` | 字符串 | `"lantern"` | 与文件名相同 |
| `order` | 数字 | `6` | 在大厅中的位置（内置主题是 1–5） |
| `poster` | 字符串 | `"tower"` | 复用一张海报：`tower`、`rose`、`candy`、`mirror`、`midnight` |
| `title`、`tagline`、`story`、`genre` | 文本 | | 显示在卡片上 |
| `difficulty`、`fear`、`activity` | 0–5 | `1`、`0`、`1` | 卡片上的星级 |
| `minutes` | 数字 | `10` | 时间限制 |
| `unlock` | 对象 / null | `{"clears": 1}` | `null` = 一开始就开放 |
| `ticket_price` | 数字 | `0` | 商店中通行券的价格 |
| `zones` | 文本列表 | `[{"en": "Lantern room"}]` | 区域名称；索引 = `room.zone` |
| `palette` | 对象 | `{"wall": "stone", "floor": "wood", "light": "#ffb46b", …}` | 房间配色、雾、天空，可选 `hdri` |
| `rooms` | 列表 | 见下文 | 每个房间一项 |
| `spawn` | 对象 | `{"pos": [0, 2], "yaw": 0}` | 起点 `[x, z]` |
| `speakers` | 对象 | `{"RAVEN": {"name": {…}, "color": "#…", "portrait": "raven"}}` | 对话中的说话人 |
| `intro`、`scenes` | 台词 / 对象 | `[{"who": "NARR", "text": {…}}]` | 开场过场动画和具名场景 |
| `diaries` | 对象 | `{"d_note": {"title": {…}, "text": {…}}}` | 手记中的记录 |
| `items` | 对象 | `{"rope": {"icon": "🪢", "name": {…}, "desc": {…}}}` | 物品栏道具 |
| `combos` | 列表 | `[{"a": "rope", "b": "hook", "result": "rope_hook"}]` | A + B → C 的配方 |
| `objects` | 列表 | 见[物体](#物体) | 一切可以交互的东西 |
| `hints` | 对象 | `{"L1": [{…nudge…}, {…answer…}]}` | 提示码 → 2 个级别 |
| `endings` | 列表 | 见[剧情](#剧情对话选择记录结局) | 最后一个是兜底结局 |
| `solution`、`expect_ending` | 列表 / 字符串 | | 只供测试使用 |

一个房间：

```json
{"id": "main", "zone": 0, "origin": [0, 0], "size": [6, 6], "h": 3.5,
 "wall": "stone", "floor": "wood", "doors": [], "ambience": ["wind"]}
```

`origin` 是房间中心 `[x, z]`，单位为米；房间之间要隔得远一些（内置主题以 20 m 为间隔），再用 `goto` 效果把它们连起来。

## 物体

```json
{"id": "exit", "kind": "door", "room": "main", "pos": [0, 0, -3], "rot": 0,
 "name": {"en": "Door"},
 "inspect": {"hint_code": "L1", "text": {"en": "A door with a 4-digit lock."}},
 "lock": {"type": "digits", "length": 4, "answer": "2026",
          "on_open": [{"msg": {"en": "The door swings open!"}}, {"escape": true}]}}
```

| 字段 | 含义 |
|---|---|
| `kind` | 它的外观。可用的有：`altar barrel bars bed book bookshelf cabinet cage candelabra chair chandelier chart chest cracked_mirror crumbs crystal desk display_case door drawer fireplace floor_tiles grand_door grandfather_clock jar_shelf jewel_box music_box note oven painting petals pillar puzzle_box rose_dome rot_mirror rug rune stained_window standing_mirror table tapestry telescope throne vanity wall_safe wall_text wardrobe window witch_boss witch_sleeping`。未知的类型会画成一个金色小盒子 |
| `pos`、`rot` | `[x, y, z]` 米和角度。物体会贴合到下方的表面上 |
| `inspect` | `{"text": {…}, "hint_code": "L1"}` |
| `back_text` | 玩家在 3D 查看器中把物体翻过来时显示的文字 |
| `diary` | `diaries` 中的一个记录 id，调查时收集 |
| `pickup` | `{"item": "item_id", "on_take": [effects]}` → 该物体可以拾取 |
| `use` | `{"item": "key_id", "on_use": [effects]}` |
| `lock` | 见[锁](#锁) |
| `talk` | 对话节点，见[剧情](#剧情对话选择记录结局) |
| `toggle` | `{"states": 4}` → 可转动的物体（镜子、拉杆）；通过 `toggle_groups` 解开 |
| `hidden` | `true` → 在 `reveal` 效果之前不可见 |

## 锁

| `type` | 输入 | `answer` 示例 |
|---|---|---|
| `digits` | 数字拨盘 | `"0820"` |
| `letters` | A–Z 拨盘 | `"SALT"` |
| `direction` | ↑ ↓ ← → | `"UURD"` |

多阶段机关盒：用 `"stages": [{type, length, answer, on_stage}, …]` 代替单一答案；`on_open` 在最后一个阶段之后执行。
`needs: ["flag"]` 和 `not_yet_msg` 会让锁保持关闭，直到另一件事发生。

## 效果

事情发生时（`on_open`、`on_use`、`on_stage`、对话选择）会执行一个效果列表：

`open` · `anim` · `reveal` · `remove` · `give` · `flag` · `unflag` · `msg` · `scene` · `event` · `goto` · `fx` · `boss` · `escape`

它们的含义列在 [05 · 架构 › 主题引擎](../../../05-Architecture/README/README.zh-CN.md#9-主题引擎) 中。`{"escape": true}` 会结束游戏并选出结局。

## 剧情：对话、选择、记录、结局

```json
"talk": [
  {"id": "r1", "who": "RAVEN",
   "lines": [{"who": "RAVEN", "text": {"en": "Open my cage?"}}],
   "choices": [
     {"id": "free", "label": {"en": "Open it"}, "effects": [{"flag": "freed"}],
      "reply": [{"who": "RAVEN", "text": {"en": "Thank you!"}}]},
     {"id": "later", "label": {"en": "Not yet…"}}
   ]}
]
```

- 引擎会显示 `needs` 全部满足的**最后一个**节点，所以随着剧情推进，后面的节点会接替前面的。
- 只有**带效果**的选择才会被记住（并显示 🔒 *无法撤销*）；不带效果的选择可以再次选择。
- 给每个糟糕的选择都准备一个带 `{"unflag": "…"}` 的后续节点，让玩家总能挽回。

玩家逃脱时会按顺序检查结局；第一个 `needs` 全部满足的结局胜出，最后一个结局（没有 `needs`）作为兜底：

```json
"endings": [
  {"id": "bad",  "kind": "bad",    "needs": ["took_crown"], "title": {…}, "lines": […]},
  {"id": "true", "kind": "true",   "needs": ["freed", "d_note"], "title": {…}, "lines": […]},
  {"id": "out",  "kind": "normal", "title": {…}, "lines": […]}
]
```

`needs` 中的一项可以是一个标志、一个已打开的物体、一个记录 id 或一件道具。

## 限制与技巧

- 一个 ConfigMap 总共最多 **1 MiB** —— 放好几个主题绰绰有余。
- 成就只认识五个内置主题；自定义主题仍然会给出金钥匙、评级、记录和结局。
- 大型主题用 Python 写更轻松：参见 [`tools/themes/`](../../../../tools/themes/) 中的生成器（`common.py`、`theme_*.py`），内置的 JSON 文件就是由它生成的。
- 在浏览器里检查流程：四处走走，确认没有东西重叠，每条线索都能看清。

---

下一篇：[06-6 · 设置参考 →](../../06-Settings-Reference/README/README.zh-CN.md)
