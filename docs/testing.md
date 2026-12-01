# Validation

Use Python 3.12 and Node.js 22. All tests use synthetic bank statements, accounts, and retailer observations.

From `backend/`:

```sh
uv sync --locked --no-install-project
export CORE_DB_NAME=
export CORE_SQLITE_PATH="$(mktemp /tmp/findash-core-test.XXXXXX)"
uv run --locked python manage.py check --fail-level WARNING
uv run --locked python manage.py makemigrations --check --dry-run
uv run --locked python manage.py migrate --noinput
uv run --locked python manage.py spectacular --validate --fail-on-warn --file /tmp/findash-core-openapi.yaml
uv run --locked python manage.py test --noinput
```

From `frontend/`, run `npm ci`, `npm run lint`, `npm test`, and `npm run build`.

Browser checks use Firefox and geckodriver on loopback. From the repository root, with the backend Python environment active and frontend dependencies installed:

```sh
python frontend/tests/e2e/statement_wizard.py
python frontend/tests/e2e/core_workflows.py
```

Set `FIREFOX_BIN` and `GECKODRIVER_BIN` if required. Each suite launches isolated Django, Vite and browser processes.

## Results on 1 December 2026

| Check | Result |
| --- | --- |
| Django system check and migration drift check | Passed |
| Fresh database migration | Passed on SQLite and PostgreSQL 18 |
| Backend suite | 58 passed on SQLite and 58 passed on PostgreSQL 18 |
| OpenAPI generation and validation with warnings treated as failures | Passed |
| Frontend lint, Node tests and production build | Passed, including both Node test files |
| Firefox statement workflow | Passed CSV mapping, duplicate review, confirmation and retry, PDF preview, and a 390 px layout |
| Firefox application workflow | Passed sign-in, category creation, rename, reassignment and deletion, promotion search and retailer filtering, optimizer recommendations, dashboard and removed-route 404 checks |
| Backend removed-route checks | Passed |
| Docker Compose configuration rendering | Passed |

## Remaining limits

Retailer adapters and optional external PDF and categorization features were checked with synthetic responses. Current live retailer and Gemini responses were outside this validation. Billa has no working feed in the inherited implementation. Scanned PDFs require an opted-in, configured fallback when local extraction cannot read them. Basket totals estimate advertised prices and depend on offer freshness, quantity limits, and local availability. Docker Compose configuration was rendered without starting the container stack.
