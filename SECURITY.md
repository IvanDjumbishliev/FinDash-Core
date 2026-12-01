# FinDash Core security

Private operations require a JWT. Statement imports, transactions, category data and merchant rules resolve identifiers under the authenticated owner. Catalog browsing in the app and basket optimization require authentication. Compatibility retailer endpoints return public retailer data. API responses use `Cache-Control: no-store`.

Access tokens expire after ten minutes. Refresh tokens rotate and logout attempts to blacklist the current refresh token. The frontend stores tokens in origin-local storage under Core keys. Production Nginx limits scripts and connections to the app origin and blocks framing. Host Core on a dedicated HTTPS origin. Apply migrations before serving traffic, restrict Django admin access, and use a private shared Redis throttle cache when running multiple backend workers.

Use a dedicated database and signing key. Keep secrets in local environment files or deployment secret storage. Avoid recording request bodies, authorization headers and query strings in deployment logs. Django production logging redacts request details.

Statement files have size, format and parsing limits. Local processing is the default. With explicit consent and a configured provider, fallback PDF parsing can send the uploaded PDF, and optional categorization can send trimmed merchant names. Provider results are validated before use. Expire temporary statement previews and outstanding JWTs with the documented cleanup commands.

Use synthetic statements and retailer fixtures for tests. Report security issues privately to the repository maintainer.
