# ONCE UPON AN ESCAPE — 로비 서버와 방(Room) Pod 가 같은 이미지를 씁니다 (ESCAPE_MODE 로 구분)
FROM docker.io/library/python:3.13-slim

ARG KUBECTL_VERSION=v1.34.13
ARG TARGETARCH=amd64
# 로비가 방 Pod 를 만들고 지울 때 쓰는 kubectl (파이썬으로 내려받아 curl 설치 불필요)
RUN python3 -c "import urllib.request; urllib.request.urlretrieve('https://dl.k8s.io/release/${KUBECTL_VERSION}/bin/linux/${TARGETARCH}/kubectl', '/usr/local/bin/kubectl')" \
 && chmod 755 /usr/local/bin/kubectl \
 && /usr/local/bin/kubectl version --client

WORKDIR /app
COPY server/ /app/server/
COPY data/ /app/data/
COPY scripts/fetch_assets.py /app/scripts/fetch_assets.py
COPY web/assets/manifest.json /app/web/assets/manifest.json
# 실사 에셋 (Poly Haven, CC0) — 빌드할 때 내려받는다. 이 층은 manifest 가 바뀌지 않으면 캐시로 재사용됨
# 실패한 에셋은 건너뛰고, 게임은 해당 물건을 내장 모델로 대신 그린다
RUN python3 scripts/fetch_assets.py
COPY web/ /app/web/
RUN python3 -c "import json;d=json.load(open('/app/web/assets/index.json'));print('assets in image:',{k:len(v) for k,v in d.items()})"

ENV ESCAPE_LISTEN_PORT=8080 \
    ESCAPE_SAVE_DIR=/save \
    PYTHONUNBUFFERED=1
EXPOSE 8080
CMD ["python3", "-m", "server.main"]
