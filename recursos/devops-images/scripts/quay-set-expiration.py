#!/usr/bin/env python3
"""Intenta desactivar la caducidad de tags del repositorio devops en Quay.

La API de Quay expone tag_expiration_s en la configuración del repositorio.
Si el robot no tiene permisos de administración, el script termina con error
y deja la indicación para hacerlo desde la interfaz web.
"""
import base64
import json
import sys
import urllib.error
import urllib.request

NAMESPACE = "ricardo_instructor_formacion"
REPOSITORY = "devops"
CONFIG = "/home/richi/.docker/config.json"


def credentials():
    with open(CONFIG, encoding="utf-8") as handle:
        cfg = json.load(handle)
    entry = cfg.get("auths", {}).get("quay.io", {})
    auth = entry.get("auth")
    if not auth:
        raise SystemExit("No hay credenciales de quay.io en ~/.docker/config.json")
    user, token = base64.b64decode(auth).decode().split(":", 1)
    return user, token


def call(path, method="GET", body=None):
    user, token = credentials()
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(f"https://quay.io/api/v1{path}", data=data, method=method)
    req.add_header("Authorization", "Basic " + base64.b64encode(f"{user}:{token}".encode()).decode())
    if data:
        req.add_header("Content-Type", "application/json")
    with urllib.request.urlopen(req, timeout=20) as response:
        return json.load(response)


def main():
    path = f"/repository/{NAMESPACE}/{REPOSITORY}"
    before = call(path)
    print(f"tag_expiration_s actual: {before.get('tag_expiration_s')}")
    try:
        after = call(path, method="PUT", body={"tag_expiration_s": 0})
    except urllib.error.HTTPError as exc:
        print(f"PUT no aceptado (HTTP {exc.code}): {exc.read().decode()[:300]}", file=sys.stderr)
        return 1
    except Exception as exc:  # noqa: BLE001
        print(f"Error actualizando el repositorio: {exc}", file=sys.stderr)
        return 1
    print(f"tag_expiration_s nuevo: {after.get('tag_expiration_s')}")
    return 0 if after.get("tag_expiration_s") == 0 else 1


if __name__ == "__main__":
    sys.exit(main())
