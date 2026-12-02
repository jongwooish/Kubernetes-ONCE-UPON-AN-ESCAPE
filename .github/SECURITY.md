# Security policy

[English](#security-policy) · [한국어](#보안-정책)

ONCE UPON AN ESCAPE runs a web server and, in the Kubernetes edition, a lobby that may create and delete Pods. Security reports matter.

## What counts

- The lobby's ServiceAccount able to do more than manage Pods in `escape-rooms` (for example through a crafted request)
- A request that makes the lobby create a Pod with a spec other than the generated room Pod (image, command, volumes, privileges)
- Reading or writing files outside `web/`, the save folder or the custom-theme folder (path traversal)
- Lock answers, hints or solutions reaching the browser in the server editions
- One player reading or changing another player's profile in a way the game does not intend
- The Windows app or the release workflow shipping something other than the published source, or checksums that do not match

Nicknames are not accounts and have no password; anyone who knows a nickname can play as that player. This is by design for a local lab and LAN parties. **Do not expose the game to the internet without your own access control.**

## How to report

Use GitHub's private reporting: open the **Security** tab of this repository and click **Report a vulnerability**. Please do not open a public issue with details.

If that button is not available, open a short public issue that says only "security report, please contact me", without any details.

## Supported versions

| Version | Releases | Status |
|---|---|---|
| 0.1.x | `play-v0.1.0`, `k8s-v0.1.0` | ✅ Supported |

---

# 보안 정책

ONCE UPON AN ESCAPE는 웹 서버를 돌리고, 쿠버네티스판에서는 Pod를 만들고 지울 수 있는 로비를 돌려요. 보안 신고는 중요해요.

## 해당하는 것

- 로비의 ServiceAccount가 `escape-rooms`의 Pod 관리 말고 다른 일을 할 수 있는 경우 (예: 조작한 요청으로)
- 요청 하나로 로비가 자동 생성된 방 Pod와 다른 명세(이미지, 명령, 볼륨, 권한)의 Pod를 만드는 경우
- `web/`, 저장 폴더, 사용자 테마 폴더 밖의 파일을 읽거나 쓰는 경우 (경로 조작)
- 서버가 있는 판에서 자물쇠 정답, 힌트, 풀이가 브라우저로 새는 경우
- 게임이 의도하지 않은 방식으로 다른 플레이어의 프로필을 읽거나 바꾸는 경우
- Windows 앱이나 릴리즈 워크플로가 공개된 소스와 다른 것을 배포하거나, 체크섬이 맞지 않는 경우

닉네임은 계정이 아니고 비밀번호도 없어요. 닉네임을 알면 누구나 그 플레이어로 플레이할 수 있어요. 로컬 실습과 같은 네트워크 게임을 위한 설계예요. **따로 접근 제어 없이 게임을 인터넷에 공개하지 마세요.**

## 신고 방법

GitHub 비공개 신고를 써 주세요. 이 저장소의 **Security** 탭에서 **Report a vulnerability**를 누르면 돼요. 자세한 내용을 공개 이슈로 올리지 말아 주세요.

그 버튼이 없다면, 자세한 내용 없이 "보안 신고, 연락 부탁드려요"라고만 적은 짧은 공개 이슈를 열어 주세요.

## 지원 버전

| 버전 | 릴리즈 | 상태 |
|---|---|---|
| 0.1.x | `play-v0.1.0`, `k8s-v0.1.0` | ✅ 지원 |
