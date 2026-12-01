# FinDash Core parity report

The reference is FinDash `main` at [`df0564e81ca98f6cf790e84c2fa1607ac4d8c782`](https://github.com/IvanDjumbishliev/FinDash/commit/df0564e81ca98f6cf790e84c2fa1607ac4d8c782). GitHub confirmed that SHA, and the read-only local reference had the same commit. The comparison used an archive of that commit, separate SQLite databases, and synthetic users, transactions, PDF/CSV uploads, and retailer observations.

## Restored files

- The original `Deals.jsx`, `DealSearcher.jsx`, `dealProps.js`, and their CSS are back. `Promotions.jsx` uses the original retailer picker and separate cross-retailer search panel. It uses the original Kaufland, Lidl, and Fantastico assets that were already present in Core.
- The original `styles/base/app.css`, `styles/components/Footer.css`, and `styles/pages/Home.css` restore shared styling, navigation and footer presentation, and the dashboard grid and dialog.
- The original `Chart.jsx` and `Chart.css` restore the pie-chart wrapper. `PieChart.jsx` uses the original palette and legend, with the transaction currency and support for more than 15 categories.
- The original grocery matching rules, persisted review logic, and optional AI suggestion service are restored in `backend/api/services/grocery_matching.py` and `grocery_match_ai.py`. The latter uses a grocery-specific model setting. AI suggestions remain advisory.
- Core already had the original statement parser, import wizard helpers and CSS, theme provider and toggle, transaction page CSS, and Grocery Optimizer CSS. The Lidl, Kaufland, Fantastico, Billa and legacy deal views also already matched the reference. Core's catalog service differed by excluding personalized alert scheduling.

## Selective adaptations

| Files | Intentional deviation |
| --- | --- |
| `Home.jsx`, `DashboardWidgets.jsx`, `dashboard.js`, `views/dashboard.py` | Kept the original widget selection and per-account persistence, monthly cash flow, financial overview, optional shopping deal highlights, and dashboard import actions. Removed widgets and data queries for excluded modules. Retained Core's latest recommendation as a dashboard widget. Dashboard category labels now support user-defined categories. Core has no profile timezone setting, so the dashboard month uses the original UTC fallback. |
| `Layout.jsx`, `Navigation.jsx`, `Navigation.css` | Adapted the original `Loyout.jsx` shell in Core's existing layout file. Removed excluded destinations and the notification bell, retained keyboard navigation and route focus, and kept the shopping routes accessible on desktop and mobile. |
| `Transactions.jsx`, `TransactionForm.jsx`, `TransactionList.jsx`, `CategoryManager.jsx`, `ExpenseBreakdown.jsx`, `Transactions.css` | Preserved the original form, list and pagination layout while retaining Core's category manager, reassignment, merchant display and transaction-page import shortcut. The original pie chart is shown on Transactions from Core's owner-scoped spending summaries. Amounts are grouped by currency. The active original dashboard renders recent activity through its widget component, so the legacy standalone `RecentTransactions.jsx` is unnecessary. |
| `PDFEnter.jsx`, `StatementReview.jsx`, `StatementManagement.jsx`, statement import/review views and services | Kept the existing Core adaptations of the original wizard, including owner-scoped custom categories, merchant rules and confirmation checks. Core filters stale custom category references and also recognizes built-in rules from the original transaction description. Notification side effects remain excluded. |
| `Promotions.jsx` | Removed the My Deals link. The existing grid places the two retained panels in the available columns. The backend catalog promotions endpoint remains available for existing Core callers. |
| `GroceryOptimizer.jsx`, `GroceryBasketResults.jsx`, `groceryOptimizer.js`, `groceryDraft.js`, `views/grocery.py`, `grocery_basket.py` | Retained the original builder, matching, pack and overhead calculations, and comparison cards. Restored private save, load and delete, and multi-store comparisons for incomplete baskets. Household actions stay excluded. Core retains its criterion, maximum budget, and account-scoped draft and last-result storage. |
| `models.py`, migration `0002_grocerymatchreview_groceryshoppinglist.py`, `urls.py`, `settings.py` | Added only the original review and private-list data needed by the restored workflows. Private lists are owner-scoped. The migration extends Core's existing schema. |
| `index.html`, `Form.jsx`, `Form.css`, `theme.js` | The application title displays FinDash. Kept Core's accessible authentication errors, form validation, session behavior, and storage key so existing preferences remain available. Login and register continue to use the original form styling. |

## Functional verification

| Check | Result |
| --- | --- |
| Original retained backend suites | 43 passed across statement imports and intelligence, grocery catalog, matching and baskets, and store deals. |
| Core backend suite | 61 passed, including original matching review and optional AI tests, the original private-list round-trip and isolation test, and Core's budget/criteria and category tests. |
| Django and database checks | System checks passed with warnings treated as failures. No migration drift. All migrations applied to a fresh SQLite database. |
| OpenAPI | Generation and validation passed with warnings treated as failures. |
| Frontend | ESLint, all three Node test files, and the Vite production build passed. |
| Firefox statement workflow | Passed keyboard entry, file validation, CSV mapping, duplicate review, edits, confirmation and retry, PDF preview, and a 390 px review dialog. |
| Firefox Core workflow | Passed sign-in, category creation, rename, reassignment and deletion, retailer selection and cross-retailer search, basket optimization, saving a private list, dashboard updates, and excluded-route checks. A second account could see neither the first account's saved list nor its dashboard activity. |
| Direct reference comparison | Synthetic CSV and local PDF preview transaction rows matched, including the duplicate marker in the CSV. The default rice basket matched the original plans, package quantities, costs and savings after excluding observation timestamps and fields added for Core's optimization criteria. |

## Visual verification

Chrome captured nine states in each application at 1440 × 900, 768 × 1024, and 390 × 844 in light and dark mode. The comparison uses 108 captures and 54 original/Core pairs.

| View | Side-by-side findings |
| --- | --- |
| Login and registration | The default forms matched across all six viewport and theme combinations. Core retains its accessible inline error state. |
| Dashboard | The original hero, customization button, statement actions, overview bars and monthly cards are visible in both versions. Removed nav items and notification bell let the shell fit on a single row at narrow widths. Removed widgets and the retained recommendation widget alter the lower dashboard. |
| Statement import and review | Dialog layout, step indicators, and responsive review table match the original UI. Review and history display localized currency symbols again. The underlying dashboard and the custom options in category selectors reflect Core's scope. |
| Transactions | The form, ledger and pagination use the original styles. Core displays its category manager, reassignment controls, statement actions, and the original expense chart beneath the ledger. |
| Promotions | Retailer logos, cards, and search use the original components. Removing the My Deals grid item leaves both panels side by side on desktop and stacked in their original order on tablet and mobile. |
| Grocery Optimizer and results | Builder, retailer marks, private-list panel, price cards, product comparison and checklist use the original styling. Core includes its criterion, budget and explanation controls. Household controls are absent. |

## Limits

The captures use synthetic offers and product images. Live retailer site availability, regional stock, and external Gemini responses were outside this run. Billa's inherited legacy endpoint still reports unavailable, and the original Promotions page shows only the three integrated storefronts. Optional AI behavior was verified with mocks. The browser comparison covered the documented states and viewport sizes, with deliberate differences listed above.
