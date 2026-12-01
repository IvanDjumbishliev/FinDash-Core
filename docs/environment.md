# Environment

Stand-alone Django reads `backend/.env.core` when present. Compose uses `.env.core-compose` via `--env-file`. Both files should contain only Core configuration.

- `CORE_SQLITE_PATH` defaults to `backend/findash-core.sqlite3`. Start with a new file.
- `CORE_DB_NAME`, `CORE_DB_USER`, `CORE_DB_PASSWORD`, `CORE_DB_HOST` and `CORE_DB_PORT` configure a dedicated PostgreSQL database when the database name is set.
- `DJANGO_ENV=production` requires a strong `DJANGO_SECRET_KEY`, trusted `DJANGO_ALLOWED_HOSTS`, and the PostgreSQL settings. Set `CORE_DB_SSLMODE` and `CORE_DB_SSLROOTCERT` for your deployment.
- `DJANGO_CORS_ALLOWED_ORIGINS` and `DJANGO_CSRF_TRUSTED_ORIGINS` control cross-origin access. `DJANGO_THROTTLE_CACHE_URL` configures a shared Redis throttle cache for multiple workers.
- `GROCERY_CATALOG_RETAILERS` is a comma-separated allowlist for catalog refresh commands.
- `CORE_API_KEY` and `STATEMENT_GEMINI_MODEL` configure optional statement processing with Google. Files and merchant names may be sent when users opt in to the corresponding feature.
- `VITE_API_URL` configures a separate frontend API origin. The default is same-origin. For a development proxy, set `VITE_DEV_PROXY_TARGET`.

Run `expire_statement_previews`, `flushexpiredtokens`, and the authorized `refresh_grocery_catalog` commands on the Core deployment's scheduler.
