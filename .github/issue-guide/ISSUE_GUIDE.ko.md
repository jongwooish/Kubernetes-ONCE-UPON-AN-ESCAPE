# 📌 이슈 작성 가이드

[English](ISSUE_GUIDE.md) | **한국어** | [日本語](ISSUE_GUIDE.ja.md) | [简体中文](ISSUE_GUIDE.zh-CN.md) | [Español](ISSUE_GUIDE.es.md) | [Français](ISSUE_GUIDE.fr.md)

안녕하세요, 플레이해 주셔서 고마워요! 👋
ONCE UPON AN ESCAPE는 플레이어와 클러스터를 만드는 분들이 무엇이 잘못됐고 무엇을 바라는지 알려 줄 때 좋아져요. 한 줄짜리 신고도 모두 소중해요. 이 페이지는 빨리 해결되는 이슈를 쓰는 방법을 알려 드려요. **6개 언어 중 아무 언어로 써도 괜찮아요.**

### 여기에 올릴 수 있는 것

- 🐞 **게임이 고장 났어요**: 검은 화면, 멈춤, 캐릭터가 끼임, 눌러도 반응 없는 버튼
- 🧩 **퍼즐이나 이야기가 이상해요**: 자물쇠와 맞지 않는 단서, 막다른 길, 오타, 헷갈리는 힌트, 번역 실수
- ☸️ **설치, 쿠버네티스, Docker 문제**: 클러스터 스크립트, 배포 스크립트, 방 Pod, Windows 앱, 스탠드얼론판
- 💡 **아이디어와 번역**: 새 테마, 기능, 더 나은 문장, 이야기 글 번역
- ❓ **질문**: 버그인지 모르겠나요? 그래도 물어보세요. 아무도 뭐라 하지 않아요.

### 올리기 전에 (2분)

1. **판과 버전 확인**: 받은 파일 이름(`…-v0.1.0…`)이나 `curl -s http://<서버>/api/health` → `"version": "0.1.0"`. 더 새로운 [릴리즈](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases)가 있으면 먼저 그걸로 해 보세요.
2. **[문제 해결](../../docs/08-Troubleshooting/README/README.ko.md) 보기**: 설치와 클러스터 문제 대부분이 스크린샷과 함께 있어요.
3. **[기존 이슈](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues?q=is%3Aissue) 검색**: 누가 이미 신고했다면 새 이슈 대신 👍를 누르거나 내 상황을 댓글로 남겨 주세요.

### 알맞은 양식 고르기

**[New issue](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)**를 누르고 고르세요.

| 이런 경우 | 고를 양식 |
|---|---|
| 게임이 멈추거나, 깨져 보이거나, 조작이 안 될 때 | **🐞 Game bug / 게임 버그** |
| 퍼즐, 단서, 힌트, 대사, 엔딩, 번역이 이상할 때 | **🧩 Puzzle or story problem / 퍼즐·이야기 문제** |
| 설치, 클러스터, 배포, 방 Pod, Docker, `.exe`가 문제일 때 | **☸️ Install / Kubernetes / Docker problem / 설치·쿠버네티스·Docker 문제** |
| 아이디어가 있거나 번역을 돕고 싶을 때 | **💡 Idea or translation / 아이디어·번역** |

잘 모르겠으면 가장 가까운 걸 고르세요. 필요하면 저희가 옮길게요.

### 좋은 신고에 들어가는 것

- **판**: 웹, Windows 앱, 스탠드얼론(Python / Docker), 쿠버네티스
- **일어난 곳**: 테마와 구역(예: *거울 속의 왕비 → 거울의 회랑*), 또는 스크립트와 단계(`build-and-deploy.sh [3/6]`)
- **한 일, 기대한 결과, 실제로 일어난 일**
- 게임은 **스크린샷**, 명령은 **텍스트 출력**(스크린샷은 덤으로 좋아요)
- 게임 버그는 브라우저와 OS, 클러스터 문제는 노드 OS와 쿠버네티스 버전

퍼즐 신고에는 스포일러가 있을 수 있어요. 다른 사람이 스포일러를 보지 않도록 접어 주세요.

```markdown
<details><summary>스포일러</summary>

1234를 넣어 봤는데, 왜냐하면 …

</details>
```

쿠버네티스 신고에 쓸모 있는 명령(`kube-cp`에서 실행):

```bash
kubectl get nodes -o wide
kubectl -n escape-system get pods,svc -o wide
kubectl -n escape-system logs deploy/escape-lobby --tail=100
kubectl -n escape-rooms get pods -o wide
kubectl -n escape-rooms describe pod <방-pod> | tail -20
```

게임 버그는 브라우저의 `F12 → Console`에 진짜 오류가 보이는 경우가 많아요.

### 🔒 비밀을 지켜 주세요

로그와 스크린샷에는 공개하고 싶지 않은 것이 들어 있을 수 있어요. 올리기 전에 지우거나 가려 주세요.

- 비밀번호(예: VM의 root 비밀번호), SSH 키, 토큰
- 공인 IP 주소, 실명, 회사 이름
- 내 사용자 이름이 들어간 폴더 경로(`~`나 `%USERPROFILE%`로 바꾸기)

`192.168.x.x` 같은 사설 실습 주소는 괜찮아요.
**보안 문제**를 찾았나요? 공개로 올리지 말고 [SECURITY.md](../SECURITY.md)를 따라 주세요.

### 그다음은

- 모든 이슈를 읽고 라벨(`bug`, `puzzle`, `install`, `enhancement`, `translation`, …)을 붙여요.
- 개인 오픈소스 프로젝트라서 답이 며칠 걸릴 수 있어요. 기다려 주셔서 고마워요.
- 추가 질문을 할 수 있어요. 답해 주시는 게 가장 빨리 고치는 길인 경우가 많아요.
- 수정 사항은 [변경 기록](../../CHANGELOG/CHANGELOG.ko.md)에 적고 [Releases](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases)에서 알려요. **Watch → Custom → Releases**를 누르면 알림을 받을 수 있어요.
