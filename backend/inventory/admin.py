from django.contrib import admin
from .models import Category, Supplier, Product, StockMovement

admin.site.register(Category)
admin.site.register(Supplier)
@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = ("sku", "name", "category", "quantity", "reorder_level")
    search_fields = ("sku", "name")
    list_filter = ("category",)
@admin.register(StockMovement)
class StockMovementAdmin(admin.ModelAdmin):
    list_display = ("product", "movement_type", "quantity", "created_by", "created_at")
    list_filter = ("movement_type", "created_at")
