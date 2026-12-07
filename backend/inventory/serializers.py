from django.contrib.auth.models import User
from rest_framework import serializers
from .models import Category, Supplier, Product, StockMovement

class RegisterSerializer(serializers.ModelSerializer):
    password = serializers.CharField(write_only=True, min_length=8)
    class Meta:
        model = User
        fields = ["id", "username", "email", "password"]
    def create(self, validated_data):
        return User.objects.create_user(**validated_data)

class CategorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = "__all__"

class SupplierSerializer(serializers.ModelSerializer):
    class Meta:
        model = Supplier
        fields = "__all__"

class ProductSerializer(serializers.ModelSerializer):
    category_name = serializers.CharField(source="category.name", read_only=True)
    supplier_name = serializers.CharField(source="supplier.name", read_only=True)
    is_low_stock = serializers.BooleanField(read_only=True)
    class Meta:
        model = Product
        fields = [
            "id", "sku", "name", "description", "category", "category_name",
            "supplier", "supplier_name", "cost_price", "selling_price",
            "quantity", "reorder_level", "is_low_stock", "created_at", "updated_at"
        ]

class StockMovementSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)
    sku = serializers.CharField(source="product.sku", read_only=True)
    created_by_name = serializers.CharField(source="created_by.username", read_only=True)
    class Meta:
        model = StockMovement
        fields = [
            "id", "product", "product_name", "sku", "movement_type",
            "quantity", "note", "created_by", "created_by_name", "created_at"
        ]
        read_only_fields = ["created_by", "created_at"]
    def validate_quantity(self, value):
        if value < 1:
            raise serializers.ValidationError("Quantity must be at least 1.")
        return value
