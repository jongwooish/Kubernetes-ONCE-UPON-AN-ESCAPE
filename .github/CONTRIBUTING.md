# Contributing to ONCE UPON AN ESCAPE

[English](#contributing-to-once-upon-an-escape) · [한국어](#기여-안내)

Thanks for helping! Issues and pull requests are welcome in English, 한국어, 日本語, 简体中文, Español or Français.

## Reporting

Read the [issue guide](issue-guide/ISSUE_GUIDE.md), then [open an issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose) with one of the forms:

- **🐞 Game bug** — crashes, freezes, broken visuals, controls
- **🧩 Puzzle or story problem** — clues, locks, hints, dialogue, endings, translations (put spoilers in `<details>`)
- **☸️ Install / Kubernetes / Docker problem** — cluster scripts, deploy, room Pods, Docker, the `.exe`
- **💡 Idea or translation**

Remove passwords, keys and personal paths before pasting logs. Security problems go through [SECURITY.md](SECURITY.md).

## Run it locally

```bash
python3 scripts/fetch_assets.py                    # once; optional (built-in shapes without it)
ESCAPE_SESSION_PODS=0 python3 -m server.main       # http://localhost:8080/
```

## Before a pull request

```bash
python3 tools/themes/test_v2.py          # PROBLEMS: 0
python3 tools/themes/check_space.py      # SPACE PROBLEMS: 0
bash -n cluster/*/*.sh scripts/*.sh
python3 tools/build_static.py /tmp/site --no-assets   # the web edition still builds
```

Rules of the project:

- **Python standard library only** on the server — no new dependencies.
- **Answers stay on the server**: anything secret in a theme must be removed by `themes.public()`.
- **Always solvable**: a choice must never make the escape or the true ending impossible; give bad choices a way back.
- **No English-only puzzles**: use numbers, symbols or directions so every language can solve them.
- Edit themes in `tools/themes/theme_*.py` and regenerate with `gen.py`; do not edit `data/themes/*/theme.json` by hand.
- UI text goes into `tools/themes/ui_keys.py` with all six languages.
- Documentation: English file first, then `README/README.<lang>.md` for ko, ja, zh-CN, es, fr. Keep the language bar on top.
- One topic per commit, written in the imperative (`fix(room): …`, `docs(concepts): …`).

## Translations

The menus are translated into six languages. Theme story text exists in Korean and English; Japanese, Chinese, Spanish and French translations of the stories are very welcome — open a **💡 Idea or translation** issue first so work is not duplicated.

---

# 기여 안내

도와주셔서 고마워요! 이슈와 Pull Request는 English, 한국어, 日本語, 简体中文, Español, Français 모두 환영해요.

## 신고

[이슈 작성 가이드](issue-guide/ISSUE_GUIDE.ko.md)를 읽고 양식 하나를 골라 [이슈를 열어 주세요](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose). 로그를 붙이기 전에 비밀번호, 키, 개인 경로를 지워 주세요. 보안 문제는 [SECURITY.md](SECURITY.md)로 알려 주세요.

## 로컬에서 실행

```bash
python3 scripts/fetch_assets.py                    # 한 번만, 선택 (없으면 기본 모양)
ESCAPE_SESSION_PODS=0 python3 -m server.main       # http://localhost:8080/
```

## Pull Request 전에

위의 테스트 네 가지(`test_v2.py`, `check_space.py`, `bash -n`, `build_static.py`)를 돌려 주세요. 프로젝트 규칙:

- 서버는 **Python 표준 라이브러리만** — 새 의존성 없음.
- **정답은 서버에만**: 테마의 비밀은 모두 `themes.public()`이 지워야 해요.
- **항상 풀 수 있게**: 어떤 선택도 탈출이나 진 엔딩을 불가능하게 만들면 안 돼요. 나쁜 선택에는 되돌릴 길을 주세요.
- **영어에만 기대는 퍼즐 금지**: 숫자, 기호, 방향을 써서 어느 언어로든 풀 수 있게.
- 테마는 `tools/themes/theme_*.py`에서 고치고 `gen.py`로 다시 만들어요. `data/themes/*/theme.json`을 손으로 고치지 마세요.
- UI 문구는 6개 언어 모두 `tools/themes/ui_keys.py`에.
- 문서: 영어 파일 먼저, 그다음 ko, ja, zh-CN, es, fr용 `README/README.<lang>.md`. 위쪽 언어 막대를 유지해요.
- 커밋 하나에 주제 하나 (`fix(room): …`, `docs(concepts): …`).

## 번역

메뉴는 6개 언어로 번역돼 있어요. 테마 이야기 글은 한국어와 영어로 있고, 일본어·중국어·스페인어·프랑스어 이야기 번역을 크게 환영해요. 작업이 겹치지 않도록 먼저 **💡 Idea or translation** 이슈를 열어 주세요.
