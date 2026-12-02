# 🎮 ONCE UPON AN ESCAPE — Play v0.1.0

**English** · [한국어](#한국어) · [日本語](#日本語) · [简体中文](#简体中文) · [Español](#español) · [Français](#français)

A first-person 3D escape room in five fairy tales. **This release is for people who just want to play** — no Kubernetes needed.
Running it on a cluster? See **[☸️ Kubernetes v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/k8s-v0.1.0)**.

| Edition | Download | Needs | Co-op |
|---|---|---|---|
| 🌐 **Web** | [Play in your browser](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/) | a browser | — |
| 🪟 **Windows app** | [`OnceUponAnEscape-v0.1.0.exe`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe) | Windows 10/11 (64-bit) | ✅ LAN |
| 🐍 **Standalone** | [`ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) | Python 3.10+ **or** Docker | ✅ LAN |

**Quick start**
- **Windows:** download the `.exe` and double-click it. The first start downloads the 3D assets (a few minutes), then your browser opens. If SmartScreen appears: *More info → Run anyway* (the file is not code-signed yet).
- **Standalone:** unzip, then `start.bat` (Windows) · `./start.sh` (Linux/macOS) · `docker compose up -d --build`, and open http://localhost:8080/.
- **Co-op:** friends on the same network open `http://<your-IP>:8080/` and type the 4-letter code from your room.
- The browser needs internet in every edition (three.js and fonts come from a CDN).

**What's inside:** 5 themes × 4 areas · story with speaker portraits, diaries and choices · 3 endings per theme (a bad choice can always be undone) · number, letter, direction locks, puzzle boxes, mirrors, UV, item combining, a boss fight · hint phone · photo-scanned CC0 graphics · 23 achievements · character customization · shop · co-op up to 4 · 6 UI languages.

**Known issues:** theme story text is English in 日本語 / 简体中文 / Español / Français (menus are translated) · the `.exe` is not code-signed · the web edition has no co-op.

📖 [Get started](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/01-Get-Started/README.md) · [How to play](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/02-How-to-Play/README.md) · [Game guide](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/03-Game-Guide/README.md) · [Changelog](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/CHANGELOG/CHANGELOG.md) · [Report a problem](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)
🔐 Verify downloads with `SHA256SUMS.txt` below.

---

<details>
<summary><b>한국어</b></summary>

## 한국어

다섯 편의 동화 속 1인칭 3D 방탈출 게임이에요. **이 릴리즈는 게임만 즐기고 싶은 분을 위한 것**이에요. 쿠버네티스는 필요 없어요.
클러스터에서 돌리고 싶다면 **[☸️ Kubernetes v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/k8s-v0.1.0)**을 보세요.

| 판 | 다운로드 | 필요한 것 | 협동 |
|---|---|---|---|
| 🌐 **웹** | [브라우저에서 플레이](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/) | 브라우저 | — |
| 🪟 **Windows 앱** | [`OnceUponAnEscape-v0.1.0.exe`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe) | Windows 10/11 (64비트) | ✅ 같은 네트워크 |
| 🐍 **스탠드얼론** | [`ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) | Python 3.10+ **또는** Docker | ✅ 같은 네트워크 |

**빠른 시작**
- **Windows:** `.exe`를 받아 더블클릭하세요. 첫 실행 때 3D 에셋을 받고(몇 분) 브라우저가 열려요. SmartScreen이 뜨면 *추가 정보 → 실행*(아직 코드 서명이 없어요).
- **스탠드얼론:** 압축을 풀고 `start.bat`(Windows) · `./start.sh`(Linux/macOS) · `docker compose up -d --build` 후 http://localhost:8080/ 접속.
- **협동:** 같은 네트워크의 친구가 `http://<내-IP>:8080/`을 열고 내 방의 4글자 코드를 입력해요.
- 어느 판이든 브라우저는 인터넷이 필요해요(three.js와 글꼴을 CDN에서 받아요).

**들어 있는 것:** 테마 5개 × 구역 4개 · 화자 초상화, 일기, 선택이 있는 이야기 · 테마마다 엔딩 3개(나쁜 선택은 언제든 되돌릴 수 있어요) · 숫자·글자·방향 자물쇠, 퍼즐 상자, 거울, 자외선, 아이템 조합, 보스전 · 힌트폰 · 실사 스캔 CC0 그래픽 · 업적 23개 · 캐릭터 꾸미기 · 상점 · 최대 4명 협동 · UI 6개 언어.

**알려진 문제:** 日本語 / 简体中文 / Español / Français에서는 테마 이야기 글이 영어로 나와요(메뉴는 번역됨) · `.exe`는 코드 서명이 없어요 · 웹판에는 협동이 없어요.

📖 [시작하기](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/01-Get-Started/README/README.ko.md) · [플레이 방법](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/02-How-to-Play/README/README.ko.md) · [게임 가이드](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/03-Game-Guide/README/README.ko.md) · [변경 기록](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/CHANGELOG/CHANGELOG.ko.md) · [문제 신고](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)

</details>

<details>
<summary><b>日本語</b></summary>

## 日本語

5つの童話を舞台にした一人称 3D 脱出ゲームです。**このリリースはゲームだけを遊びたい方向け**で、Kubernetes は不要です。
クラスタで動かしたい場合は **[☸️ Kubernetes v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/k8s-v0.1.0)** をご覧ください。

| エディション | ダウンロード | 必要なもの | 協力プレイ |
|---|---|---|---|
| 🌐 **Web** | [ブラウザで遊ぶ](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/) | ブラウザ | — |
| 🪟 **Windows アプリ** | [`OnceUponAnEscape-v0.1.0.exe`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe) | Windows 10/11（64ビット） | ✅ LAN |
| 🐍 **スタンドアロン** | [`ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) | Python 3.10+ **または** Docker | ✅ LAN |

**クイックスタート**
- **Windows：** `.exe` をダウンロードしてダブルクリック。初回は 3D アセットをダウンロード（数分）してからブラウザが開きます。SmartScreen が出たら *詳細情報 → 実行*（まだコード署名がありません）。
- **スタンドアロン：** 解凍して `start.bat`（Windows）· `./start.sh`（Linux/macOS）· `docker compose up -d --build`、http://localhost:8080/ を開きます。
- **協力プレイ：** 同じネットワークの友だちが `http://<あなたのIP>:8080/` を開き、あなたの部屋の4文字コードを入力します。
- どのエディションでもブラウザにはインターネット接続が必要です（three.js とフォントを CDN から読み込みます）。

**内容：** 5テーマ × 4エリア · 話し手の肖像・日記・選択のあるストーリー · テーマごとに3つのエンディング（悪い選択はいつでも取り消せます）· 数字・文字・方向の錠、パズルボックス、鏡、UV、アイテムの組み合わせ、ボス戦 · ヒント電話 · フォトスキャンの CC0 グラフィック · 実績23個 · キャラクターのカスタマイズ · ショップ · 最大4人の協力プレイ · UI 6言語。

**既知の問題：** 日本語 / 简体中文 / Español / Français ではテーマのストーリー本文が英語です（メニューは翻訳済み）· `.exe` にコード署名がありません · Web 版には協力プレイがありません。

📖 [はじめに](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/01-Get-Started/README/README.ja.md) · [遊び方](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/02-How-to-Play/README/README.ja.md) · [ゲームガイド](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/03-Game-Guide/README/README.ja.md) · [変更履歴](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/CHANGELOG/CHANGELOG.ja.md) · [問題を報告](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)

</details>

<details>
<summary><b>简体中文</b></summary>

## 简体中文

以五个童话为舞台的第一人称 3D 密室逃脱游戏。**本发布面向只想玩游戏的玩家**，不需要 Kubernetes。
想在集群上运行？请看 **[☸️ Kubernetes v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/k8s-v0.1.0)**。

| 版本 | 下载 | 需要 | 合作 |
|---|---|---|---|
| 🌐 **网页版** | [在浏览器中游玩](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/) | 浏览器 | — |
| 🪟 **Windows 应用** | [`OnceUponAnEscape-v0.1.0.exe`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe) | Windows 10/11（64 位） | ✅ 局域网 |
| 🐍 **独立版** | [`ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) | Python 3.10+ **或** Docker | ✅ 局域网 |

**快速开始**
- **Windows：** 下载 `.exe` 并双击。首次启动会下载 3D 资源（几分钟），然后自动打开浏览器。若出现 SmartScreen：*更多信息 → 仍要运行*（文件暂未签名）。
- **独立版：** 解压后运行 `start.bat`（Windows）· `./start.sh`（Linux/macOS）· `docker compose up -d --build`，然后打开 http://localhost:8080/。
- **合作：** 同一网络的朋友打开 `http://<你的IP>:8080/`，输入你房间里的 4 位代码。
- 所有版本中浏览器都需要联网（three.js 和字体来自 CDN）。

**内容：** 5 个主题 × 4 个区域 · 带说话者头像、日记和选择的剧情 · 每个主题 3 种结局（坏选择随时可以挽回）· 数字锁、字母锁、方向锁、机关盒、镜子、紫外线、物品组合、Boss 战 · 提示电话 · 照片扫描的 CC0 画面 · 23 项成就 · 角色自定义 · 商店 · 最多 4 人合作 · 6 种界面语言。

**已知问题：** 在日本語 / 简体中文 / Español / Français 中主题剧情文本为英文（菜单已翻译）· `.exe` 未签名 · 网页版没有合作模式。

📖 [入门](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/01-Get-Started/README/README.zh-CN.md) · [玩法](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/02-How-to-Play/README/README.zh-CN.md) · [游戏指南](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/03-Game-Guide/README/README.zh-CN.md) · [更新日志](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/CHANGELOG/CHANGELOG.zh-CN.md) · [报告问题](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)

</details>

<details>
<summary><b>Español</b></summary>

## Español

Un escape room 3D en primera persona en cinco cuentos. **Este lanzamiento es para quien solo quiere jugar**: no hace falta Kubernetes.
¿Lo quieres en un clúster? Mira **[☸️ Kubernetes v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/k8s-v0.1.0)**.

| Edición | Descarga | Requisitos | Cooperativo |
|---|---|---|---|
| 🌐 **Web** | [Jugar en el navegador](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/) | un navegador | — |
| 🪟 **App de Windows** | [`OnceUponAnEscape-v0.1.0.exe`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe) | Windows 10/11 (64 bits) | ✅ LAN |
| 🐍 **Independiente** | [`ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) | Python 3.10+ **o** Docker | ✅ LAN |

**Inicio rápido**
- **Windows:** descarga el `.exe` y haz doble clic. El primer arranque descarga los recursos 3D (unos minutos) y luego abre el navegador. Si aparece SmartScreen: *Más información → Ejecutar de todas formas* (aún no tiene firma de código).
- **Independiente:** descomprime y ejecuta `start.bat` (Windows) · `./start.sh` (Linux/macOS) · `docker compose up -d --build`, y abre http://localhost:8080/.
- **Cooperativo:** tus amigos en la misma red abren `http://<tu-IP>:8080/` y escriben el código de 4 letras de tu sala.
- En todas las ediciones el navegador necesita internet (three.js y las fuentes vienen de un CDN).

**Contenido:** 5 temas × 4 zonas · historia con retratos, diarios y decisiones · 3 finales por tema (una mala decisión siempre se puede deshacer) · candados de números, letras y direcciones, cajas de acertijos, espejos, UV, combinar objetos, combate final · teléfono de pistas · gráficos CC0 fotoescaneados · 23 logros · personalización · tienda · cooperativo hasta 4 · 6 idiomas de interfaz.

**Problemas conocidos:** en 日本語 / 简体中文 / Español / Français la historia de los temas está en inglés (los menús están traducidos) · el `.exe` no tiene firma · la edición web no tiene cooperativo.

📖 [Primeros pasos](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/01-Get-Started/README/README.es.md) · [Cómo jugar](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/02-How-to-Play/README/README.es.md) · [Guía del juego](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/03-Game-Guide/README/README.es.md) · [Cambios](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/CHANGELOG/CHANGELOG.es.md) · [Informar de un problema](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)

</details>

<details>
<summary><b>Français</b></summary>

## Français

Un escape game 3D à la première personne dans cinq contes. **Cette version est pour celles et ceux qui veulent simplement jouer** : pas besoin de Kubernetes.
Pour l'installer sur un cluster, voir **[☸️ Kubernetes v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/k8s-v0.1.0)**.

| Édition | Téléchargement | Prérequis | Coop |
|---|---|---|---|
| 🌐 **Web** | [Jouer dans le navigateur](https://jongwooish.github.io/Kubernetes-ONCE-UPON-AN-ESCAPE/) | un navigateur | — |
| 🪟 **Application Windows** | [`OnceUponAnEscape-v0.1.0.exe`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/OnceUponAnEscape-v0.1.0.exe) | Windows 10/11 (64 bits) | ✅ LAN |
| 🐍 **Autonome** | [`ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/play-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-standalone.zip) | Python 3.10+ **ou** Docker | ✅ LAN |

**Démarrage rapide**
- **Windows :** téléchargez le `.exe` et double-cliquez. Le premier lancement télécharge les ressources 3D (quelques minutes), puis ouvre le navigateur. Si SmartScreen apparaît : *Informations complémentaires → Exécuter quand même* (le fichier n'est pas encore signé).
- **Autonome :** décompressez puis lancez `start.bat` (Windows) · `./start.sh` (Linux/macOS) · `docker compose up -d --build`, et ouvrez http://localhost:8080/.
- **Coop :** vos amis sur le même réseau ouvrent `http://<votre-IP>:8080/` et saisissent le code à 4 lettres de votre salle.
- Dans toutes les éditions, le navigateur a besoin d'internet (three.js et les polices viennent d'un CDN).

**Au programme :** 5 thèmes × 4 zones · histoire avec portraits, journaux et choix · 3 fins par thème (un mauvais choix peut toujours être réparé) · cadenas à chiffres, à lettres et à directions, boîtes à énigmes, miroirs, UV, combinaison d'objets, combat final · téléphone d'indices · graphismes CC0 photoscannés · 23 succès · personnalisation · boutique · coop jusqu'à 4 · 6 langues d'interface.

**Problèmes connus :** en 日本語 / 简体中文 / Español / Français, les histoires des thèmes sont en anglais (les menus sont traduits) · le `.exe` n'est pas signé · pas de coop dans l'édition web.

📖 [Démarrage](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/01-Get-Started/README/README.fr.md) · [Comment jouer](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/02-How-to-Play/README/README.fr.md) · [Guide du jeu](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/03-Game-Guide/README/README.fr.md) · [Modifications](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/CHANGELOG/CHANGELOG.fr.md) · [Signaler un problème](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)

</details>
