"""Browser coverage for expense categories, catalog promotions and basket recommendations."""
import sys
from datetime import timedelta
from uuid import uuid4
from zoneinfo import ZoneInfo

import requests

from browser_harness import Browser, browser_test_password, main, serve, wait_for


def seed_offers():
    from django.core.cache import cache
    from django.utils import timezone
    from api.models import GroceryCatalogRefresh, GroceryOffer
    from api.services.grocery_catalog import normalize_offer
    from api.views.deals import DEAL_CACHE_KEYS

    now = timezone.now()
    day = now.astimezone(ZoneInfo("Europe/Sofia")).date()
    for retailer, price in (("lidl", "2,00 €"), ("kaufland", "3,00 €")):
        GroceryCatalogRefresh.objects.create(
            retailer=retailer, last_attempt_at=now, last_success_at=now, status="success", offer_count=1,
        )
        values = normalize_offer({
            "name": "Rice 1 kg",
            "_catalog": {
                "source_url": f"https://example.test/{retailer}",
                "start": (day - timedelta(days=1)).isoformat(),
                "end": (day + timedelta(days=1)).isoformat(),
                "price_text": price,
            },
        }, now)
        GroceryOffer.objects.create(retailer=retailer, **values)
        cache.set(DEAL_CACHE_KEYS[retailer], [{
            "name": "Rice 1 kg", "price": price, "image_url": "https://example.test/rice.png",
            "discount_percent": 0,
        }])
    cache.set(DEAL_CACHE_KEYS["fantastico"], [])


def save_loyalty_card(browser, site):
    browser.execute("""
        document.querySelector('.loyalty-wallet-add summary').click();
        const canvas = document.createElement('canvas');
        const context = canvas.getContext('2d');
        context.fillRect(10, 10, 50, 30);
        const png = atob(canvas.toDataURL('image/png').split(',')[1]);
        const bytes = Uint8Array.from(png, char => char.charCodeAt(0));
        const transfer = new DataTransfer();
        transfer.items.add(new File([bytes], 'synthetic-card.png', {type: 'image/png'}));
        document.querySelector('input[name=photo]').files = transfer.files;
    """)
    assert browser.click("Save card")
    wait_for(lambda: "BILLA Card saved" in browser.execute("return document.body.innerText;"))
    browser.navigate(site + "/promotions")
    wait_for(lambda: browser.click("Show BILLA Card"))
    wait_for(lambda: browser.execute("return document.querySelector('.loyalty-wallet-card img')?.naturalWidth > 0;"))


