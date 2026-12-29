# Architecture

React renders the dashboard and three workflow routes. Transactions contains both statement import and expense categorization. Promotions and the basket optimizer have their own routes. Vite proxies local API traffic and the production frontend serves the SPA through Nginx.

Django owns authentication and business data. The API uses short-lived JWT access tokens with rotating refresh tokens and logout blacklisting. Private responses use no-store caching headers. Core uses a separate environment file, token storage keys and migration baseline. Its business tables are Category, Transaction, MerchantCategoryRule, StatementImport, GroceryOffer and GroceryCatalogRefresh.

## Bank statement import

The statement pipeline checks file type and size, parses CSV or text-based PDF locally, normalizes dates and signed amounts, and keeps a temporary preview for mapping and corrections. Duplicate detection uses the account, payment details, references and merchant normalization. Confirmation checks the preview revision and rechecks duplicates in a transaction. The 30-minute preview is cleared on expiration, discard or confirmation. History retains import metadata and links to imported transactions. Optional external processing requires explicit consent and a deployment key.

## Custom expense categorization

Transactions and merchant rules keep built-in categories and can reference a user-owned custom category by foreign key. The API accepts a built-in value or `custom:<id>`, and validates ownership on writes. Explicit merchant rules take precedence over a category in the statement and built-in description heuristics. Users can correct categories at preview time or after import. Renames update the label everywhere. Deleting a custom category returns assigned transactions to General and removes rules targeting it. Expense totals are grouped by category and currency.

## Supermarket promotions

The Lidl, Kaufland and Fantastico adapters normalize retailer observations into one catalog. Only a recent successful refresh, valid offer dates and a known advertised price qualify an offer for the promotions page. The API supports retailer, currency and product search and returns validity dates and source URLs. Billa currently exposes an unavailable status. The basket catalog additionally requires a usable package and excludes member-only offers.

The Promotions loyalty wallet displays photos of physical loyalty cards. Card images stay in local browser storage and are grouped by FinDash account for display. The wallet links to official loyalty program pages and public offers for Lidl, Fantastico, dm, BILLA and Kaufland. Live cards and personal coupons are accessed through the retailer apps.

## Shopping recommendations

The optimizer reuses product normalization, match classification and whole-package selection across eligible store combinations. It compares baskets in one currency, includes optional per-store overhead, and ranks complete baskets within the supplied budget by estimated cost, store count, or verified savings. The verified-savings calculation uses exact matches with current advertised prices and a fixed cheapest complete single-store baseline. Results distinguish unmatched products, uncertain exclusions, suggested substitutions and estimated totals. The dashboard reads the last comparison summary from account-scoped session storage.

Catalog refresh, statement expiration and expired JWT cleanup are management commands. Schedule them in the deployment environment if periodic maintenance is needed.
