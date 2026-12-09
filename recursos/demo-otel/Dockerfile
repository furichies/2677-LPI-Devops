FROM python:3.12-slim

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app

# La misma imagen sirve para web y api; el build elige módulo y puerto.
ARG APP=web
ARG PORT=8081
ENV APP_MODULE=app.${APP}:app \
    PORT=${PORT}

EXPOSE ${PORT}

CMD ["sh", "-c", "uvicorn ${APP_MODULE} --host 0.0.0.0 --port ${PORT}"]