def run(base, site, driver, firefox, temporary):
    username = f"core-browser-{uuid4().hex[:8]}"
    password = browser_test_password()
    account = requests.post(base + "/api/user/register/", json={"username": username, "password": password}, timeout=5)
    assert account.status_code == 201
    token = account.json()["access"]
    headers = {"Authorization": f"Bearer {token}"}
    transaction = requests.post(base + "/api/transactions/", headers=headers, json={
        "amount": "-12.00", "particulars": "Synthetic stationery", "category": "general", "currency": "EUR",
    }, timeout=5)
    assert transaction.status_code == 201
    tx_selector = f'[aria-label="Category for transaction {transaction.json()["id"]}"]'

    browser = Browser(driver, firefox)
    try:
        browser.navigate(site + "/login")
        browser.change('input[name="username"]', username)
        browser.change('input[name="password"]', password)
        assert browser.click("Login")
        wait_for(lambda: browser.execute("return document.querySelector('h1')?.textContent.startsWith('Welcome back');"))
        browser.navigate(site + "/transactions")
        wait_for(lambda: browser.execute('return !!document.querySelector(".category-form input");'))
        browser.change(".category-form input", "Synthetic school supplies")
        assert browser.click("Add category")
        wait_for(lambda: "Category saved." in browser.execute("return document.body.innerText;"))
        category = requests.get(base + "/api/categories/", headers=headers, timeout=5).json()[0]
        token = f"custom:{category['id']}"
        wait_for(lambda: browser.execute(
            "return [...document.querySelector(arguments[0]).options].some(o => o.value === arguments[1]);",
            tx_selector, token,
        ))
        browser.change(tx_selector, token)
        wait_for(lambda: "Transaction category updated." in browser.execute("return document.body.innerText;"))
        assert browser.click("Synthetic school supplies")
        browser.change(".category-form input", "Synthetic class supplies")
        assert browser.click("Save category")
        wait_for(lambda: "Synthetic class supplies" in browser.execute("return document.body.innerText;"))
        browser.navigate(site + "/")
        wait_for(lambda: "Synthetic class supplies" in browser.execute("return document.body.innerText;"))

        browser.navigate(site + "/transactions")
        wait_for(lambda: browser.click("Synthetic class supplies"))
        browser.execute("window.confirm = () => true;")
        assert browser.click("Delete category")
        wait_for(lambda: browser.execute("return document.querySelector(arguments[0])?.value === 'general';", tx_selector))

        browser.navigate(site + "/promotions")
        wait_for(lambda: "3,00 €" in browser.execute("return document.querySelector('.deals-container')?.innerText || '';"))
        browser.execute("document.querySelector('button[aria-label=Lidl]').click();")
        wait_for(lambda: "2,00 €" in browser.execute("return document.querySelector('.deals-container')?.innerText || '';"))
        browser.change('input[type="search"]', "Rice 1 kg")
        assert browser.click("Search")
        wait_for(lambda: "2 matching offers" in browser.execute("return document.body.innerText;"))
        save_loyalty_card(browser, site)

        browser.navigate(site + "/grocery")
        wait_for(lambda: browser.execute('return !!document.querySelector("#grocery-search-input");'))
        browser.change("#grocery-search-input", "Rice 1 kg")
        assert browser.click("Add item")
        browser.change(".grocery-setting-grid select", "max_verified_savings")
        browser.change(".grocery-setting-grid input", "2.50")
        assert browser.click("Optimize basket")
        wait_for(lambda: "Used only exact product matches" in browser.execute("return document.body.innerText;"))
        assert "Savings from verified offers" in browser.execute("return document.body.innerText;")
        browser.change('form input[maxlength="80"]', "Weekly rice")
        assert browser.click("Save list")
        wait_for(lambda: "Weekly rice" in browser.execute("return document.querySelector('.grocery-saved-list')?.innerText || '';"))
        other_name = f"other-{uuid4().hex[:8]}"
        other = requests.post(base + "/api/user/register/", json={
            "username": other_name, "password": password,
        }, timeout=5).json()
        other_headers = {"Authorization": f"Bearer {other['access']}"}
        assert requests.get(base + "/api/grocery/lists/", headers=other_headers, timeout=5).json() == []
        dashboard = requests.get(base + "/api/dashboard/", headers=other_headers, timeout=5).json()
        assert dashboard["recent"] == [] and dashboard["activity"] == []
        browser.navigate(site + "/")
        wait_for(lambda: "Last estimated total" in browser.execute("return document.body.innerText;"))

        for account_name in (other_name, username):
            browser.navigate(site + "/logout")
            wait_for(lambda: browser.execute("return !!document.querySelector('input[name=username]');"))
            browser.change('input[name="username"]', account_name)
            browser.change('input[name="password"]', password)
            assert browser.click("Login")
            wait_for(lambda: browser.execute("return document.querySelector('h1')?.textContent.startsWith('Welcome back');"))
            browser.navigate(site + "/promotions")
            wait_for(lambda: browser.execute("return !!document.querySelector('#loyalty-wallet-title');"))
            if account_name == other_name:
                assert not browser.click("Show BILLA Card")
            else:
                assert browser.click("Show BILLA Card")
                assert browser.click("Remove BILLA Card")
                wait_for(lambda: "Card removed." in browser.execute("return document.body.innerText;"))
                browser.navigate(site + "/promotions")
                wait_for(lambda: browser.execute("return !!document.querySelector('#loyalty-wallet-title');"))
                assert not browser.click("Show BILLA Card")

        for path in (
            "chat", "stocks", "portfolios", "goals", "budgets", "forecast", "subscriptions", "news",
            "reports", "receipts", "warranties", "loyalty-wallet", "pantry", "grocery/household/1",
            "my-deals", "my-products", "notifications",
        ):
            browser.navigate(site + "/" + path)
            wait_for(lambda: browser.execute("return document.querySelector('h1')?.textContent === '404 Not Found';"))
        print("Passed login, categories, promotions, loyalty card persistence and account isolation, basket optimization, dashboard, and removed route checks.")
    finally:
        browser.close()


if __name__ == "__main__":
    if sys.argv[1:2] == ["--serve"]:
        serve(*sys.argv[2:], configure=seed_offers)
    else:
        main(run, __file__)
