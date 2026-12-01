# FinDash Core

FinDash Core combines bank statement imports, custom expense categorization, Bulgarian supermarket promotions, and shopping basket recommendations. It uses the existing React/Vite frontend and Django REST Framework backend.

## Run locally

Use Python 3.12 with uv and Node.js 22 with npm. From this repository, start the backend:

```sh
cd backend
uv sync --locked --no-install-project
uv run --locked python manage.py migrate
uv run --locked python manage.py runserver
```

In a second terminal:

```sh
cd frontend
npm ci
npm run dev
```

Open `http://localhost:5173` and register a new account. Django creates `backend/findash-core.sqlite3`. Use a new database for every Core deployment and generate a separate production signing key.

For PostgreSQL development with Docker, copy `.env.example` to `.env.core-compose`, set fresh values, then run `docker compose --env-file .env.core-compose up --build`.

## Load supermarket promotions

Configure `GROCERY_CATALOG_RETAILERS=lidl,kaufland,fantastico` for the adapters authorized in your deployment. Run this from `backend/`:

```sh
uv run --locked python manage.py refresh_grocery_catalog lidl kaufland fantastico
```

The catalog starts empty. Offers appear after a successful refresh and only while they are current. Billa reports that its feed is unavailable. Advertised prices support basket estimates. Local inventory and checkout totals may differ.

See the [architecture](docs/architecture.md), [environment settings](docs/environment.md), [validation instructions](docs/testing.md), and [file inventory](docs/refactor-inventory.md).
