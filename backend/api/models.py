from uuid import uuid4

from django.contrib.auth.models import User
from django.db import models
from django.db.models.functions import Lower
from django.utils import timezone


class Category(models.Model):
    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name="expense_categories")
    name = models.CharField(max_length=50)

    class Meta:
        ordering = ["name", "pk"]
        constraints = [
            models.UniqueConstraint(Lower("name"), "owner", name="unique_expense_category_name"),
        ]


class Transaction(models.Model):
    class Category(models.TextChoices):
        BUSINESS_SERVICES = "business services"
        SHOPPING = "shopping"
        ENTERTAINMENT = "entertainment"
        GROCERIES = "groceries"
        EATING_OUT = "eating out"
        BILLS = "bills"
        TRANSPORT = "transport"
        HEALTH = "health"
        TRAVEL = "travel"
        FINANCE = "finance"
        GENERAL = "general"

    user = models.ForeignKey(User, on_delete=models.CASCADE)
    amount = models.DecimalField(max_digits=10, decimal_places=2)
    timestamp = models.DateTimeField(default=timezone.now)
    category = models.CharField(choices=Category, max_length=50)
    custom_category = models.ForeignKey("Category", null=True, blank=True, on_delete=models.SET_NULL)
    particulars = models.TextField(
        help_text="Description of the transaction, either the sender or collector"
    )
    currency = models.CharField(
        max_length=3, default="USD", help_text="Currency of the transaction"
    )

    merchant = models.CharField(max_length=255, blank=True)
    normalized_merchant = models.CharField(max_length=255, blank=True)
    source_normalized_merchant = models.CharField(max_length=255, blank=True)
    statement_reference = models.CharField(max_length=128, blank=True)
    statement_import = models.ForeignKey(
        "StatementImport", null=True, blank=True, on_delete=models.SET_NULL,
        related_name="imported_transactions",
    )

    class Meta:
        indexes = [models.Index(fields=["user", "timestamp"], name="txn_user_timestamp_idx")]

    def __str__(self):
        return (
            f"{self.user.username} - {self.amount} - {self.category} - {self.timestamp}"
        )


class StatementImport(models.Model):
    class Status(models.TextChoices):
        NEEDS_MAPPING = "needs_mapping", "Needs mapping"
        READY = "ready", "Ready"
        FAILED = "failed", "Failed"
        IMPORTED = "imported", "Imported"
        EXPIRED = "expired", "Expired"
        DISCARDED = "discarded", "Discarded"

    id = models.UUIDField(primary_key=True, default=uuid4, editable=False)
    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name="statement_imports")
    file_format = models.CharField(max_length=3, blank=True)
    status = models.CharField(max_length=13, choices=Status.choices)
    parsed_rows = models.JSONField(default=list, blank=True)
    errors = models.JSONField(default=list, blank=True)
    row_count = models.PositiveIntegerField(default=0)
    imported_count = models.PositiveIntegerField(null=True, blank=True)
    revision = models.PositiveIntegerField(default=0)
    expires_at = models.DateTimeField(db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)


class MerchantCategoryRule(models.Model):
    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name="merchant_category_rules")
    merchant = models.CharField(max_length=255)
    normalized_merchant = models.CharField(max_length=255)
    category = models.CharField(max_length=50, choices=Transaction.Category.choices)

    custom_category = models.ForeignKey(Category, null=True, blank=True, on_delete=models.CASCADE)

    class Meta:
        ordering = ["merchant", "pk"]
        constraints = [
            models.UniqueConstraint(
                fields=["owner", "normalized_merchant"], name="unique_merchant_category_rule"
            ),
        ]


class GroceryRetailer(models.TextChoices):
    LIDL = "lidl", "Lidl"
    KAUFLAND = "kaufland", "Kaufland"
    FANTASTICO = "fantastico", "Fantastico"


class GroceryCatalogRefresh(models.Model):
    retailer = models.CharField(max_length=10, choices=GroceryRetailer.choices, primary_key=True)
    last_attempt_at = models.DateTimeField()
    last_success_at = models.DateTimeField(null=True)
    status = models.CharField(max_length=12)
    offer_count = models.PositiveIntegerField(default=0)


GROCERY_CATALOG_FRESHNESS_HOURS = 48


