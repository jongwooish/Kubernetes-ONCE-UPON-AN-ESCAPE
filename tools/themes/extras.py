"""리서치 반영 추가 요소: 장치형 퍼즐 상자(여러 단계) + 숨은 기록, 돌발 연출, 구역 환경음.
gen.py 가 각 테마에 덧붙인다."""
from common import S, line, obj, msg

N = S


def pbox(oid, room, pos, rot, name, stages, back, diary, found_msg):
    return obj(oid, "puzzle_box", room, pos, rot, name, back_text=back, diary_after=diary,
               inspect={"text": N("여러 겹의 장치가 맞물린 상자. 옆면과 밑면에 무언가 새겨져 있다. 돌려 보자.",
                                  "A box of interlocking mechanisms. Something is engraved on its sides and bottom — turn it around."),
                        "open_text": N("비어 있는 상자. 장치들이 모두 풀려 있다.", "An empty box, every mechanism released.")},
               lock={"stages": [{"type": t, "length": len(a), "answer": a, "on_stage": [{"fx": {"sound": "chime"}}]} for t, a in stages],
                     "on_open": [{"reveal": diary + "_note"}, {"fx": {"sound": "chime", "lights": "flash"}}, msg(*found_msg)]})


def note(oid, room, pos, diary):
    return obj(oid, "note", room, pos, 0, N("상자 속 쪽지", "Note from the box"), hidden=True, diary=diary,
               inspect={"text": N("상자 깊숙이 접혀 있던 쪽지.", "A note folded deep inside the box.")})


FOUND = ("마지막 고리가 맞물리자 뚜껑이 스르르 열렸다. 안에 쪽지가 있다!", "The last ring clicks into place and the lid glides open. There's a note inside!")

