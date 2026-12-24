FROM python:3.12.14-slim-bookworm

ENV PYTHONUNBUFFERED=1 \
    PYTHONDONTWRITEBYTECODE=1

# poppler for pdf2image, tesseract plus Indonesian data for OCR.
# These system packages belong in this image only (DD-ARCH-01).
RUN apt-get update \
 && apt-get install -y --no-install-recommends \
      poppler-utils \
      tesseract-ocr \
      tesseract-ocr-ind \
 && rm -rf /var/lib/apt/lists/*

WORKDIR /app

# `base` is the ./services directory, passed as a named build context
# (compose `additional_contexts`, or `docker build --build-context base=./services`).
COPY --from=base requirements-base.txt /requirements-base.txt
COPY requirements.txt ./
RUN pip install --no-cache-dir -r requirements.txt

COPY pytest.ini ./
COPY tests ./tests
COPY app ./app

RUN useradd --system --uid 1001 appuser && chown -R appuser:appuser /app
USER appuser

EXPOSE 8001
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8001"]
