# Part 2. containerd

**실행 위치:** 세 노드 모두 · **필요:** Part 1 완료, 인터넷 연결

`setup-containerd.sh` 가 하는 일
- `apt install containerd`
- 기본 설정 파일 생성 후 `SystemdCgroup = true` 로 수정 (kubelet 과 cgroup 드라이버 통일)

## 실행
```bash
bash setup-containerd.sh
```

## 확인
```bash
systemctl is-active containerd                     # active
grep SystemdCgroup /etc/containerd/config.toml     # SystemdCgroup = true
```
