# 03 · ゲームガイド

[English](../README.md) | [한국어](README.ko.md) | **日本語** | [简体中文](README.zh-CN.md) | [Español](README.es.md) | [Français](README.fr.md)

[← ドキュメント](../../README/README.ja.md) · 前へ：[02 · 遊び方](../../02-How-to-Play/README/README.ja.md) · 次へ：[08 · トラブルシューティング →](../../08-Troubleshooting/README/README.ja.md)

世界観、5つのテーマ、エンディングの決まり方、すべての実績 — そして折りたたんだヒントと完全攻略です。

> [!NOTE]
> **ネタバレの段階。** クリックせずに見える内容には、ネタバレはありません。
> 💡 *ヒント*は方向だけ、🔑 *エンディング*は各真エンディングの条件、📖 *攻略*はすべての答えです。必要なものだけ開いてください。

## 目次

- [世界観](#世界観)
- [5つのテーマ早見表](#5つのテーマ早見表)
- [エンディングの決まり方](#エンディングの決まり方)
- [🗼 The Girl in the High Tower](#-the-girl-in-the-high-tower)
- [🌹 The Castle of the Rose and the Beast](#-the-castle-of-the-rose-and-the-beast)
- [🍬 The Witch of the Candy House](#-the-witch-of-the-candy-house)
- [🪞 The Queen in the Mirror](#-the-queen-in-the-mirror)
- [🕛 The Midnight Ball](#-the-midnight-ball)
- [実績](#実績)
- [おすすめの順番](#おすすめの順番)

## 世界観

*むかしむかし*、5つの古い童話がおかしくなってしまいました。どの童話も、脱出しなければならない建物になりました — 扉のない塔、呪われた城、お菓子でできた家、鏡の向こうの世界、そして真夜中までに終わらなければならない舞踏会です。

物語はパブリックドメインの童話（ラプンツェル、美女と野獣、ヘンゼルとグレーテル、白雪姫、シンデレラ）から着想を得ていますが、登場人物・謎解き・エンディングは新しく作ったものです。どのテーマにも助けを必要としている誰かがいて、見つけた日記がなぜこうなったのかを教えてくれます。

<img src="../images/intro-portraits.jpg" width="760" alt="話し手の肖像画が表示される会話">

## 5つのテーマ早見表

| | テーマ | ジャンル | 難易度 | 恐怖度 | 活動性 | 時間 | 開放条件 |
|---|---|---|---|---|---|---|---|
| 🗼 | **The Girl in the High Tower**（高い塔の少女） | 初心者向け | ★★ | ☆☆☆☆☆ | ★★★ | 40分 | 最初から |
| 🌹 | **The Castle of the Rose and the Beast**（バラと野獣の城） | ロマンスミステリー | ★★★ | ★☆☆☆☆ | ★★★ | 50分 | 最初から |
| 🍬 | **The Witch of the Candy House**（お菓子の家の魔女） | ホラー | ★★★ | ★★★★☆ | ★★★ | 45分 | 1つクリア · または利用券 300 🪙 |
| 🪞 | **The Queen in the Mirror**（鏡の中の王妃） | ミステリー | ★★★★ | ★★☆☆☆ | ★★★ | 55分 | 1つクリア · または利用券 400 🪙 |
| 🕛 | **The Midnight Ball**（真夜中の舞踏会） | フィナーレのボス戦 | ★★★★★ | ★★★☆☆ | ★★★★ | 60分 | 3つクリア · または利用券 800 🪙 |

<img src="../images/theme-detail.jpg" width="760" alt="テーマの詳細画面">

## エンディングの決まり方

各テーマには**悪い選択**が1つ、**やさしい選択**が1つ、そして**大事な記録**がいくつかあります。エンディングは脱出した瞬間に判定されます。

```mermaid
flowchart TD
  X([脱出]) --> B{悪い選択が<br>まだ残っている？}
  B -- はい --> BAD[🥀 バッドエンド]
  B -- いいえ --> T{やさしい選択をした<br>かつ 大事な記録を見つけた？}
  T -- はい --> TRUE[💎 真エンディング]
  T -- いいえ --> N[🌙 ノーマルエンド]
```

- 悪い選択は、同じプレイの中であとからいつでも**取り消せます**。やり直す方法を示してくれる登場人物がいます。
- 失敗したプレイで見つけた記録もプロフィールには残りますが、**真エンディングは今回のプレイで見つけた記録で判定されます**。
- 各テーマの記録のうち1つは**おまけ**です。物語を深め、*全記録* の実績にも数えられますが、真エンディングには必要ありません。

## 🗼 The Girl in the High Tower

> *Get down the tower before the witch returns.*（魔女が戻る前に、塔を降りよ。）

扉も階段もないと信じていた塔。18歳の誕生日の夜、魔女が森へ薬草を摘みに出かけているあいだに、あなたはついにこの塔の秘密を暴こうと動き出します。

| エリア | Top room → Spiral stairs → Cellar → Walled garden |
|---|---|
| 登場人物 | **Me** · **Corvo the raven** · **A voice beyond the wall** |
| 記録 | 4つ（真エンディングに3つ必要 + おまけ1つ） |
| 仕掛け | 数字錠・方向錠・多段階の錠、鍵、ランプ、**アイテムの組み合わせ2回** |
| おすすめ | 最初のゲームに — チュートリアルのテーマです |

<details>
<summary>💡 ヒント（軽いネタバレ）</summary>

- 窓の外の空は見る価値があります — **数えましょう**。
- カラスは、魔女がどうやって部屋を出ていくかを知っています。床の模様はただの飾りではありません。
- 止まった時計も数字を教えてくれます。この錠の日付は月が先に書かれています。
- レシピは分量を順番に並べています。壁のひっかき傷も数字かもしれません。
- 短すぎるものは長くできます。吊るすものには、引っかける場所が必要です。

</details>

<details>
<summary>🔑 エンディング（ネタバレ）</summary>

| エンディング | 方法 |
|---|---|
| 💎 **The princess returns** | カラスの鳥かごを開け、*My diary — eighteenth birthday*、*The witch's letter*、*A letter from beyond the wall* を見つける |
| 🌙 **First freedom** | 上の条件をすべて満たさずに脱出する |
| 🥀 **The witch's heir** | 魔女の魔導書を手に取り、持ったまま脱出する |

間違った選択をしてしまったら？ **stone altar**（石の祭壇）に話しかけて、魔導書を返しましょう。

</details>

<details>
<summary>📖 攻略 — すべての答え（完全なネタバレ）</summary>

| # | 手順 | 答え |
|---|---|---|
| 1 | Inspect **Telescope** |  |
| 2 | Inspect **A well-worn diary** |  |
| 3 | Open **Desk drawer** | `351` |
| 4 | Use Brass key on **Wardrobe** |  |
| 5 | Take **Bedsheet** |  |
| 6 | Talk to **Raven's cage** |  |
| 7 | Talk to **Raven's cage** → Choose “Open the cage” |  |
| 8 | Open **North trapdoor** | `UURD` |
| 9 | Open **Chest** | `0820` |
| 10 | Inspect **A sealed letter** |  |
| 11 | Open **Brass-ring box** | `LRL` |
| 12 | Open **Brass-ring box** | `18` |
| 13 | Open **Brass-ring box** | `20` |
| 14 | Inspect **Note from the box** |  |
| 15 | Open **Door to the cellar** | `0327` |
| 16 | Open **Herb cabinet** | `247` |
| 17 | Use Lamp oil on **Unlit candelabra** |  |
| 18 | Inspect **Old barrel** |  |
| 19 | Inspect **A crumpled letter** |  |
| 20 | Open **Door to the garden** | `419` |
| 21 | Combine Bedsheet + Silk ribbon |  |
| 22 | Combine Long rope + Iron hook |  |
| 23 | Use Hooked rope on **Garden gate** |  |

</details>

## 🌹 The Castle of the Rose and the Beast

> *Before the last petal falls.*（最後の花びらが落ちる前に。）

父が摘んだ一輪のバラの代償として、あなたは森の中の城にひとり残されました。城の主は姿を見せず、花びらだけが落ち続けています。

| エリア | Frozen hall → Library → West wing → Rose tower |
|---|---|
| 登場人物 | **Me** · **Master of the castle** · **The magic mirror** |
| 記録 | 5つ（4つ必要 + おまけ1つ） |
| 仕掛け | 数字錠・方向錠、**音符**で書かれたアルファベット錠、暖炉、止まった時計、パズルボックス |
| おすすめ | 物語や読み物が好きな人 |

<details>
<summary>💡 ヒント（軽いネタバレ）</summary>

- タペストリーは上から下へ読みます。各段に刺繍されたものを数えましょう。
- 炎の向こうで何かが光っています。火と水は相性が悪いものです。
- 錠が音で語るなら、楽譜がそのままコードです。
- 止まった時計は部品が1つ足りません — 探してみましょう。
- 花びらは日ごとに落ちます。昨日、おととい、そして残っているもの。

</details>

<details>
<summary>🔑 エンディング（ネタバレ）</summary>

| エンディング | 方法 |
|---|---|
| 💎 **The curse is broken** | 城の主に戻ってくると約束し、*Father's letter*、*The master's diary*、*The fairy's note*、*Back of the torn portrait* を見つける |
| 🌙 **Home** | 上の条件をすべて満たさずに脱出する |
| 🥀 **The withered rose** | 城の主に嘘をつき、最後まで取り消さない |

嘘をついてしまったら？ **door to the west wing**（西棟への扉）にもう一度話しかけましょう。打ち明けて、本当の約束をすることができます。

</details>

<details>
<summary>📖 攻略 — すべての答え（完全なネタバレ）</summary>

| # | 手順 | 答え |
|---|---|---|
| 1 | Inspect **Tapestry** |  |
| 2 | Inspect **Father's letter** |  |
| 3 | Open **Library door** | `3142` |
| 4 | Take **Water jug** |  |
| 5 | Use Water jug on **Fireplace** |  |
| 6 | Inspect **Leather diary** |  |
| 7 | Talk to **Door to the west wing** |  |
| 8 | Talk to **Door to the west wing** → Choose “Promise to return” |  |
| 9 | Use Silver key on **Door to the west wing** |  |
| 10 | Inspect **Torn portrait** |  |
| 11 | Inspect **Sheet music** |  |
| 12 | Open **Music box** | `ECF` |
| 13 | Use Brass gear on **Stopped clock** |  |
| 14 | Inspect **A glowing note** |  |
| 15 | Talk to **Magic mirror** |  |
| 16 | Open **Rose-vine box** | `UUD` |
| 17 | Open **Rose-vine box** | `20` |
| 18 | Open **Rose-vine box** | `12` |
| 19 | Inspect **Note from the box** |  |
| 20 | Open **Door to the rose tower** | `2345` |
| 21 | Inspect **Fallen petals** |  |
| 22 | Open **Glass dome** | `314` |
| 23 | Use Enchanted rose on **Rose altar** |  |

</details>

## 🍬 The Witch of the Candy House

> *Never trust a sweet smell.*（甘い匂いを信じるな。）

森で道に迷った兄妹が見つけた、お菓子でできた家。兄のヘンゼルは地下の檻に閉じ込められ、魔女はかまどのそばで眠っています。音を立てずに抜け出しましょう。

| エリア | Kitchen → Pantry → Cage cellar → Dark back yard |
|---|---|
| 登場人物 | **Gretel (me)** · **Hansel** · **The witch** |
| 記録 | 4つ（3つ必要 + おまけ1つ） |
| 仕掛け | 数字錠・アルファベット錠・方向錠、骨の鍵、結界のルーン、暗闇と突然の物音 |
| おすすめ | 怖いのが好きな人。5つのテーマの中で恐怖度がいちばん高いです |

<details>
<summary>💡 ヒント（軽いネタバレ）</summary>

- 魔女の料理本に、かまどを何度にすればいいかが書いてあります。
- パンくずをたどりましょう — 曲がる向きが、入力する向きです。
- 光っている瓶は一部だけです。上から読んでみましょう。
- 地下の壁の印は日数を数えています。日数は日付になります。

</details>

<details>
<summary>🔑 エンディング（ネタバレ）</summary>

| エンディング | 方法 |
|---|---|
| 💎 **Home together** | ヘンゼルを助け出し、*Mother's note*、*Names carved in the wall*、*The margin of the witch's cookbook* を見つける |
| 🌙 **Alone into the woods** | 上の条件をすべて満たさずに脱出する |
| 🥀 **A sweet curse** | お菓子の壁をかじり、最後まで吐き出さない |

かじってしまったら？ 檻の前の **Hansel** に話しかけて、言われたとおりにしましょう。

</details>

<details>
<summary>📖 攻略 — すべての答え（完全なネタバレ）</summary>

| # | 手順 | 答え |
|---|---|---|
| 1 | Inspect **The witch's cookbook** |  |
| 2 | Talk to **Candy wall** |  |
| 3 | Talk to **Candy wall** → Choose “Resist” |  |
| 4 | Open **The great oven** | `360` |
| 5 | Inspect **Breadcrumbs** |  |
| 6 | Open **Pantry door** | `LLUR` |
| 7 | Inspect **Carved names** |  |
| 8 | Open **Locked cupboard** | `SALT` |
| 9 | Use Bone key on **Door to the cellar** |  |
| 10 | Inspect **Tally marks** |  |
| 11 | Talk to **Hansel's cage** |  |
| 12 | Open **Hansel's cage** | `1206` |
| 13 | Inspect **A dropped note** |  |
| 14 | Open **Sugar-crystal box** | `DUD` |
| 15 | Open **Sugar-crystal box** | `12` |
| 16 | Open **Sugar-crystal box** | `4` |
| 17 | Inspect **Note from the box** |  |
| 18 | Use Salt box on **Barrier rune** |  |

</details>

## 🪞 The Queen in the Mirror

> *Mirror, mirror — where is the way out?*（鏡よ鏡 — 出口はどこ？）

王妃の鏡をのぞき込んだ瞬間、あなたはガラスの向こうの世界に閉じ込められました。王妃の呪文を解き、元の世界への帰り道を見つけましょう。

| エリア | Queen's chamber → Hall of mirrors → Dwarfs' cottage → Glade of the glass coffin |
|---|---|
| 登場人物 | **Me** · **The mirror on the wall** · **The eldest dwarf** · **The queen** |
| 記録 | 4つ（3つ必要 + おまけ1つ） |
| 仕掛け | **鏡文字**、**回転する3枚の鏡**で反射させる光線、隠し金庫、パズルボックス |
| おすすめ | 論理や「なるほど！」の瞬間が好きな人 |

<details>
<summary>💡 ヒント（軽いネタバレ）</summary>

- この世界では文字が反転しています。鏡と同じように読んでみましょう。
- 手がかりがすべて壁に掛かっているとは限りません — 足もとにあるものもあります。
- 光はすべての鏡に届かなければなりません。どの鏡も一日のある時刻に対応し、時刻は方角に対応します。
- 帽子掛けのくぎは7本ですが、帽子が掛かっているのは一部だけです。ローマ数字も数字です。

</details>

<details>
<summary>🔑 エンディング（ネタバレ）</summary>

| エンディング | 方法 |
|---|---|
| 💎 **The princess awakens** | ガラスの棺を持ち上げ、*The queen's diary*、*The huntsman's letter*、*The princess's note* を見つける |
| 🌙 **Out of the mirror** | 上の条件をすべて満たさずに脱出する |
| 🥀 **The new queen** | 王妃の冠を拾い、そのまま持っている |

冠を取ってしまったら？ **glass coffin**（ガラスの棺）にもう一度話しかけましょう。冠を置いて、棺を持ち上げることができます。

</details>

<details>
<summary>📖 攻略 — すべての答え（完全なネタバレ）</summary>

| # | 手順 | 答え |
|---|---|---|
| 1 | Inspect **Vanity** |  |
| 2 | Inspect **Locked diary** |  |
| 3 | Open **Jewel box** | `581` |
| 4 | Inspect **Marble floor** |  |
| 5 | Open **Door to the hall** | `1121` |
| 6 | Turn **Dawn mirror** |  |
| 7 | Turn **Noon mirror** |  |
| 8 | Turn **Noon mirror** |  |
| 9 | Turn **Dusk mirror** |  |
| 10 | Turn **Dusk mirror** |  |
| 11 | Turn **Dusk mirror** |  |
| 12 | Inspect **A dropped letter** |  |
| 13 | Open **Hidden safe** | `777` |
| 14 | Use Mirror shard on **Large cracked mirror** |  |
| 15 | Talk to **The eldest dwarf** |  |
| 16 | Inspect **Note on the bed** |  |
| 17 | Open **Cupboard** | `371` |
| 18 | Use Golden comb on **Door to the glade** |  |
| 19 | Talk to **Glass coffin** |  |
| 20 | Talk to **Glass coffin** → Choose “Gently lift the coffin” |  |
| 21 | Open **The dwarfs' tool box** | `7` |
| 22 | Open **The dwarfs' tool box** | `LRLR` |
| 23 | Open **The dwarfs' tool box** | `3` |
| 24 | Inspect **Note from the box** |  |
| 25 | Use Mirror shard on **Mirror of the glade** |  |

</details>

## 🕛 The Midnight Ball

> *Before the twelfth stroke.*（12回目の鐘が鳴る前に。）

灰まみれの屋根裏部屋から始まった魔法の夜。けれどこの舞踏会には招かれざる客がいます — 毎晩真夜中に願いを刈り取る魔女です。12回目の鐘が鳴る前に魔女を倒し、脱出しましょう。

| エリア | Cinder attic → Palace foyer → Ballroom → Grand staircase |
|---|---|
| 登場人物 | **Me** · **Fairy godmother** · **Stepsister** · **Witch of Midnight** |
| 記録 | 4つ（3つ必要 + おまけ1つ） |
| 仕掛け | これまでのテーマのすべての仕掛け、さらに**ボス戦** |
| おすすめ | フィナーレ — 最後に遊びましょう |

**ボス戦。** 玉座にガラスの靴を置くと、Witch of Midnight（真夜中の魔女）が目を覚まします。魔女は **3ラウンド** 呪文を唱えます。各ラウンドでは **3つの紋様**が表示され、**40秒**以内にそれぞれの紋様に対応する数字を入力します。答えを間違えると20秒、時間切れになると2分が削られ、新しいラウンドが始まります。紋様の意味を示す凡例は舞踏会場に掛かっています。

<details>
<summary>💡 ヒント（軽いネタバレ）</summary>

- 母の手紙は、ある日付を覚えています。
- 名付け親の水晶が光るのには理由があります — 話しかけてみましょう。
- ダンスカードにはホールの名前が書かれています。ホールには番号があります。
- 魔女と対決する前に、かつて魔女を倒した騎士たちの古いタペストリーを見つけましょう。

</details>

<details>
<summary>🔑 エンディング（ネタバレ）</summary>

| エンディング | 方法 |
|---|---|
| 💎 **A night that never ends** | 義姉を許し、*Mother's letter*、*The prince's proclamation*、*The godmother's note* を見つける |
| 🌙 **The pumpkin coach** | 上の条件をすべて満たさずに脱出する |
| 🥀 **A night back to ashes** | 義姉をあざ笑い、最後まで謝らない |

あざ笑ってしまったら？ **stepsister**（義姉）にもう一度話しかけて謝りましょう。

**ボスの凡例：** 🌙 月 = 1 · ⭐ 星 = 2 · 🌹 バラ = 3 · 👑 冠 = 4。紋様が表示された順に、3つの数字を入力します。

</details>

<details>
<summary>📖 攻略 — すべての答え（完全なネタバレ）</summary>

| # | 手順 | 答え |
|---|---|---|
| 1 | Inspect **Cinder hearth** |  |
| 2 | Inspect **Mother's letter** |  |
| 3 | Talk to **Glowing crystal** |  |
| 4 | Open **Attic door** | `0906` |
| 5 | Talk to **Stepsister** |  |
| 6 | Talk to **Stepsister** → Choose “Forgive her” |  |
| 7 | Inspect **Royal proclamation** |  |
| 8 | Open **Glass-inlaid box** | `12` |
| 9 | Open **Glass-inlaid box** | `URUR` |
| 10 | Open **Glass-inlaid box** | `2` |
| 11 | Inspect **Note from the box** |  |
| 12 | Open **Ballroom doors** | `URDL` |
| 13 | Inspect **Dance card** |  |
| 14 | Open **Glass display case** | `235` |
| 15 | Use Glass slipper on **Throne** |  |
| 16 | Boss | type the numbers of the 3 symbols |
| 17 | Boss | type the numbers of the 3 symbols |
| 18 | Boss | type the numbers of the 3 symbols |
| 19 | Inspect **A sparkling note** |  |
| 20 | Use Star wand on **Palace gate** |  |

</details>

## 実績

| | 実績 | 達成方法 | 報酬 |
|---|---|---|---|
| 🗝 | **初脱出** | 初めてテーマを脱出する。 | 100 🪙 · 称号 *見習い脱出者* |
| 📚 | **三つの童話** | 異なるテーマを3つクリア。 | 200 🪙 |
| 👑 | **すべての童話** | 5テーマすべてクリア。 | 500 🪙 · 称号 *童話を紡ぐ者* |
| 🧠 | **冴えた頭** | ヒントなしで脱出。 | 150 🪙 · 称号 *鋭い頭脳* |
| ⚡ | **風のように** | 制限時間の半分以上を残して脱出。 | 150 🪙 · 称号 *疾風の足* |
| 🌟 | **Sランク** | Sランクで脱出。 | 200 🪙 · 着せ替え *黄金の手袋* |
| 🕊 | **素手の脱出** | ショップアイテムなしで脱出。 | 80 🪙 |
| ⏱ | **ギリギリ** | 残り1分以内で脱出。 | 120 🪙 · 称号 *ギリギリ職人* |
| 📜 | **最初の記録** | 日記か手紙を初めて見つける。 | 50 🪙 |
| 📖 | **記録収集家** | 記録を20個集める。 | 300 🪙 · 称号 *記録収集家* |
| 💎 | **真実を見た者** | 真エンディングを見る。 | 250 🪙 · 称号 *真実を見た者* |
| 🥀 | **すれ違った選択** | バッドエンドを見る。 | 60 🪙 |
| 🏰 | **伝説** | 全テーマの真エンドを見る。 | 1000 🪙 · 称号 *伝説* · 着せ替え *王族の礼服* |
| ⚗ | **錬金術師** | アイテム合成を10回成功。 | 100 🪙 |
| 🔮 | **魔女狩り** | 真夜中の魔女を倒す。 | 300 🪙 · 称号 *魔女狩り* |
| 🔁 | **諦めない** | 脱出に3回失敗。 | 100 🪙 |
| ☕ | **常連客** | 10回プレイ。 | 200 🪙 · 称号 *常連客* |
| 🛍 | **おしゃれ上手** | 着せ替えアイテムを3つ集める。 | 100 🪙 |
| 📜 | **The Girl in the High Tower：全記録** | このテーマの日記・手紙を全て集める。 | 150 🪙 |
| 📜 | **The Castle of the Rose and the Beast：全記録** | このテーマの日記・手紙を全て集める。 | 150 🪙 |
| 📜 | **The Witch of the Candy House：全記録** | このテーマの日記・手紙を全て集める。 | 150 🪙 |
| 📜 | **The Queen in the Mirror：全記録** | このテーマの日記・手紙を全て集める。 | 150 🪙 |
| 📜 | **The Midnight Ball：全記録** | このテーマの日記・手紙を全て集める。 | 150 🪙 |

手に入れた称号は **キャラクター → 称号** で付けられ、ランキングや協力プレイで名前の横に表示されます。

## おすすめの順番

```mermaid
flowchart LR
  T[🗼 Tower<br>操作を覚える] --> R[🌹 Rose<br>物語と読み物]
  R --> C[🍬 Candy House<br>怖いのが好きなら]
  R --> M[🪞 Mirror<br>論理パズル]
  C --> B[🕛 Midnight Ball<br>フィナーレ]
  M --> B
```

1. まずは **Tower** — 組み合わせと多段階のボックスを覚えられます。
2. 次に **Rose** — 長めで物語が多めですが、まだやさしい難しさです。
3. **Candy House** か **Mirror** — 1つクリアすると開きます。
4. 最後に **Midnight Ball** — 3つクリアすると開き、すべての仕掛けが登場します。
5. そのあと、見逃したエンディングを見に戻りましょう。新しいエンディングごとに +100コインです。

---

プレイ中に問題がありましたか？ [08 · トラブルシューティング](../../08-Troubleshooting/README/README.ja.md) · [謎解きや物語の問題を報告する](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)