EXTRAS = {
 "tower": {
  "objects": [pbox("tower_box", "stairs", [18.3, 0, 2.3], 30, N("놋쇠 고리 상자", "Brass-ring box"),
                   [("direction", "LRL"), ("digits", "18"), ("digits", "20")],
                   N("옆면 ①: ← → ←   옆면 ②: '탑에서 맞은 생일의 수'   밑면 ③: '멈춘 시계가 가리킨 분'",
                     "Side ①: ← → ←   Side ②: 'birthdays spent in the tower'   Bottom ③: 'the minute the stopped clock shows'"),
                   "d_lullaby", FOUND),
              note("d_lullaby_note", "stairs", [18.3, 0.33, 2.3], "d_lullaby")],
  "diaries": {"d_lullaby": {"title": N("숨겨진 자장가", "A hidden lullaby"),
                            "text": N("'잘 자라 우리 아가, 탑 위의 별아. 언젠가 등불이 너를 데리러 오리니.' — 마녀의 글씨가 아니다. 왕비의 글씨다.",
                                      "'Sleep, my little star atop the tower; one day the lanterns will come for you.' — not the witch's handwriting. The queen's.")}},
  "fx": {"trapdoor": {"sound": "thunder", "lights": "flash", "shake": 0.6}, "candelabra": {"sound": "whisper"}, "garden_door": {"sound": "creak"}},
  "ambience": {"top": ["wind", "clock"], "stairs": ["wind", "drip"], "cellar": ["drip", "drone"], "garden": ["wind", "birds"]},
  "solution": [["unlock", "tower_box", "LRL"], ["unlock", "tower_box", "18"], ["unlock", "tower_box", "20"], ["inspect", "d_lullaby_note"]],
 },
 "rose": {
  "objects": [pbox("rose_box", "library", [21.6, 0, -2.9], -20, N("장미 넝쿨 상자", "Rose-vine box"),
                   [("direction", "UUD"), ("digits", "20"), ("digits", "12")],
                   N("옆면 ①: 넝쿨 화살표 ↑ ↑ ↓   옆면 ②: '초상화 속 왕자의 나이'   밑면 ③: '저주가 시작된 시각(시)'",
                     "Side ①: vine arrows ↑ ↑ ↓   Side ②: 'the prince's age in the portrait'   Bottom ③: 'the hour the curse began'"),
                   "d_enchant", FOUND),
              note("d_enchant_note", "library", [21.6, 0.33, -2.9], "d_enchant")],
  "diaries": {"d_enchant": {"title": N("요정의 고백", "The fairy's confession"),
                            "text": N("'자정, 비를 피하러 온 늙은 거지를 그는 내쫓았다. 그 거지가 나였다. 저주는 벌이 아니라 기회였다.'",
                                      "'At midnight he turned away an old beggar seeking shelter from the rain. That beggar was me. The curse was not a punishment but a chance.'")}},
  "fx": {"library_door": {"sound": "creak"}, "tower_door": {"sound": "bell", "lights": "dim"}, "dome": {"sound": "chime", "lights": "flash"}},
  "ambience": {"hall": ["wind", "clock"], "library": ["fire"], "west": ["drone", "clock"], "rose_tower": ["drone", "wind"]},
  "solution": [["unlock", "rose_box", "UUD"], ["unlock", "rose_box", "20"], ["unlock", "rose_box", "12"], ["inspect", "d_enchant_note"]],
  "solution_at": "tower_door",
 },
 "candy": {
  "objects": [pbox("candy_box", "pantry", [21.6, 0, -1.6], 0, N("설탕 결정 상자", "Sugar-crystal box"),
                   [("direction", "DUD"), ("digits", "12"), ("digits", "4")],
                   N("옆면 ①: 설탕 화살표 ↓ ↑ ↓   옆면 ②: '잔치가 열리는 달'   밑면 ③: '빛나는 병의 수'",
                     "Side ①: sugar arrows ↓ ↑ ↓   Side ②: 'the month of the feast'   Bottom ③: 'how many jars glow'"),
                   "d_ida", FOUND),
              note("d_ida_note", "pantry", [21.6, 0.33, -1.6], "d_ida")],
  "diaries": {"d_ida": {"title": N("이다의 쪽지", "Ida's note"),
                        "text": N("'나는 빠져나갔어. 너도 할 수 있어. 소금, 조약돌, 그리고 절대 사탕을 먹지 말 것. — 이다'",
                                  "'I got out. You can too. Salt, pebbles, and never eat the candy. — Ida'")}},
  "fx": {"oven": {"sound": "creak", "lights": "flicker", "shake": 0.5}, "hansel": {"sound": "whisper", "lights": "dim"}, "cellar_hatch": {"sound": "creak"}},
  "ambience": {"kitchen": ["fire", "drone"], "pantry": ["drip", "drone"], "cage_room": ["drip", "drone"], "yard": ["wind"]},
  "solution": [["unlock", "candy_box", "DUD"], ["unlock", "candy_box", "12"], ["unlock", "candy_box", "4"], ["inspect", "d_ida_note"]],
  "solution_at": "rune",
 },
 "mirror": {
  "objects": [pbox("mirror_box", "cottage", [42.7, 0, 2.6], 200, N("난쟁이의 공구 상자", "The dwarfs' tool box"),
                   [("digits", "7"), ("direction", "LRLR"), ("digits", "3")],
                   N("옆면 ①: '우리 형제의 수'   옆면 ②: 곡괭이 자국 ← → ← →   밑면 ③: '회랑에서 돌린 거울의 수'",
                     "Side ①: 'how many brothers we are'   Side ②: pickaxe marks ← → ← →   Bottom ③: 'how many mirrors you turned in the hall'"),
                   "d_young_queen", FOUND),
              note("d_young_queen_note", "cottage", [42.7, 0.33, 2.6], "d_young_queen")],
  "diaries": {"d_young_queen": {"title": N("어린 왕비의 편지", "The young queen's letter"),
                                "text": N("'어머니, 오늘 거울이 저더러 이 나라에서 가장 아름답대요!' — 수십 년 전, 소녀였던 왕비가 쓴 편지. 거울은 언제나 누군가를 1등으로 만들고, 누군가를 버렸다.",
                                          "'Mother, today the mirror said I'm the fairest in the land!' — written decades ago by the queen as a girl. The mirror always crowned someone, and discarded someone.")}},
  "fx": {"hall_door": {"sound": "chime"}, "portal": {"lights": "flash", "sound": "whisper"}, "glade_door": {"sound": "creak"}},
  "ambience": {"chamber": ["clock"], "hall": ["drone"], "cottage": ["fire", "clock"], "glade": ["wind", "birds"]},
  "solution": [["unlock", "mirror_box", "7"], ["unlock", "mirror_box", "LRLR"], ["unlock", "mirror_box", "3"], ["inspect", "d_young_queen_note"]],
  "solution_at": "glade_door",
 },
 "midnight": {
  "objects": [pbox("midnight_box", "foyer", [23.0, 0, 2.6], -40, N("유리 장식 상자", "Glass-inlaid box"),
                   [("digits", "12"), ("direction", "URUR"), ("digits", "2")],
                   N("옆면 ①: '자정의 종소리 수'   옆면 ②: 춤 스텝 ↑ → ↑ →   밑면 ③: '유리구두는 몇 짝?'",
                     "Side ①: 'strokes at midnight'   Side ②: dance steps ↑ → ↑ →   Bottom ③: 'how many glass slippers?'"),
                   "d_stepmother", FOUND),
              note("d_stepmother_note", "foyer", [23.0, 0.33, 2.6], "d_stepmother")],
  "diaries": {"d_stepmother": {"title": N("새어머니의 일기", "The stepmother's diary"),
                               "text": N("'나도 한때는 재투성이였다. 아무도 나를 무도회에 데려가 주지 않았지. 그래서 내 딸들만은…' — 잉크가 번져 더 읽을 수 없다.",
                                         "'I too was once covered in cinders. No one ever took me to the ball. So my daughters, at least…' — the ink is smeared beyond reading.")}},
  "fx": {"attic_door": {"sound": "creak"}, "ball_doors": {"sound": "bell"}, "throne": {"sound": "thunder", "lights": "flicker", "shake": 1.0}},
  "ambience": {"attic": ["fire"], "foyer": ["ball"], "ballroom": ["ball", "clock"], "staircase": ["wind", "clock"]},
  "solution": [["unlock", "midnight_box", "12"], ["unlock", "midnight_box", "URUR"], ["unlock", "midnight_box", "2"], ["inspect", "d_stepmother_note"]],
  "solution_at": "ball_doors",
 },
}
# 탑 상자는 계단에 있으므로 철문(cellar_door) 열기 전에 푼다
EXTRAS["tower"]["solution_at"] = "cellar_door"


