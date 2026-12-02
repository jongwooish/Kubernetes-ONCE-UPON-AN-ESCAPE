# 03 · Game Guide

**English** | [한국어](README/README.ko.md) | [日本語](README/README.ja.md) | [简体中文](README/README.zh-CN.md) | [Español](README/README.es.md) | [Français](README/README.fr.md)

[← Documentation](../README.md) · Previous: [02 · How to Play](../02-How-to-Play/README.md) · Next: [08 · Troubleshooting →](../08-Troubleshooting/README.md)

The world, the five themes, how endings are decided, every achievement — and, folded away, hints and full walkthroughs.

> [!NOTE]
> **Spoiler levels.** Everything you can see without clicking is spoiler-free.
> 💡 *Nudges* give a direction, 🔑 *Endings* explain each true ending, 📖 *Walkthrough* lists every answer. Open only what you need.

## Contents

- [The world](#the-world)
- [The five themes at a glance](#the-five-themes-at-a-glance)
- [How endings are decided](#how-endings-are-decided)
- [🗼 The Girl in the High Tower](#-the-girl-in-the-high-tower)
- [🌹 The Castle of the Rose and the Beast](#-the-castle-of-the-rose-and-the-beast)
- [🍬 The Witch of the Candy House](#-the-witch-of-the-candy-house)
- [🪞 The Queen in the Mirror](#-the-queen-in-the-mirror)
- [🕛 The Midnight Ball](#-the-midnight-ball)
- [Achievements](#achievements)
- [Suggested order](#suggested-order)

## The world

*Once upon a time*, five old fairy tales went wrong. Each one became a building you have to escape from — a tower with no door, a castle under a curse, a house made of sweets, the world behind a mirror, and a ball that must end before midnight.

The stories are inspired by public-domain tales (Rapunzel, Beauty and the Beast, Hansel and Gretel, Snow White, Cinderella), but the characters, puzzles and endings are new. In every theme someone needs help, and the diaries you find tell you why things went wrong.

<img src="images/intro-portraits.jpg" width="760" alt="Dialogue with speaker portraits">

## The five themes at a glance

| | Theme | Genre | Difficulty | Fear | Activity | Time | Opens |
|---|---|---|---|---|---|---|---|
| 🗼 | **The Girl in the High Tower** | Beginner | ★★ | ☆☆☆☆☆ | ★★★ | 40 min | from the start |
| 🌹 | **The Castle of the Rose and the Beast** | Romantic mystery | ★★★ | ★☆☆☆☆ | ★★★ | 50 min | from the start |
| 🍬 | **The Witch of the Candy House** | Horror | ★★★ | ★★★★☆ | ★★★ | 45 min | 1 clear · or pass 300 🪙 |
| 🪞 | **The Queen in the Mirror** | Mystery | ★★★★ | ★★☆☆☆ | ★★★ | 55 min | 1 clear · or pass 400 🪙 |
| 🕛 | **The Midnight Ball** | Finale boss | ★★★★★ | ★★★☆☆ | ★★★★ | 60 min | 3 clears · or pass 800 🪙 |

<img src="images/theme-detail.jpg" width="760" alt="Theme detail screen">

## How endings are decided

Each theme has one **bad choice**, one **kind choice** and a set of **important records**. The ending is checked at the moment you escape:

```mermaid
flowchart TD
  X([You escape]) --> B{Is the bad choice<br>still active?}
  B -- yes --> BAD[🥀 Bad ending]
  B -- no --> T{Kind choice made<br>AND important records found?}
  T -- yes --> TRUE[💎 True ending]
  T -- no --> N[🌙 Normal ending]
```

- A bad choice can always be **undone** later in the same run — a character offers a way to make it right.
- Records found in a failed run are kept on your profile, but the **true ending checks the records found in this run**.
- One record per theme is an **extra** — it adds to the story and counts for the *every record* achievement, but the true ending does not need it.

## 🗼 The Girl in the High Tower

> *Get down the tower before the witch returns.*

A tower you believed had no door and no stairs. On the night of your eighteenth birthday, while the witch gathers herbs in the forest, you finally set out to uncover its secrets.

| Areas | Top room → Spiral stairs → Cellar → Walled garden |
|---|---|
| Characters | **Me** · **Corvo the raven** · **A voice beyond the wall** |
| Records | 4 (3 needed for the true ending + 1 extra) |
| Mechanics | number, direction and multi-stage locks, a key, a lamp, **two item combinations** |
| Good for | your first game — the tutorial theme |

<details>
<summary>💡 Nudges (light spoilers)</summary>

- The sky outside the window is worth looking at — **count**.
- The raven knows how the witch leaves the room. Patterns on the floor are more than decoration.
- A stopped clock still tells you numbers. Dates on these locks are written month first.
- A recipe lists amounts in an order. Scratches on a wall can be numbers too.
- Something that is too short can be made longer. Something that hangs needs something to hang from.

</details>

<details>
<summary>🔑 Endings (spoilers)</summary>

| Ending | How |
|---|---|
| 💎 **The princess returns** | Open the raven's cage, and find *My diary — eighteenth birthday*, *The witch's letter* and *A letter from beyond the wall* |
| 🌙 **First freedom** | Escape without everything above |
| 🥀 **The witch's heir** | Take the witch's grimoire and keep it when you escape |

Made the wrong choice? Talk to the **stone altar** and return the grimoire.

</details>

<details>
<summary>📖 Walkthrough — every answer (full spoilers)</summary>

| # | Step | Answer |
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

> *Before the last petal falls.*

In payment for a single rose your father picked, you were left alone in a castle in the woods. The master never shows himself — only the petals keep falling.

| Areas | Frozen hall → Library → West wing → Rose tower |
|---|---|
| Characters | **Me** · **Master of the castle** · **The magic mirror** |
| Records | 5 (4 needed + 1 extra) |
| Mechanics | number and direction locks, a letter lock written in **musical notes**, a fireplace, a stopped clock, a puzzle box |
| Good for | players who like story and reading |

<details>
<summary>💡 Nudges (light spoilers)</summary>

- A tapestry is read top to bottom. Count what is stitched in each row.
- Something shines behind the flames. Fire and water do not get along.
- Sheet music is a code if the lock speaks in notes.
- A clock that stopped is missing a part — look for one.
- Petals fall day by day. Yesterday, the day before, and what is left.

</details>

<details>
<summary>🔑 Endings (spoilers)</summary>

| Ending | How |
|---|---|
| 💎 **The curse is broken** | Promise the master to return, and find *Father's letter*, *The master's diary*, *The fairy's note* and *Back of the torn portrait* |
| 🌙 **Home** | Escape without everything above |
| 🥀 **The withered rose** | Lie to the master and never take it back |

Lied? Talk to the **door to the west wing** again — you can confess and make a true promise.

</details>

<details>
<summary>📖 Walkthrough — every answer (full spoilers)</summary>

| # | Step | Answer |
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

> *Never trust a sweet smell.*

Lost in the woods, a brother and sister found a house made of sweets. Hansel is locked in a cage below, and the witch sleeps beside the oven. Get out without a sound.

| Areas | Kitchen → Pantry → Cage cellar → Dark back yard |
|---|---|
| Characters | **Gretel (me)** · **Hansel** · **The witch** |
| Records | 4 (3 needed + 1 extra) |
| Mechanics | number, letter and direction locks, a bone key, a barrier rune, darkness and sudden sounds |
| Good for | players who like a scare. The fear level is the highest of the five |

<details>
<summary>💡 Nudges (light spoilers)</summary>

- The witch's cookbook says how hot the oven must be.
- Follow the breadcrumbs — the way they turn is the way to enter.
- Only some jars glow. Read them from the top.
- The marks on the cellar wall count days. Days make a date.

</details>

<details>
<summary>🔑 Endings (spoilers)</summary>

| Ending | How |
|---|---|
| 💎 **Home together** | Free Hansel, and find *Mother's note*, *Names carved in the wall* and *The margin of the witch's cookbook* |
| 🌙 **Alone into the woods** | Escape without everything above |
| 🥀 **A sweet curse** | Bite the candy wall and never spit it out |

Took a bite? Talk to **Hansel** at his cage — do what he says.

</details>

<details>
<summary>📖 Walkthrough — every answer (full spoilers)</summary>

| # | Step | Answer |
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

> *Mirror, mirror — where is the way out?*

The moment you looked into the queen's mirror, you were trapped in the world behind the glass. Break her spell and find your way back.

| Areas | Queen's chamber → Hall of mirrors → Dwarfs' cottage → Glade of the glass coffin |
|---|---|
| Characters | **Me** · **The mirror on the wall** · **The eldest dwarf** · **The queen** |
| Records | 4 (3 needed + 1 extra) |
| Mechanics | **mirror writing**, a light beam bounced through **three turning mirrors**, a hidden safe, a puzzle box |
| Good for | players who like logic and "aha" moments |

<details>
<summary>💡 Nudges (light spoilers)</summary>

- In this world, words are reversed. Read them the way a mirror would.
- Not every clue hangs on a wall — some lie at your feet.
- Light must touch every mirror. Each mirror belongs to a time of day, and a time of day to a direction.
- Seven pegs, but only some hold hats. Roman numerals are numbers.

</details>

<details>
<summary>🔑 Endings (spoilers)</summary>

| Ending | How |
|---|---|
| 💎 **The princess awakens** | Lift the glass coffin, and find *The queen's diary*, *The huntsman's letter* and *The princess's note* |
| 🌙 **Out of the mirror** | Escape without everything above |
| 🥀 **The new queen** | Pick up the queen's crown and keep it |

Took the crown? Talk to the **glass coffin** again — set the crown down and lift the coffin.

</details>

<details>
<summary>📖 Walkthrough — every answer (full spoilers)</summary>

| # | Step | Answer |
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

> *Before the twelfth stroke.*

A night of magic that began in a cinder-covered attic. But this ball has an uninvited guest — a witch who reaps wishes every midnight. Defeat her and escape before the twelfth stroke.

| Areas | Cinder attic → Palace foyer → Ballroom → Grand staircase |
|---|---|
| Characters | **Me** · **Fairy godmother** · **Stepsister** · **Witch of Midnight** |
| Records | 4 (3 needed + 1 extra) |
| Mechanics | everything from the earlier themes, plus a **boss fight** |
| Good for | the finale — play it last |

**The boss fight.** Placing the slipper on the throne wakes the Witch of Midnight. She casts **3 rounds**. Each round shows **3 symbols** and gives you **40 seconds** to type the number that belongs to each symbol. A wrong answer costs 20 seconds; running out of time costs 2 minutes and starts a new round. The legend for the symbols hangs in the ballroom.

<details>
<summary>💡 Nudges (light spoilers)</summary>

- Your mother's letter remembers a date.
- The godmother's crystal glows for a reason — talk to it.
- The dance card names the halls. Halls have numbers.
- Before you face the witch, find the old tapestry of the knights who once defeated her.

</details>

<details>
<summary>🔑 Endings (spoilers)</summary>

| Ending | How |
|---|---|
| 💎 **A night that never ends** | Forgive your stepsister, and find *Mother's letter*, *The prince's proclamation* and *The godmother's note* |
| 🌙 **The pumpkin coach** | Escape without everything above |
| 🥀 **A night back to ashes** | Mock your stepsister and never apologise |

Mocked her? Talk to the **stepsister** again and apologise.

**Boss legend:** 🌙 moon = 1 · ⭐ star = 2 · 🌹 rose = 3 · 👑 crown = 4. Type the three numbers in the order of the symbols.

</details>

<details>
<summary>📖 Walkthrough — every answer (full spoilers)</summary>

| # | Step | Answer |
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

## Achievements

| | Achievement | How to get it | Reward |
|---|---|---|---|
| 🗝 | **First escape** | Escape any theme for the first time. | 100 🪙 · title *Novice escaper* |
| 📚 | **Three tales** | Clear three different themes. | 200 🪙 |
| 👑 | **Every tale** | Clear all five themes. | 500 🪙 · title *Taleweaver* |
| 🧠 | **Clear mind** | Escape without hints. | 150 🪙 · title *Sharp mind* |
| ⚡ | **Like the wind** | Escape with over half the time left. | 150 🪙 · title *Swift feet* |
| 🌟 | **Grade S** | Escape with grade S. | 200 🪙 · cosmetic *Golden gloves* |
| 🕊 | **Bare hands** | Escape without shop items. | 80 🪙 |
| ⏱ | **Down to the wire** | Escape with under a minute left. | 120 🪙 · title *Daredevil* |
| 📜 | **First record** | Find your first diary or letter. | 50 🪙 |
| 📖 | **Archivist** | Collect 20 records. | 300 🪙 · title *Archivist* |
| 💎 | **Truth seeker** | See a true ending. | 250 🪙 · title *Truth seeker* |
| 🥀 | **A wrong turn** | See a bad ending. | 60 🪙 |
| 🏰 | **Legend** | See every theme's true ending. | 1000 🪙 · title *Legend* · cosmetic *Royal attire* |
| ⚗ | **Alchemist** | Combine items 10 times. | 100 🪙 |
| 🔮 | **Witch slayer** | Defeat the Witch of Midnight. | 300 🪙 · title *Witch slayer* |
| 🔁 | **Never give up** | Fail to escape three times. | 100 🪙 |
| ☕ | **Regular** | Play 10 times. | 200 🪙 · title *Regular* |
| 🛍 | **Fashionista** | Own three cosmetic items. | 100 🪙 |
| 📜 | **The Girl in the High Tower: every record** | Collect every diary and letter in this theme. | 150 🪙 |
| 📜 | **The Castle of the Rose and the Beast: every record** | Collect every diary and letter in this theme. | 150 🪙 |
| 📜 | **The Witch of the Candy House: every record** | Collect every diary and letter in this theme. | 150 🪙 |
| 📜 | **The Queen in the Mirror: every record** | Collect every diary and letter in this theme. | 150 🪙 |
| 📜 | **The Midnight Ball: every record** | Collect every diary and letter in this theme. | 150 🪙 |

Titles you earn can be worn under **Character → Title** and appear next to your name in rankings and co-op.

## Suggested order

```mermaid
flowchart LR
  T[🗼 Tower<br>learn the controls] --> R[🌹 Rose<br>story and reading]
  R --> C[🍬 Candy House<br>if you like a scare]
  R --> M[🪞 Mirror<br>logic puzzles]
  C --> B[🕛 Midnight Ball<br>finale]
  M --> B
```

1. **Tower** first — it teaches combining and multi-stage boxes.
2. **Rose** next — longer, story-heavy, still gentle.
3. **Candy House** or **Mirror** — opened after one clear.
4. **Midnight Ball** last — opened after three clears, uses every mechanic.
5. Then go back for the endings you missed. Every new ending is +100 coins.

---

Problems while playing? [08 · Troubleshooting](../08-Troubleshooting/README.md) · [Report a puzzle or story problem](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)
