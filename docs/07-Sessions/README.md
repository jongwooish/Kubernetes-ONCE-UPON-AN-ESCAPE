# 07 · Sessions

**English** | [한국어](README/README.ko.md) | [日本語](README/README.ja.md) | [简体中文](README/README.zh-CN.md) | [Español](README/README.es.md) | [Français](README/README.fr.md)

[← Documentation](../README.md) · Previous: [06 · Configuration](../06-Configuration/README.md) · Next: [08 · Troubleshooting →](../08-Troubleshooting/README.md)

Two kinds of "session" live on this page:

- **Part A — Game sessions:** what happens from the moment a player logs in until their room Pod is gone.
- **Part B — Development sessions:** how this project was built, conversation by conversation, and what changed each time.

---

# Part A — Game sessions

## A1. Identity: nickname → player id

There are no passwords. `POST /api/login {"name": "Alice"}` turns the nickname into a **player id** (`pid`): lower-case, unsupported characters replaced by `_`, at most 24 characters (`alice`). The profile is `players/<pid>.json`. The browser stores the pid in `localStorage` (`escape.pid`) and sends it in every request as the `X-Player` header (URL-encoded, so Korean, Japanese or Chinese nicknames work).

Typing the same nickname again continues the same profile — on any device that reaches the same server.

## A2. Life cycle of a game session

```mermaid
stateDiagram-v2
  [*] --> Booking: POST /api/book
  Booking --> PodRoom: Pod Ready (≤ 90 s)
  Booking --> LocalRoom: Pods off, limit reached,<br>or Pod failed
  PodRoom --> Playing
  LocalRoom --> Playing
  Playing --> Escaped: escape effect
  Playing --> Failed: time is up
  Playing --> Abandoned: give up / leave
  Escaped --> Recorded: POST /api/finish
  Failed --> Recorded
  Abandoned --> Recorded
  Recorded --> Deleted: last member left →<br>kubectl delete pod
  Deleted --> [*]
```

| Phase | What the lobby does | Where to look |
|---|---|---|
| **Book** | checks the theme is unlocked, ends any older session of this player (not recorded), creates a 4-letter **join code** | `sessions.book` |
| **Start room** | if `ESCAPE_SESSION_PODS=1` and rooms < `ESCAPE_MAX_ROOMS`: `kubectl apply` a Pod, `kubectl wait` until Ready, read its IP. Otherwise — or if anything fails — run a `Run` in the lobby's memory | `_start_pod`, `_pod_manifest` |
| **Consumables** | applies the hourglass / hint passes the player chose to bring | `book` → `action(…, "consumable")` |
| **Play** | forwards every `/api/run/<action>` to the room (Pod IP or memory) | `sessions.action` |
| **Finish** | asks the room for the final state, writes coins, grade, records, endings, achievements to the profile | `end_session` → `store.finish` |
| **Clean up** | removes the player from the party; if nobody is left, deletes the Pod in the background (`--wait=false`) | `end_session` |

## A3. Three safety nets against forgotten rooms

A player might close the browser in the middle of a game. Three things make sure the room does not live forever:

| Net | When | Who |
|---|---|---|
| Game timer | after the theme's minutes, the run's status becomes `failed` | `Run._tick` |
| **Reaper** thread | every 60 s, ends sessions older than *minutes + 30 min* (+60 min for co-op parties) | `sessions.reap` |
| `activeDeadlineSeconds` | Kubernetes kills the Pod after *minutes × 60 + 1800* seconds | room Pod spec |

The reaper is wrapped so that one bad session can never stop it (`_reap_once` inside `try/except`).

## A4. Co-op sessions

```mermaid
sequenceDiagram
  participant A as Alice (host)
  participant L as Lobby
  participant R as Room Pod
  participant B as Bob
  A->>L: book "tower" → code KQ7M
  L->>R: create Pod
  B->>L: POST /api/party/join {code:"KQ7M"}
  L->>L: same session object for both pids
  loop every 300 ms
    A->>L: /api/run/pos
    B->>L: /api/run/pos
    L->>R: pos → players, rev
  end
  B->>L: finish (leave)
  L->>L: Bob recorded as "abandoned", Alice keeps playing
  A->>L: finish (escaped)
  L->>R: kubectl delete pod (last member)
```

- One `SESSIONS` entry is shared by all party members; they all point at the same room.
- `ESCAPE_MAX_PARTY` (default 4) limits members; the fifth gets *party full*.
- Joining while already in another session ends that one first.
- A member who leaves while the game is still `playing` is recorded as **abandoned**; the room keeps running for the others.

