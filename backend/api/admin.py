from django.contrib import admin

from .models import GroceryCatalogRefresh, GroceryOffer

admin.site.site_header = "FinDash Core administration"
admin.site.register([GroceryCatalogRefresh, GroceryOffer])
