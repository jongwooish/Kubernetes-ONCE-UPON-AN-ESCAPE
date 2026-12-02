# ☸️ ONCE UPON AN ESCAPE — Kubernetes v0.1.0

**English** · [한국어](#한국어) · [日本語](#日本語) · [简体中文](#简体中文) · [Español](#español) · [Français](#français)

A first-person 3D escape room where **every booking becomes its own Kubernetes Pod**. This release is the cluster edition: scripts to build a three-node kubeadm cluster on VMware, the game image sources and the manifest.
Only want to play? See **[🎮 Play v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0)**.

**Download:** [`ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip) — one folder `once-upon-an-escape/` with `cluster/`, `k8s/`, `scripts/`, `server/`, `web/`, `data/`, `examples/`, `Dockerfile`.

**You need:** VMware Workstation (or any hypervisor), 3 × Debian 13 VMs (2 vCPU, 2–4 GB RAM), internet.
**Tested with:** Kubernetes 1.34.13 · containerd (Debian) · Calico v3.31.5 · MetalLB v0.14.8 · Podman.

```bash
# on kube-cp, as root
unzip ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip && cd once-upon-an-escape
bash scripts/build-and-deploy.sh            # DISTRIBUTE=0 keeps every room on kube-cp
# → http://192.168.126.100/
```

> ⚠️ `192.168.126.0/24` is the author's VMware NAT subnet. Check yours first: [Cluster setup → Check your subnet first](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/06-Configuration/01-Cluster-Setup/README.md#check-your-subnet-first).

**What's inside**
- `cluster/01–06`: node prep, containerd (systemd cgroups, CNI `bin_dir`), kubeadm 1.34, Calico with Pod CIDR `10.244.0.0/16`, MetalLB L2 pool, test app.
- `k8s/escape.yaml`: namespaces `escape-system` / `escape-rooms`, least-privilege RBAC, lobby Deployment, LoadBalancer Service.
- **Room Pods**: created per booking via the API, readiness-gated, spread with anti-affinity, deleted when the last player leaves; fallback to in-memory rooms; three clean-up safety nets.
- Custom themes from a ConfigMap; example `examples/custom-theme/lantern.json`.
- The same game as the Play release: 5 themes × 4 areas, 3 endings each, co-op up to 4, 6 UI languages.

**Known issues:** active games are lost when the lobby restarts (sessions live in memory, so `replicas: 1`) · theme story text is English in 日本語 / 简体中文 / Español / Français.

📖 [Concepts](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/04-Concepts/README.md) · [Architecture](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/05-Architecture/README.md) · [Configuration](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/06-Configuration/README.md) · [Sessions](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/07-Sessions/README.md) · [Troubleshooting](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/08-Troubleshooting/README.md) · [Changelog](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/CHANGELOG/CHANGELOG.md) · [Report a problem](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)
🔐 Verify the download with `SHA256SUMS.txt` below.

---

<details>
<summary><b>한국어</b></summary>

## 한국어

**예약 하나하나가 쿠버네티스 Pod가 되는** 1인칭 3D 방탈출 게임이에요. 이 릴리즈는 클러스터판이에요. VMware에 노드 3대 kubeadm 클러스터를 만드는 스크립트, 게임 이미지 소스, 매니페스트가 들어 있어요.
게임만 하고 싶다면 **[🎮 Play v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0)**을 보세요.

**다운로드:** [`ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip) — 폴더 `once-upon-an-escape/` 하나에 `cluster/`, `k8s/`, `scripts/`, `server/`, `web/`, `data/`, `examples/`, `Dockerfile`.

**필요한 것:** VMware Workstation(또는 다른 하이퍼바이저), Debian 13 VM 3대(vCPU 2, RAM 2–4 GB), 인터넷.
**테스트 환경:** 쿠버네티스 1.34.13 · containerd(Debian) · Calico v3.31.5 · MetalLB v0.14.8 · Podman.

```bash
# on kube-cp, as root
unzip ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip && cd once-upon-an-escape
bash scripts/build-and-deploy.sh            # DISTRIBUTE=0 keeps every room on kube-cp
# → http://192.168.126.100/
```

> ⚠️ `192.168.126.0/24`는 제작자 PC의 VMware NAT 대역이에요. 먼저 내 대역을 확인하세요: [클러스터 구축 → 먼저 대역 확인하기](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/06-Configuration/01-Cluster-Setup/README/README.ko.md#먼저-대역-확인하기).

**들어 있는 것**
- `cluster/01–06`: 노드 준비, containerd(systemd cgroup, CNI `bin_dir`), kubeadm 1.34, Pod 대역 `10.244.0.0/16`의 Calico, MetalLB L2 풀, 테스트 앱.
- `k8s/escape.yaml`: 네임스페이스 `escape-system` / `escape-rooms`, 최소 권한 RBAC, 로비 Deployment, LoadBalancer Service.
- **방 Pod**: 예약마다 API로 생성, readiness를 기다린 뒤 입장, 안티 어피니티로 분산, 마지막 플레이어가 나가면 삭제. 메모리 안 방으로 대신하기, 정리 안전장치 3개.
- ConfigMap으로 사용자 테마, 예제 `examples/custom-theme/lantern.json`.
- Play 릴리즈와 같은 게임: 테마 5개 × 구역 4개, 테마마다 엔딩 3개, 최대 4명 협동, UI 6개 언어.

**알려진 문제:** 로비가 재시작되면 진행 중인 게임이 사라져요(세션이 메모리에 있어서 `replicas: 1`) · 日本語 / 简体中文 / Español / Français에서는 테마 이야기 글이 영어예요.

📖 [개념](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/04-Concepts/README/README.ko.md) · [구조](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/05-Architecture/README/README.ko.md) · [구성](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/06-Configuration/README/README.ko.md) · [세션](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/07-Sessions/README/README.ko.md) · [문제 해결](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/08-Troubleshooting/README/README.ko.md) · [변경 기록](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/CHANGELOG/CHANGELOG.ko.md) · [문제 신고](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)

</details>

<details>
<summary><b>日本語</b></summary>

## 日本語

**予約ひとつひとつが Kubernetes の Pod になる**一人称 3D 脱出ゲームです。このリリースはクラスタ版で、VMware 上に3ノードの kubeadm クラスタを作るスクリプト、ゲームイメージのソース、マニフェストが入っています。
ゲームだけ遊びたい方は **[🎮 Play v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0)** へ。

**ダウンロード：** [`ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip) — フォルダ `once-upon-an-escape/` に `cluster/`、`k8s/`、`scripts/`、`server/`、`web/`、`data/`、`examples/`、`Dockerfile`。

**必要なもの：** VMware Workstation（または他のハイパーバイザー）、Debian 13 の VM 3台（vCPU 2、RAM 2–4 GB）、インターネット。
**テスト環境：** Kubernetes 1.34.13 · containerd（Debian）· Calico v3.31.5 · MetalLB v0.14.8 · Podman。

```bash
# on kube-cp, as root
unzip ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip && cd once-upon-an-escape
bash scripts/build-and-deploy.sh            # DISTRIBUTE=0 keeps every room on kube-cp
# → http://192.168.126.100/
```

> ⚠️ `192.168.126.0/24` は作者の VMware NAT サブネットです。まずご自分のサブネットを確認してください：[クラスタ構築 → サブネットの確認](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/06-Configuration/01-Cluster-Setup/README/README.ja.md)。

**内容**
- `cluster/01–06`：ノード準備、containerd（systemd cgroup、CNI `bin_dir`）、kubeadm 1.34、Pod CIDR `10.244.0.0/16` の Calico、MetalLB の L2 プール、テストアプリ。
- `k8s/escape.yaml`：名前空間 `escape-system` / `escape-rooms`、最小権限の RBAC、ロビーの Deployment、LoadBalancer Service。
- **ルーム Pod**：予約ごとに API で作成、readiness を待ってから入室、アンチアフィニティで分散、最後のプレイヤーが退出すると削除。メモリ内ルームへの代替、後片付けの安全網3つ。
- ConfigMap によるカスタムテーマ、サンプル `examples/custom-theme/lantern.json`。
- Play リリースと同じゲーム：5テーマ × 4エリア、各3エンディング、最大4人の協力プレイ、UI 6言語。

**既知の問題：** ロビーが再起動すると進行中のゲームは失われます（セッションがメモリ上のため `replicas: 1`）· 日本語 / 简体中文 / Español / Français ではテーマのストーリー本文が英語です。

📖 [概念](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/04-Concepts/README/README.ja.md) · [アーキテクチャ](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/05-Architecture/README/README.ja.md) · [構成](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/06-Configuration/README/README.ja.md) · [セッション](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/07-Sessions/README/README.ja.md) · [トラブルシューティング](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/08-Troubleshooting/README/README.ja.md) · [変更履歴](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/CHANGELOG/CHANGELOG.ja.md) · [問題を報告](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)

</details>

<details>
<summary><b>简体中文</b></summary>

## 简体中文

一款**每次预约都会变成独立 Kubernetes Pod** 的第一人称 3D 密室逃脱游戏。本发布是集群版：包含在 VMware 上搭建三节点 kubeadm 集群的脚本、游戏镜像源码和清单文件。
只想玩游戏？请看 **[🎮 Play v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0)**。

**下载：** [`ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip) —— 一个文件夹 `once-upon-an-escape/`，包含 `cluster/`、`k8s/`、`scripts/`、`server/`、`web/`、`data/`、`examples/`、`Dockerfile`。

**需要：** VMware Workstation（或其他虚拟化软件）、3 台 Debian 13 虚拟机（2 vCPU，2–4 GB 内存）、互联网。
**测试环境：** Kubernetes 1.34.13 · containerd（Debian）· Calico v3.31.5 · MetalLB v0.14.8 · Podman。

```bash
# on kube-cp, as root
unzip ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip && cd once-upon-an-escape
bash scripts/build-and-deploy.sh            # DISTRIBUTE=0 keeps every room on kube-cp
# → http://192.168.126.100/
```

> ⚠️ `192.168.126.0/24` 是作者电脑的 VMware NAT 网段。请先确认你的网段：[集群搭建 → 先确认网段](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/06-Configuration/01-Cluster-Setup/README/README.zh-CN.md)。

**内容**
- `cluster/01–06`：节点准备、containerd（systemd cgroup、CNI `bin_dir`）、kubeadm 1.34、Pod CIDR 为 `10.244.0.0/16` 的 Calico、MetalLB L2 地址池、测试应用。
- `k8s/escape.yaml`：命名空间 `escape-system` / `escape-rooms`、最小权限 RBAC、大厅 Deployment、LoadBalancer Service。
- **房间 Pod**：每次预约通过 API 创建，就绪后才进入，用反亲和性分散，最后一名玩家离开时删除；可退回内存中的房间；三道清理保障。
- 通过 ConfigMap 加载自定义主题，示例 `examples/custom-theme/lantern.json`。
- 与 Play 发布相同的游戏：5 个主题 × 4 个区域，每个 3 种结局，最多 4 人合作，6 种界面语言。

**已知问题：** 大厅重启时进行中的游戏会丢失（会话在内存中，因此 `replicas: 1`）· 在日本語 / 简体中文 / Español / Français 中主题剧情文本为英文。

📖 [概念](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/04-Concepts/README/README.zh-CN.md) · [架构](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/05-Architecture/README/README.zh-CN.md) · [配置](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/06-Configuration/README/README.zh-CN.md) · [会话](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/07-Sessions/README/README.zh-CN.md) · [故障排查](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/08-Troubleshooting/README/README.zh-CN.md) · [更新日志](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/CHANGELOG/CHANGELOG.zh-CN.md) · [报告问题](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)

</details>

<details>
<summary><b>Español</b></summary>

## Español

Un escape room 3D en primera persona donde **cada reserva se convierte en su propio Pod de Kubernetes**. Este lanzamiento es la edición de clúster: scripts para montar un clúster kubeadm de tres nodos en VMware, el código de la imagen del juego y el manifiesto.
¿Solo quieres jugar? Mira **[🎮 Play v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0)**.

**Descarga:** [`ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip) — una carpeta `once-upon-an-escape/` con `cluster/`, `k8s/`, `scripts/`, `server/`, `web/`, `data/`, `examples/` y `Dockerfile`.

**Necesitas:** VMware Workstation (u otro hipervisor), 3 VMs con Debian 13 (2 vCPU, 2–4 GB de RAM), internet.
**Probado con:** Kubernetes 1.34.13 · containerd (Debian) · Calico v3.31.5 · MetalLB v0.14.8 · Podman.

```bash
# on kube-cp, as root
unzip ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip && cd once-upon-an-escape
bash scripts/build-and-deploy.sh            # DISTRIBUTE=0 keeps every room on kube-cp
# → http://192.168.126.100/
```

> ⚠️ `192.168.126.0/24` es la subred NAT de VMware del autor. Comprueba la tuya primero: [Montar el clúster → comprobar la subred](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/06-Configuration/01-Cluster-Setup/README/README.es.md).

**Contenido**
- `cluster/01–06`: preparación de nodos, containerd (cgroups de systemd, `bin_dir` de CNI), kubeadm 1.34, Calico con Pod CIDR `10.244.0.0/16`, pool L2 de MetalLB, aplicación de prueba.
- `k8s/escape.yaml`: espacios de nombres `escape-system` / `escape-rooms`, RBAC de privilegio mínimo, Deployment del vestíbulo, Service LoadBalancer.
- **Pods de sala**: creados por reserva mediante la API, se entra cuando están listos, repartidos con antiafinidad, borrados cuando sale el último jugador; alternativa en memoria; tres redes de seguridad de limpieza.
- Temas personalizados desde un ConfigMap; ejemplo `examples/custom-theme/lantern.json`.
- El mismo juego que el lanzamiento Play: 5 temas × 4 zonas, 3 finales cada uno, cooperativo hasta 4, 6 idiomas de interfaz.

**Problemas conocidos:** las partidas en curso se pierden si el vestíbulo se reinicia (las sesiones están en memoria, por eso `replicas: 1`) · en 日本語 / 简体中文 / Español / Français la historia de los temas está en inglés.

📖 [Conceptos](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/04-Concepts/README/README.es.md) · [Arquitectura](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/05-Architecture/README/README.es.md) · [Configuración](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/06-Configuration/README/README.es.md) · [Sesiones](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/07-Sessions/README/README.es.md) · [Solución de problemas](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/08-Troubleshooting/README/README.es.md) · [Cambios](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/CHANGELOG/CHANGELOG.es.md) · [Informar de un problema](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)

</details>

<details>
<summary><b>Français</b></summary>

## Français

Un escape game 3D à la première personne où **chaque réservation devient son propre Pod Kubernetes**. Cette version est l'édition cluster : scripts pour monter un cluster kubeadm à trois nœuds sur VMware, sources de l'image du jeu et manifeste.
Vous voulez seulement jouer ? Voir **[🎮 Play v0.1.0](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/tag/play-v0.1.0)**.

**Téléchargement :** [`ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip`](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/releases/download/k8s-v0.1.0/ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip) — un dossier `once-upon-an-escape/` avec `cluster/`, `k8s/`, `scripts/`, `server/`, `web/`, `data/`, `examples/` et `Dockerfile`.

**Il vous faut :** VMware Workstation (ou un autre hyperviseur), 3 VMs Debian 13 (2 vCPU, 2–4 Go de RAM), internet.
**Testé avec :** Kubernetes 1.34.13 · containerd (Debian) · Calico v3.31.5 · MetalLB v0.14.8 · Podman.

```bash
# on kube-cp, as root
unzip ONCE-UPON-AN-ESCAPE-v0.1.0-k8s.zip && cd once-upon-an-escape
bash scripts/build-and-deploy.sh            # DISTRIBUTE=0 keeps every room on kube-cp
# → http://192.168.126.100/
```

> ⚠️ `192.168.126.0/24` est le sous-réseau NAT VMware de l'auteur. Vérifiez d'abord le vôtre : [Monter le cluster → vérifier le sous-réseau](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/06-Configuration/01-Cluster-Setup/README/README.fr.md).

**Contenu**
- `cluster/01–06` : préparation des nœuds, containerd (cgroups systemd, `bin_dir` CNI), kubeadm 1.34, Calico avec le Pod CIDR `10.244.0.0/16`, pool L2 MetalLB, application de test.
- `k8s/escape.yaml` : espaces de noms `escape-system` / `escape-rooms`, RBAC au moindre privilège, Deployment du hall, Service LoadBalancer.
- **Pods de salle** : créés à chaque réservation via l'API, ouverts une fois prêts, répartis par anti-affinité, supprimés quand le dernier joueur part ; repli en mémoire ; trois filets de sécurité pour le nettoyage.
- Thèmes personnalisés depuis une ConfigMap ; exemple `examples/custom-theme/lantern.json`.
- Le même jeu que la version Play : 5 thèmes × 4 zones, 3 fins chacun, coop jusqu'à 4, 6 langues d'interface.

**Problèmes connus :** les parties en cours sont perdues si le hall redémarre (sessions en mémoire, d'où `replicas: 1`) · en 日本語 / 简体中文 / Español / Français, les histoires des thèmes sont en anglais.

📖 [Concepts](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/04-Concepts/README/README.fr.md) · [Architecture](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/05-Architecture/README/README.fr.md) · [Configuration](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/06-Configuration/README/README.fr.md) · [Sessions](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/07-Sessions/README/README.fr.md) · [Dépannage](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/docs/08-Troubleshooting/README/README.fr.md) · [Modifications](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/blob/main/CHANGELOG/CHANGELOG.fr.md) · [Signaler un problème](https://github.com/jongwooish/Kubernetes-ONCE-UPON-AN-ESCAPE/issues/new/choose)

</details>
