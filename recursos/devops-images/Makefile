SHELL := /bin/bash
VERSION ?= 1.0.1
IMAGE_PREFIX ?= quay.io/ricardo_instructor_formacion/devops

.PHONY: help build test push smoke up down logs curl k8s-validate quay-tags quay-expiration clean

help:
	@echo "Targets:"
	@echo "  make build            Construye api-demo, catalog, orders y web"
	@echo "  make test             Ejecuta pytest en una etapa Docker"
	@echo "  make push             Construye y publica en Quay (VERSION=$(VERSION))"
	@echo "  make up               Levanta la demo con Compose"
	@echo "  make smoke            Prueba de humo completa"
	@echo "  make logs             Logs de la demo"
	@echo "  make curl             Ejemplos curl contra api-demo"
	@echo "  make k8s-validate     Valida los manifiestos Kustomize"
	@echo "  make quay-tags        Lista los tags publicados"
	@echo "  make quay-expiration  Desactiva la caducidad de tags en Quay"
	@echo "  make down             Para la demo (conserva volúmenes)"
	@echo "  make clean            Para la demo y borra volúmenes"

build:
	VERSION=$(VERSION) IMAGE_PREFIX=$(IMAGE_PREFIX) ./scripts/build.sh

test:
	docker build --target test -t devops-demo-tests .
	docker run --rm devops-demo-tests

push:
	VERSION=$(VERSION) IMAGE_PREFIX=$(IMAGE_PREFIX) ./scripts/push.sh

up:
	docker compose up -d --build

down:
	docker compose down

logs:
	docker compose logs -f

curl:
	./scripts/curl-demo.sh

smoke:
	VERSION=$(VERSION) IMAGE_PREFIX=$(IMAGE_PREFIX) ./scripts/smoke-test.sh

k8s-validate:
	kubectl kustomize k8s/base >/dev/null
	kubectl kustomize k8s/observability >/dev/null
	kubectl kustomize k8s/optional >/dev/null
	@echo "Kustomize OK"

quay-tags:
	python3 ./scripts/verify-quay.py

quay-expiration:
	python3 ./scripts/quay-set-expiration.py

clean:
	docker compose down -v