# 만회 대화: 나쁜 선택을 해도 진 엔딩 가능성은 언제나 열려 있다
def _redeem(nid, who, lines, label, effects, reply, needs):
    return {"id": nid, "who": who, "needs": needs, "lines": lines,
            "choices": [{"id": "redeem", "label": label, "effects": effects, "reply": reply},
                        {"id": "not_now", "label": N("아직은…", "Not yet…")}]}


REDEEM = {
 "tower": ("altar", _redeem("g_back", "NARR", [line("NARR", "품속의 마법서가 점점 무거워진다. 제단의 빈자리가 눈에 밟힌다.", "The grimoire grows heavier in your arms. The empty altar keeps catching your eye.")],
                            N("마법서를 제단에 돌려놓는다", "Return the grimoire to the altar"), [{"unflag": "took_grimoire"}],
                            [line("GIRL", "필요 없어. 난 내 힘으로 나갈 거야.", "I don't need it. I'll get out on my own.")], ["took_grimoire"])),
 "rose": ("west_door", _redeem("b2", "BEAST", [line("BEAST", "…네 눈빛이 흔들리는군. 아까 그 말, 진심이었나?", "…Your eyes waver. Did you mean what you said?")],
                               N("거짓말이었다고 고백하고, 진심으로 약속한다", "Confess the lie and make a true promise"), [{"unflag": "lied"}, {"flag": "promised"}],
                               [line("BEAST", "…솔직하군. 그 약속, 이번엔 믿어 보지.", "…Honest, at least. This time I'll believe your promise.")], ["lied"])),
 "candy": ("hansel", _redeem("h3", "HANSEL", [line("HANSEL", "그레텔, 입에서 사탕 냄새가 나! 마녀의 사탕을 먹으면 마녀처럼 변한대!", "Gretel, you smell of candy! They say eating her sweets turns you into a witch!")],
                               N("헨젤의 말대로 침을 뱉고 입을 헹군다", "Spit it out and rinse your mouth like Hansel says"), [{"unflag": "ate_candy"}],
                               [line("HANSEL", "됐어. 이제 괜찮을 거야.", "There. You'll be fine now.")], ["ate_candy"])),
 "mirror": ("coffin", _redeem("g2", "NARR", [line("NARR", "머리 위의 왕관이 차갑게 조여 온다. 유리관 속 소녀는 아직 숨을 쉬지 않는다.", "The crown tightens coldly on your head. The girl in the coffin still isn't breathing.")],
                                N("왕관을 내려놓고, 유리관을 들어 올린다", "Set down the crown and lift the coffin"), [{"unflag": "took_crown"}, {"flag": "woke_snow"}],
                                [line("NARR", "왕관이 풀 위로 굴렀다. 관이 기울자 사과 조각이 떨어지고, 소녀가 숨을 쉬었다.", "The crown rolls into the grass. The coffin tilts, the apple piece falls free, and the girl breathes.")], ["took_crown"])),
 "midnight": ("sister", _redeem("s2", "SISTER", [line("SISTER", "…아직 할 말이 남았어?", "…Is there something else?")],
                                  N("비웃은 걸 사과한다", "Apologize for mocking her"), [{"unflag": "mocked"}, {"flag": "forgave"}],
                                  [line("SISTER", "…나도 미안해. 정말로.", "…I'm sorry too. Truly.")], ["mocked"])),
}


def apply(t):
    ex = EXTRAS.get(t["id"])
    if not ex:
        return
    if t["id"] in REDEEM:
        oid, node = REDEEM[t["id"]]
        o = next(x for x in t["objects"] if x["id"] == oid)
        o.setdefault("talk", []).append(node)
    t["objects"] += ex["objects"]
    t.setdefault("diaries", {}).update(ex["diaries"])
    for o in t["objects"]:
        fx = ex["fx"].get(o["id"])
        if fx:
            for spec, key in (("lock", "on_open"), ("use", "on_use")):
                if spec in o:
                    o[spec].setdefault(key, []).insert(0, {"fx": fx})
    for r in t["rooms"]:
        r["ambience"] = ex["ambience"].get(r["id"], [])
    sol = t["solution"]
    at = next((i for i, s in enumerate(sol) if len(s) > 1 and s[1] == ex["solution_at"]), len(sol) - 1)
    t["solution"] = sol[:at] + ex["solution"] + sol[at:]
