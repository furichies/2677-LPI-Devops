"""Pruebas de contrato básicas de las cuatro aplicaciones."""
import httpx
import pytest
from fastapi.testclient import TestClient

from api_demo.main import app as api_app
from catalog.main import app as catalog_app
from orders.main import app as orders_app
from web.main import app as web_app


def test_api_demo_flujo_completo():
    client = TestClient(api_app)
    assert client.get("/healthz").json()["status"] == "ok"
    assert client.get("/readyz").status_code == 200

    listado = client.get("/api/v1/productos").json()
    assert listado["total"] >= 8
    assert client.get("/api/v1/productos/1").json()["nombre"]

    assert client.get("/api/v1/productos/9999").status_code == 404
    assert client.get("/api/v1/buscar?q=teclado").json()["total"] == 1

    creado = client.post(
        "/api/v1/productos",
        json={"nombre": "Producto test", "categoria": "test", "precio": 1.5, "stock": 2},
    )
    assert creado.status_code == 201
    nuevo_id = creado.json()["id"]
    assert client.get(f"/api/v1/productos/{nuevo_id}").status_code == 200
    assert client.delete(f"/api/v1/productos/{nuevo_id}").status_code == 204
    assert client.get(f"/api/v1/productos/{nuevo_id}").status_code == 404

    assert client.post("/api/v1/reset").json()["total"] == 8
    assert client.get("/api/v1/fallar").status_code == 500
    assert "http_requests_total" in client.get("/metrics").text
    assert "demo_products" in client.get("/metrics").text


def test_catalog():
    client = TestClient(catalog_app)
    assert client.get("/healthz").status_code == 200
    assert client.get("/productos").json()["total"] >= 8
    assert client.get("/productos/2").json()["id"] == 2
    assert client.get("/productos/9999").status_code == 404
    assert client.get("/buscar?q=monitor").json()["total"] == 1
    assert "catalog_lookups_total" in client.get("/metrics").text


def _mock_transport(producto=True, order_status=201):
    def handler(request: httpx.Request):
        if request.url.path.startswith("/productos/"):
            if not producto:
                return httpx.Response(404, json={"detail": "no existe"})
            return httpx.Response(
                200,
                json={"id": 1, "nombre": "Teclado", "precio": 10.0, "stock": 5},
            )
        if request.url.path == "/healthz":
            return httpx.Response(200, json={"status": "ok"})
        if request.url.path == "/pedidos":
            return httpx.Response(
                order_status,
                json={
                    "id": 1,
                    "producto_id": 1,
                    "producto": "Teclado",
                    "cantidad": 2,
                    "precio_unitario": 10.0,
                    "total": 20.0,
                    "estado": "creado",
                },
            )
        if request.url.path == "/productos":
            return httpx.Response(200, json={"items": [
                {"id": 1, "nombre": "Teclado", "precio": 10.0, "stock": 5}
            ]})
        return httpx.Response(200, json={})
    return httpx.MockTransport(handler)


def test_orders_crea_pedido():
    with TestClient(orders_app) as client:
        client.app.state.http = httpx.AsyncClient(transport=_mock_transport())
        response = client.post("/pedidos", json={"producto_id": 1, "cantidad": 2})
        assert response.status_code == 201
        assert response.json()["total"] == 20.0
        assert client.get("/pedidos").json()["total"] == 1
        assert client.get("/pedidos/1").json()["estado"] == "creado"
        assert "orders_created_total" in client.get("/metrics").text


def test_orders_producto_inexistente():
    with TestClient(orders_app) as client:
        client.app.state.http = httpx.AsyncClient(transport=_mock_transport(producto=False))
        assert client.post("/pedidos", json={"producto_id": 99, "cantidad": 1}).status_code == 404


def test_orders_catalogo_caido():
    def handler(request: httpx.Request):
        raise httpx.ConnectError("catálogo caído", request=request)

    with TestClient(orders_app) as client:
        client.app.state.http = httpx.AsyncClient(transport=httpx.MockTransport(handler))
        assert client.post("/pedidos", json={"producto_id": 1, "cantidad": 1}).status_code == 503


def test_web_renderiza_y_envia_pedido():
    with TestClient(web_app) as client:
        client.app.state.http = httpx.AsyncClient(transport=_mock_transport())
        home = client.get("/")
        assert home.status_code == 200
        assert "Tienda DevOps" in home.text
        assert "Teclado" in home.text

        response = client.post(
            "/pedidos", data={"producto_id": 1, "cantidad": 2}, follow_redirects=False
        )
        assert response.status_code == 303
        assert "/?ok=" in response.headers["location"]
        assert "web_orders_submitted_total" in client.get("/metrics").text
