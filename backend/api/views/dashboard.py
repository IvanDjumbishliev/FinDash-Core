import re
from collections import defaultdict
from datetime import datetime, time
from decimal import Decimal
from zoneinfo import ZoneInfo

from django.utils import timezone
from rest_framework import serializers
from rest_framework.response import Response
from rest_framework.views import APIView

from api.models import GroceryOffer, Transaction
from api.serializers import TransactionSerializer

from .deals import cached_deal_highlights

ZERO = Decimal("0.00")
REFUND = re.compile(
    r"\b(?:refund(?:ed)?|merchant reversal|purchase reversal|card reversal|chargeback|"
    r"възстановен[аио]? сум[аи]|възстановяване на сум[аи]|сторно)\b",
    re.IGNORECASE,
)
INTERNAL_TRANSFER = re.compile(
    r"\b(?:internal transfer|self[- ]transfer|own accounts? transfer|"
    r"transfer between (?:(?:my|own|personal) )?accounts|"
    r"transfer (?:to|from) (?:my |own |personal )(?:accounts?|savings)|"
    r"transfer (?:to|from) savings|"
    r"вътрешен превод|превод между (?:мои |собствени )?сметки)\b",
    re.IGNORECASE,
)

MAX_ACTIVITY_ROWS = 40_000
SECTIONS = ("overview", "monthly", "deals")


def activity(owner, start, end):
    totals = defaultdict(lambda: {"income": ZERO, "expenses": ZERO, "refunds": ZERO, "categories": defaultdict(lambda: ZERO)})
    rows = Transaction.objects.filter(
        user=owner, timestamp__gte=start, timestamp__lte=end,
    ).order_by().values_list("currency", "category", "amount", "particulars", "custom_category__name")
    for index, (currency, category, amount, description, custom_category) in enumerate(rows[:MAX_ACTIVITY_ROWS + 1].iterator()):
        if index == MAX_ACTIVITY_ROWS:
            return None
        if not amount or INTERNAL_TRANSFER.search(description):
            continue
        row = totals[currency.strip().upper()]
        category = custom_category or Transaction.Category(category).label
        if amount < 0:
            row["expenses"] -= amount
            row["categories"][category] -= amount
        elif REFUND.search(description):
            row["refunds"] += amount
            row["categories"][category] -= amount
        else:
            row["income"] += amount
    return [
        {
            "currency": currency, "income": str(row["income"]), "expenses": str(row["expenses"] - row["refunds"]),
            "net": str(row["income"] - row["expenses"] + row["refunds"]),
            "categories": {category: str(amount) for category, amount in row["categories"].items()},
        }
        for currency, row in sorted(totals.items())
    ]


class DashboardView(APIView):
    def get(self, request):
        requested = request.query_params.getlist("sections") or [",".join(SECTIONS)]
        sections = set(requested[0].split(",", len(SECTIONS)))
        if len(requested) != 1 or not sections <= set(SECTIONS):
            raise serializers.ValidationError({"sections": "Choose supported dashboard sections."})
        user = request.user
        zone = ZoneInfo("UTC")
        now = timezone.now()
        today = timezone.localdate(now, timezone=zone)
        month = today.replace(day=1)
        response = {"month": month.isoformat(), "username": user.username}
        if sections & {"overview", "monthly"}:
            response["activity"] = activity(user, datetime.combine(month, time.min, zone), now)
        if "overview" in sections:
            recent = Transaction.objects.filter(user=user, timestamp__lte=now).select_related("custom_category").order_by("-timestamp", "-pk")[:5]
            response["recent"] = TransactionSerializer(recent, many=True).data
        if "deals" in sections:
            response["deals"] = list(GroceryOffer.objects.current().filter(availability_status="advertised")
                                     .order_by("-last_successful_update", "retailer", "pk")
                                     .values("id", "product_name", "retailer", "price", "currency", "expires_on")[:6])
            for offer in response["deals"]:
                offer["price"] = format(offer["price"], ".2f")
            if not response["deals"]:
                response["deals"] = cached_deal_highlights(now)
        return Response(response)
