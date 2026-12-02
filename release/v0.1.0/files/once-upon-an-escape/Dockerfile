# ONCE UPON AN ESCAPE — the lobby server and the room Pods use the same image (ESCAPE_MODE decides the role)
FROM docker.io/library/python:3.13-slim

ARG KUBECTL_VERSION=v1.34.13
ARG TARGETARCH=amd64
# kubectl, used by the lobby to create and delete room Pods (downloaded with Python, so curl is not needed)
RUN python3 -c "import urllib.request; urllib.request.urlretrieve('https://dl.k8s.io/release/${KUBECTL_VERSION}/bin/linux/${TARGETARCH}/kubectl', '/usr/local/bin/kubectl')" \
 && chmod 755 /usr/local/bin/kubectl \
 && /usr/local/bin/kubectl version --client

WORKDIR /app
COPY server/ /app/server/
COPY data/ /app/data/
COPY scripts/fetch_assets.py /app/scripts/fetch_assets.py
COPY web/assets/manifest.json /app/web/assets/manifest.json
# Photo-scanned assets (Poly Haven, CC0) are downloaded at build time. This layer is cached until the manifest changes
# Failed assets are skipped; the game draws a built-in model for those objects instead
RUN python3 scripts/fetch_assets.py
COPY web/ /app/web/
RUN python3 -c "import json;d=json.load(open('/app/web/assets/index.json'));print('assets in image:',{k:len(v) for k,v in d.items()})"

ENV ESCAPE_LISTEN_PORT=8080 \
    ESCAPE_SAVE_DIR=/save \
    PYTHONUNBUFFERED=1
EXPOSE 8080
CMD ["python3", "-m", "server.main"]
