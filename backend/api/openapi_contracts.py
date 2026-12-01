"""OpenAPI metadata for custom APIViews and nonstandard request or response shapes."""
from drf_spectacular.types import OpenApiTypes
from drf_spectacular.utils import OpenApiParameter, inline_serializer
from rest_framework import serializers

from api.views.grocery import CatalogPackageSerializer, GroceryBasketInput, GroceryCatalogQuery
from api.views.legacy_deals import LeafletSearchInput
from api.views.statement_review import ConfirmationSerializer, ReviewRequestSerializer

OBJECT = OpenApiTypes.OBJECT
PAGING = [
    OpenApiParameter("limit", int, description="Maximum records in the page."),
    OpenApiParameter("offset", int, description="Number of records to skip."),
]


def document(component_name, *, many=False, **fields):
    return inline_serializer(component_name, fields, many=many)


def page(name, row, **fields):
    return document(
        name, count=serializers.IntegerField(),
        next=serializers.URLField(allow_null=True), previous=serializers.URLField(allow_null=True),
        results=row, **fields,
    )


STATEMENT_UPLOAD = document(
    "StatementUpload",
    file=serializers.FileField(), mapping=serializers.CharField(required=False, help_text="JSON object with CSV column mappings."),
    default_currency=serializers.CharField(required=False), date_order=serializers.ChoiceField(["DMY", "MDY"], required=False),
    allow_external_processing=serializers.BooleanField(required=False), allow_ai_categorization=serializers.BooleanField(required=False),
)
STATEMENT = document(
    "StatementImportResponse",
    id=serializers.UUIDField(), file_format=serializers.CharField(), status=serializers.CharField(),
    row_count=serializers.IntegerField(), imported_count=serializers.IntegerField(),
    revision=serializers.IntegerField(), created_at=serializers.DateTimeField(),
    updated_at=serializers.DateTimeField(), expires_at=serializers.DateTimeField(),
    errors=serializers.ListField(child=serializers.DictField()),
    transactions=serializers.ListField(child=serializers.DictField(), required=False),
    columns=serializers.ListField(child=serializers.CharField(), required=False),
    mapping=serializers.DictField(required=False), ai_status=serializers.CharField(required=False),
)
class BasketPackage(serializers.Serializer):
    offer_id = serializers.IntegerField()
    retailer = serializers.CharField()
    name = serializers.CharField()
    count = serializers.IntegerField()
    quantity_per_package = serializers.CharField()
    package_price = serializers.CharField()
    estimated_cost = serializers.CharField()
    unit_price = serializers.CharField()
    availability_status = serializers.CharField()
    match = serializers.ChoiceField(["exact", "fuzzy", "alternative"])
    source_url = serializers.URLField()
    expires_on = serializers.DateField()
    image_url = serializers.URLField(allow_blank=True)
    last_successful_update = serializers.DateTimeField()


class BasketLine(serializers.Serializer):
    item_index = serializers.IntegerField()
    quantity_purchased = serializers.CharField()
    surplus_quantity = serializers.CharField()
    unit = serializers.CharField()
    estimated_cost = serializers.CharField()
    packages = BasketPackage(many=True)


class BasketPlan(serializers.Serializer):
    allowed_retailers = serializers.ListField(child=serializers.CharField())
    retailers_used = serializers.ListField(child=serializers.CharField())
    complete = serializers.BooleanField()
    lines = BasketLine(many=True)
    unmatched_item_indexes = serializers.ListField(child=serializers.IntegerField())
    nonpreferred_package_count = serializers.IntegerField()
    matched_items_subtotal = serializers.CharField()
    overhead_cost = serializers.CharField()
    estimated_total = serializers.CharField(allow_null=True)


class BasketSavings(serializers.Serializer):
    reference = serializers.CharField()
    reference_retailer = serializers.CharField()
    reference_total = serializers.CharField()
    estimated_savings = serializers.CharField()


