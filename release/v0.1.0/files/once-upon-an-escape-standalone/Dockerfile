# ONCE UPON AN ESCAPE v0.1.0 - standalone image (no Kubernetes, no kubectl)
FROM docker.io/library/python:3.13-slim
WORKDIR /app
COPY server/ /app/server/
COPY data/ /app/data/
COPY scripts/fetch_assets.py /app/scripts/fetch_assets.py
COPY web/assets/manifest.json /app/web/assets/manifest.json
RUN python3 scripts/fetch_assets.py
COPY web/ /app/web/
ENV ESCAPE_LISTEN_PORT=8080 ESCAPE_SAVE_DIR=/save ESCAPE_SESSION_PODS=0 PYTHONUNBUFFERED=1
EXPOSE 8080
CMD ["python3", "-m", "server.main"]