## A5. What is saved, and when

Profiles are written **only by the lobby**, as JSON, atomically (write to `.tmp`, then rename):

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

| Moment | Written |
|---|---|
| first login | a new profile with 200 coins and 1 hint pass |
| shop purchase, character change, tutorial finished | that change |
| game finished (escaped, failed or abandoned) | coins, plays, stats, records found, clears and best times, endings, achievements |
| *Settings → Reset progress* | a fresh profile with the same name |

Room Pods never write files — if one crashes, nothing on disk is lost.

## A6. When the lobby restarts

Active sessions live in the lobby's memory. If the lobby Pod restarts (update, `set env`, node reboot):

- profiles on disk are safe;
- games in progress are lost — players return to the title screen and book again;
- their old room Pods are orphaned until `activeDeadlineSeconds` removes them. `build-and-deploy.sh` deletes them at once; by hand: `kubectl -n escape-rooms delete pod -l app=escape-room`.

That is why the lobby runs with `replicas: 1` and `strategy: Recreate`. Keeping sessions in an external store (Redis, a database) would allow several lobby replicas — an idea on the roadmap.

## A7. Watching sessions live

```bash
kubectl -n escape-rooms get pods -L theme,player -o wide -w
kubectl -n escape-system logs deploy/escape-lobby -f
curl -s http://192.168.126.100/api/rooms | python3 -m json.tool    # the room board
```

---

# Part B — Development sessions

How the project grew, in the order it happened. Each step lists what the player or the cluster operator noticed, and what was changed. Details of every fix are in [08 · Troubleshooting](../08-Troubleshooting/README.md) and the [changelog](../../CHANGELOG/CHANGELOG.md).

```mermaid
timeline
  title From a cluster lab to ONCE UPON AN ESCAPE v0.1.0
  Cluster : 3 VMs on VMware : kubeadm, Calico, MetalLB : test app on .100
  First game : ORBIT prototype : one room per theme : lobby + room Pods
  Redesign : fairy-tale themes : 4 areas each : story, endings, co-op
  Polish : first person, no hands : animations : speaker portraits
  Fair play : choices can be undone : bug sweep
  Editions : web, Windows .exe : standalone
  Publish : GitHub, 6 languages : two releases
```

| # | Session | What happened | Result |
|---|---|---|---|
| 1 | **Building the cluster** | Three Debian 13 VMs on VMware NAT. Hit: apt pointing at the DVD, `kubectl` on a worker, Calico's CNI path, Pods stuck in `ContainerCreating`, Hangul shown as `♦` in the console | the `cluster/01–06` scripts and their fixes |
| 2 | **First game on the cluster** | A first prototype (*ORBIT*) proved the idea: a lobby that creates **one Pod per booking** behind a MetalLB IP. A crash from injected `ORBIT_*` service variables led to `enableServiceLinks: false` | the lobby / room Pod architecture |
| 3 | **"Make it a real escape room"** | Feedback: one room per theme felt flat; more story, character customization, a help system for `Tab` combining, achievements, much better 3D | five fairy-tale themes × four areas, cutscenes, diaries, NPC dialogue, three endings, tutorial, 23 achievements, shop and cosmetics, co-op, CC0 photo-scanned assets |
| 4 | **Graphics pass** | "Too much in one picture; the hands are too bright; the books float" | pure first person without hands, lantern light moved above the head, objects snapped onto surfaces, duplicate models removed, lock / door / box animations |
| 5 | **Stuck between rooms** | Going back from area 2 to area 1 left the player unable to move | arrival point moved out of the desk, trapdoor moved, `nearestFree()` and an overlap escape in movement, `check_space.py` test |
| 6 | **Learning from other games** | Looked at popular escape games: speaker portraits above the text, clearer clue symbols, hint codes | portraits for every speaker, clue ↔ lock symbols, 3D object viewer with clues on the back |
| 7 | **"It must always be solvable"** | The raven's *Later* choice locked out the other choice | only choices with effects are recorded, 🔒 marks final choices, a **redeem dialogue** in every theme undoes the bad choice; full bug sweep (key handler leaks, co-op give-up, reaper robustness, logging crash, Pod labels with Korean names, English-only puzzles replaced with numbers) |
| 8 | **Two editions** | "Can people who just want to play get it without Kubernetes?" | web edition (rules in the browser), Windows `.exe`, standalone zip; the Kubernetes edition stays the main project |
| 9 | **Publishing** | GitHub repository, documentation in six languages, issue forms, two releases | this repository |

---

Next: [08 · Troubleshooting →](../08-Troubleshooting/README.md)