class BasketProductResult(serializers.Serializer):
    index = serializers.IntegerField()
    name = serializers.CharField()
    quantity = serializers.CharField()
    unit = serializers.CharField()
    eligible_offer_count = serializers.IntegerField()
    excluded_offers = serializers.DictField()


class BasketRecommendation(serializers.Serializer):
    currency = serializers.CharField()
    as_of = serializers.DateTimeField()
    criterion = serializers.CharField()
    max_budget = serializers.CharField(allow_null=True)
    budget_exceeded = serializers.BooleanField()
    explanation = serializers.CharField()
    allow_multi_store = serializers.BooleanField()
    max_stores = serializers.IntegerField()
    overhead_per_store = serializers.CharField()
    items = BasketProductResult(many=True)
    unmatched_item_indexes = serializers.ListField(child=serializers.IntegerField())
    single_retailer_baskets = BasketPlan(many=True)
    multi_retailer_basket = BasketPlan(allow_null=True)
    best_basket = BasketPlan(allow_null=True)
    best_partial_basket = BasketPlan(allow_null=True)
    savings = BasketSavings(allow_null=True)
    verified_savings = BasketSavings(allow_null=True)
    assumptions = serializers.ListField(child=serializers.CharField())


AUTH_PAIR = document("AuthPair", access=serializers.CharField(), refresh=serializers.CharField())

OPERATIONS = {
    "CreateUserView": {"POST": {"response": {201: document(
        "RegistrationResponse", id=serializers.IntegerField(), username=serializers.CharField(),
        access=serializers.CharField(), refresh=serializers.CharField(),
    )}}},
    "LoginView": {"POST": {"response": AUTH_PAIR}},
    "RefreshView": {"POST": {"response": AUTH_PAIR}},
    "LogoutView": {"POST": {"response": {200: None}}},
    "StatementUploadView": {"POST": {"request": {"multipart/form-data": STATEMENT_UPLOAD},
                                    "response": {200: STATEMENT, 201: STATEMENT, 422: STATEMENT}}},
    "UploadBankStatementView": {"POST": {"request": {"multipart/form-data": STATEMENT_UPLOAD}, "response": {201: OBJECT}}},
    "StatementHistoryView": {"GET": {
        "operation_id": "statement_import_history", "parameters": PAGING,
        "response": page("StatementHistoryPage", STATEMENT.__class__(many=True)),
    }},
    "StatementImportDetailView": {
        "GET": {"response": STATEMENT}, "PATCH": {"request": ReviewRequestSerializer, "response": STATEMENT},
        "DELETE": {"response": {200: STATEMENT}},
    },
    "StatementConfirmView": {"POST": {"request": ConfirmationSerializer, "response": {200: STATEMENT, 409: STATEMENT}}},
    "StatementImportedTransactionsView": {"GET": {
        "parameters": PAGING,
        "response": page("ImportedTransactionsPage", serializers.ListField(child=serializers.DictField())),
    }},
    "GroceryOptimizeView": {"POST": {"request": GroceryBasketInput, "response": {200: BasketRecommendation}}},
    "GroceryCatalogView": {"GET": {
        "parameters": [GroceryCatalogQuery], "response": CatalogPackageSerializer(many=True),
    }},
    "TransactionListView": {"GET": {"parameters": [OpenApiParameter(
        "imported", bool, description="Set true to return statement-imported transactions only.",
    )]}},
    "GetProfileView": {"GET": {"response": str}},
    "LegacyLeafletSearchView": {"POST": {"request": LeafletSearchInput, "response": {201: OBJECT}}},
    "TransactionStatsView": {"GET": {"response": document(
        "ExpenseCategoryTotal", many=True, category=serializers.CharField(),
        category_label=serializers.CharField(), currency=serializers.CharField(),
        amount=serializers.DecimalField(max_digits=18, decimal_places=2),
    )}},
}