class GroceryOfferQuerySet(models.QuerySet):
    def current(self, *, now=None):
        from datetime import timedelta
        from zoneinfo import ZoneInfo

        from django.utils import timezone

        now = now or timezone.now()
        today = now.astimezone(ZoneInfo("Europe/Sofia")).date()
        return self.filter(
            starts_on__lte=today, expires_on__gte=today,
            last_successful_update__gte=now - timedelta(hours=GROCERY_CATALOG_FRESHNESS_HOURS),
            last_successful_update=models.Subquery(
                GroceryCatalogRefresh.objects.filter(retailer=models.OuterRef("retailer")).values("last_success_at")[:1],
            ),
            price__isnull=False, currency__isnull=False,
        ).filter(
            models.Q(starts_at__isnull=True) | models.Q(starts_at__lte=now),
            models.Q(expires_at__isnull=True) | models.Q(expires_at__gte=now),
        )

    def comparable(self, *, now=None):
        return self.current(now=now).filter(
            unit_price__isnull=False, requires_membership=False,
        )


class GroceryOffer(models.Model):
    class Unit(models.TextChoices):
        KILOGRAM = "kg", "Kilogram"
        LITER = "l", "Liter"
        ITEM = "item", "Item"

    retailer = models.CharField(max_length=10, choices=GroceryRetailer.choices)
    retailer_product_id = models.CharField(max_length=255, blank=True)
    retailer_offer_id = models.CharField(max_length=255, blank=True)
    fingerprint = models.CharField(max_length=64)
    product_name = models.CharField(max_length=255)
    normalized_name = models.CharField(max_length=255, db_index=True)
    brand = models.CharField(max_length=120, blank=True)
    category = models.CharField(max_length=120, blank=True)
    price = models.DecimalField(max_digits=12, decimal_places=2, null=True)
    currency = models.CharField(max_length=3, null=True)
    quantity = models.DecimalField(max_digits=14, decimal_places=6, null=True)
    measurement_unit = models.CharField(max_length=4, choices=Unit.choices, blank=True)
    pack_count = models.PositiveIntegerField(null=True)
    unit_price = models.DecimalField(max_digits=24, decimal_places=6, null=True)
    discount_percent = models.PositiveSmallIntegerField(null=True, blank=True)
    starts_on = models.DateField(null=True)
    expires_on = models.DateField(null=True)
    starts_at = models.DateTimeField(null=True)
    expires_at = models.DateTimeField(null=True)
    image_url = models.URLField(max_length=2048, blank=True)
    source_url = models.URLField(max_length=2048)
    last_successful_update = models.DateTimeField()
    availability_status = models.CharField(max_length=16, default="unverified")
    requires_membership = models.BooleanField(default=False)

    objects = GroceryOfferQuerySet.as_manager()

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["retailer", "fingerprint"], name="grocery_offer_retailer_fingerprint"),
        ]
        indexes = [
            models.Index(fields=["retailer", "expires_on", "last_successful_update"], name="grocery_offer_activity_idx"),
        ]


class GroceryMatchReview(models.Model):
    class Decision(models.TextChoices):
        APPROVE = "approve", "Comparable"
        REJECT = "reject", "Incompatible"

    left = models.ForeignKey(GroceryOffer, on_delete=models.CASCADE, related_name="match_reviews_as_left")
    right = models.ForeignKey(GroceryOffer, on_delete=models.CASCADE, related_name="match_reviews_as_right")
    signature = models.CharField(max_length=64)
    decision = models.CharField(max_length=7, choices=Decision.choices)
    reviewer = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    reviewed_at = models.DateTimeField(auto_now=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["left", "right"], name="grocery_review_unique_pair"),
            models.CheckConstraint(condition=models.Q(left_id__lt=models.F("right_id")), name="grocery_review_ordered_pair"),
        ]


class GroceryShoppingList(models.Model):
    owner = models.ForeignKey(User, on_delete=models.CASCADE, related_name="grocery_shopping_lists")
    name = models.CharField(max_length=80)
    settings = models.JSONField()
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at", "-pk"]
        constraints = [
            models.UniqueConstraint(fields=["owner", "name"], name="grocery_shopping_list_owner_name"),
        ]
