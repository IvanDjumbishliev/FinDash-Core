from django.urls import path

from .views.dashboard import DashboardView
from .views.deals import FantasticoDealsView, KauflandDealsView, LidlDealsView
from .views.grocery import (
    GroceryCatalogDetailView, GroceryCatalogView, GroceryOptimizeView,
    GroceryShoppingListDetailView, GroceryShoppingListView, PromotionListView,
)
from .views.leaflet_billa import BillaLeafletView
from .views.legacy_deals import LegacyLeafletSearchView, LegacyLeafletView
from .views.pdf_import import (
    StatementConfirmView, StatementHistoryView, StatementImportDetailView,
    StatementImportedTransactionsView, StatementUploadView, UploadBankStatementView,
)
from .views.statement_review import MerchantRuleDetailView, MerchantRuleListView
from .views.views import CategoryDetailView, CategoryListView, GetProfileView, TransactionDetailView, TransactionListView, TransactionStatsView

urlpatterns = [
    path("dashboard/", DashboardView.as_view(), name="dashboard"),
    path("categories/", CategoryListView.as_view(), name="categories"),
    path("categories/<int:pk>/", CategoryDetailView.as_view(), name="category-detail"),
    path("transaction/<int:pk>/", TransactionDetailView.as_view(), name="transaction-delete"),
    path("transaction-stats/", TransactionStatsView.as_view(), name="transaction-stats"),
    path("grocery/promotions/", PromotionListView.as_view(), name="grocery-promotions"),
    path("deals/lidl/", LidlDealsView.as_view()),
    path("deals/kaufland/", KauflandDealsView.as_view()),
    path("deals/fantastico/", FantasticoDealsView.as_view()),
    path("grocery/lists/", GroceryShoppingListView.as_view(), name="grocery-lists"),
    path("grocery/lists/<int:pk>/", GroceryShoppingListDetailView.as_view(), name="grocery-list-detail"),
    path("grocery/optimize/", GroceryOptimizeView.as_view(), name="grocery-optimize"),
    path("grocery/catalog/", GroceryCatalogView.as_view(), name="grocery-catalog"),
    path("grocery/catalog/<int:pk>/", GroceryCatalogDetailView.as_view(), name="grocery-catalog-detail"),
    path("transactions/", TransactionListView.as_view()),
    path("bank-statement/", UploadBankStatementView.as_view()),
    path("bank-statement/preview/", StatementUploadView.as_view(), name="statement-preview"),
    path("bank-statement/imports/", StatementHistoryView.as_view(), name="statement-history"),
    path("bank-statement/rules/", MerchantRuleListView.as_view(), name="merchant-rules"),
    path("bank-statement/rules/<int:pk>/", MerchantRuleDetailView.as_view(), name="merchant-rule-detail"),
    path("bank-statement/imports/<uuid:pk>/", StatementImportDetailView.as_view(), name="statement-import"),
    path("bank-statement/imports/<uuid:pk>/transactions/", StatementImportedTransactionsView.as_view(), name="statement-imported-transactions"),
    path("bank-statement/imports/<uuid:pk>/confirm/", StatementConfirmView.as_view(), name="statement-confirm"),
    path("leaflet/lidl/", LegacyLeafletView.as_view(retailer="lidl")),
    path("leaflet/kaufland/", LegacyLeafletView.as_view(retailer="kaufland")),
    path("leaflet/billa/", BillaLeafletView.as_view()),
    path("leaflet/user/", LegacyLeafletSearchView.as_view()),
    path("user/profile/", GetProfileView.as_view()),
]
