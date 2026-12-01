from datetime import timedelta
from unittest.mock import patch
from zoneinfo import ZoneInfo

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import TestCase
from django.utils import timezone
from rest_framework.test import APIClient

from api.services.grocery_catalog import refresh_catalog


class CategoryWorkflowTests(TestCase):
    def setUp(self):
        self.owner = get_user_model().objects.create_user("category-owner")
        self.other = get_user_model().objects.create_user("category-other")
        self.client = APIClient()
        self.client.force_authenticate(self.owner)

    def test_create_apply_rename_reassign_and_delete_custom_category(self):
        response = self.client.post("/api/categories/", {"name": "School supplies"}, format="json")
        self.assertEqual(response.status_code, 201, response.data)
        category_id = response.data["id"]
        token = f"custom:{category_id}"
        rule = self.client.post("/api/bank-statement/rules/", {"merchant": "Synthetic Stationery", "category": token})
        self.assertEqual(rule.status_code, 201, rule.data)
        preview = self.client.post("/api/bank-statement/preview/", {"file": SimpleUploadedFile(
            "synthetic.csv", b"Date,Description,Amount,Currency\n01.12.2026,Synthetic Stationery,-12.00,EUR\n",
            content_type="text/csv",
        )})
        self.assertEqual(preview.status_code, 201, preview.data)
        self.assertEqual(preview.data["transactions"][0]["category"], token)
        confirmation = self.client.post(f"/api/bank-statement/imports/{preview.data['id']}/confirm/", {}, format="json")
        self.assertEqual(confirmation.status_code, 200, confirmation.data)
        transactions = self.client.get("/api/transactions/?imported=true&limit=5").data["results"]
        self.assertEqual(len(transactions), 1)
        self.assertTrue(transactions[0]["imported"])
        transaction_path = f"/api/transaction/{transactions[0]['id']}/"
        category_path = f"/api/categories/{category_id}/"

        other = APIClient()
        other.force_authenticate(self.other)
        self.assertEqual(other.get("/api/categories/").data, [])
        self.assertEqual(other.patch(category_path, {"name": "No access"}).status_code, 404)
        self.assertEqual(other.post("/api/bank-statement/rules/", {"merchant": "Stationery", "category": token}).status_code, 400)
        self.assertEqual(other.patch(transaction_path, {"category": "general"}).status_code, 404)
        self.assertEqual(
            other.post("/api/transactions/", {"amount": "-1", "particulars": "Synthetic", "category": token}).status_code, 400,
        )

        self.assertEqual(self.client.patch(category_path, {"name": "Class supplies"}).status_code, 200)
        self.assertEqual(self.client.get("/api/transaction-stats/").data, [{
            "category": token, "category_label": "Class supplies", "currency": "EUR", "amount": "12.00",
        }])
        self.assertEqual(self.client.patch(transaction_path, {"category": "shopping"}).data["category"], "shopping")
        self.assertEqual(self.client.patch(transaction_path, {"category": token}).data["category"], token)
        self.assertEqual(self.client.delete(category_path).status_code, 204)
        self.assertEqual(self.client.get(transaction_path).data["category"], "general")
        self.assertEqual(self.client.get("/api/bank-statement/rules/").data, [])

    def test_removed_business_routes_return_404(self):
        for path in (
            "chat/", "stocks/watchlist/", "portfolios/", "goals/", "budgets/", "forecast/cash-flow/",
            "subscriptions/", "news/", "reports/", "receipts/preview/", "warranties/", "loyalty-cards/",
            "pantry/", "grocery/lists/invitations/", "grocery/personalized-deals/", "notifications/",
        ):
            with self.subTest(path=path):
                self.assertEqual(self.client.get("/api/" + path).status_code, 404)


class PromotionWorkflowTests(TestCase):
    def test_refresh_search_filters_and_unavailable_retailer(self):
        now = timezone.now()
        day = now.astimezone(ZoneInfo("Europe/Sofia")).date()
        row = {
            "name": "Synthetic Rice 500 g",
            "_catalog": {
                "source_url": "https://example.test/offer",
                "start": (day - timedelta(days=1)).isoformat(),
                "end": (day + timedelta(days=1)).isoformat(),
                "price_text": "2,99 €",
            },
        }
        with patch("api.services.grocery_catalog.ADAPTERS", {"lidl": lambda **kwargs: [row]}):
            self.assertEqual(refresh_catalog("lidl", now=now), ("success", 1))
        client = APIClient()
        client.force_authenticate(get_user_model().objects.create_user("promotion-reader"))
        offers = client.get("/api/grocery/promotions/", {"retailer": "lidl"}).data
        self.assertEqual(len(offers), 1, offers)
        offer = offers[0]
        self.assertTrue(offer["source_url"].startswith("https://"))
        search = client.get("/api/grocery/promotions/", {"q": offer["product_name"], "currency": offer["currency"]})
        self.assertEqual(search.data, offers)
        self.assertEqual(client.get("/api/grocery/promotions/", {"retailer": "billa"}).data, [])
        self.assertFalse(client.get("/api/leaflet/billa/").data["available"])
