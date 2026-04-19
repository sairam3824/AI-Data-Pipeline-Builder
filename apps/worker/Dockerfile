FROM python:3.11-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
  PYTHONUNBUFFERED=1 \
  PIP_NO_CACHE_DIR=1

WORKDIR /app/apps/worker

RUN apt-get update && apt-get install -y --no-install-recommends \
  build-essential \
  curl \
  tini \
  && apt-get clean \
  && rm -rf /var/lib/apt/lists/*

COPY apps/worker/requirements.txt /tmp/requirements.txt
RUN pip install -r /tmp/requirements.txt && rm /tmp/requirements.txt

COPY apps/worker /app/apps/worker

RUN groupadd --system appgroup \
  && useradd --system --gid appgroup --create-home appuser \
  && mkdir -p /app/storage \
  && chown -R appuser:appgroup /app

USER appuser

ENTRYPOINT ["/usr/bin/tini", "--"]
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
