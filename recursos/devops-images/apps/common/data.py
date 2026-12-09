"""Catálogo de productos compartido por las demos."""
from copy import deepcopy

SEED_PRODUCTS = [
    {"id": 1, "nombre": "Teclado mecánico", "categoria": "perifericos", "precio": 79.90, "stock": 25},
    {"id": 2, "nombre": "Ratón inalámbrico", "categoria": "perifericos", "precio": 29.50, "stock": 40},
    {"id": 3, "nombre": "Monitor 27 pulgadas", "categoria": "pantallas", "precio": 249.00, "stock": 12},
    {"id": 4, "nombre": "Webcam Full HD", "categoria": "perifericos", "precio": 59.95, "stock": 18},
    {"id": 5, "nombre": "Disco SSD 1 TB", "categoria": "almacenamiento", "precio": 89.99, "stock": 30},
    {"id": 6, "nombre": "Silla ergonómica", "categoria": "mobiliario", "precio": 189.00, "stock": 8},
    {"id": 7, "nombre": "Hub USB-C", "categoria": "perifericos", "precio": 45.00, "stock": 22},
    {"id": 8, "nombre": "Auriculares Bluetooth", "categoria": "audio", "precio": 99.00, "stock": 15},
]


def seed_products() -> list[dict]:
    return deepcopy(SEED_PRODUCTS)
