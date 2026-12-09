#!/usr/bin/env python3
"""Muestra los tags publicados en Quay y comprueba su caducidad."""
import base64
import json
import sys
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


def request(path):
    user, token = credentials()
    req = urllib.request.Request(f"https://quay.io/api/v1{path}")
    req.add_header("Authorization", "Basic " + base64.b64encode(f"{user}:{token}".encode()).decode())
    return json.load(urllib.request.urlopen(req, timeout=20))


def main():
    data = request(f"/repository/{NAMESPACE}/{REPOSITORY}/tag/")
    tags = [t for t in data.get("tags", []) if not t.get("end_ts")]
    if not tags:
        print("  (sin tags activos)")
        return 1

    expired = []
    for tag in sorted(tags, key=lambda t: t.get("name", "")):
        expiration = tag.get("expiration")
        state = f"expira {expiration}" if expiration else "sin caducidad"
        if expiration:
            expired.append(tag.get("name"))
        size = (tag.get("size") or 0) / 1024 / 1024
        print(f"  {tag.get('name'):24} {size:5.1f} MiB  {state}  {tag.get('manifest_digest', '')[:20]}")

    if expired:
        print("\nAVISO: hay tags activos con caducidad:", ", ".join(expired), file=sys.stderr)
        return 1
    print("\nTodos los tags activos están sin caducidad.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
