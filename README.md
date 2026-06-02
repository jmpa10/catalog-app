# App 3 - Catalog Stack

Aplicacion de prueba con 3 contenedores:
- frontend (nginx)
- api (node + express)
- mongo (persistencia)

## Arranque

1. docker compose up -d --build
2. docker compose ps

## URLs

- Frontend: http://localhost:5301
- API health: http://localhost:5302/health
- API products: http://localhost:5302/api/products

## Parada

docker compose down
