from django.db import transaction
from django.db.models import F, Sum, DecimalField, ExpressionWrapper
from rest_framework import generics, viewsets, status
from rest_framework.decorators import action
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Category, Supplier, Product, StockMovement
from .serializers import (
    RegisterSerializer, CategorySerializer, SupplierSerializer,
    ProductSerializer, StockMovementSerializer
)

class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [AllowAny]

class CategoryViewSet(viewsets.ModelViewSet):
    queryset = Category.objects.all().order_by("name")
    serializer_class = CategorySerializer

class SupplierViewSet(viewsets.ModelViewSet):
    queryset = Supplier.objects.all().order_by("name")
    serializer_class = SupplierSerializer

class ProductViewSet(viewsets.ModelViewSet):
    queryset = Product.objects.select_related("category", "supplier").all().order_by("-created_at")
    serializer_class = ProductSerializer
    def get_queryset(self):
        qs = super().get_queryset()
        search = self.request.query_params.get("search")
        category = self.request.query_params.get("category")
        low_stock = self.request.query_params.get("low_stock")
        if search:
            from django.db.models import Q
            qs = qs.filter(Q(name__icontains=search) | Q(sku__icontains=search))
        if category:
            qs = qs.filter(category_id=category)
        if low_stock == "true":
            qs = qs.filter(quantity__lte=F("reorder_level"))
        return qs

class StockMovementViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = StockMovement.objects.select_related("product", "created_by").all()
    serializer_class = StockMovementSerializer
    @action(detail=False, methods=["post"], url_path="adjust")
    def adjust(self, request):
        serializer = StockMovementSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data
        with transaction.atomic():
            product = Product.objects.select_for_update().get(pk=data["product"].pk)
            qty = data["quantity"]
            if data["movement_type"] == StockMovement.OUT and product.quantity < qty:
                return Response(
                    {"detail": "Insufficient stock for this stock-out."},
                    status=status.HTTP_400_BAD_REQUEST
                )
            if data["movement_type"] == StockMovement.IN:
                Product.objects.filter(pk=product.pk).update(quantity=F("quantity") + qty)
            else:
                Product.objects.filter(pk=product.pk).update(quantity=F("quantity") - qty)
            movement = serializer.save(created_by=request.user)
        return Response(StockMovementSerializer(movement).data, status=status.HTTP_201_CREATED)

class DashboardView(APIView):
    permission_classes = [IsAuthenticated]
    def get(self, request):
        products = Product.objects.all()
        valuation_expression = ExpressionWrapper(
            F("quantity") * F("cost_price"),
            output_field=DecimalField(max_digits=18, decimal_places=2)
        )
        total_products = products.count()
        total_units = products.aggregate(total=Sum("quantity"))["total"] or 0
        stock_value = products.aggregate(total=Sum(valuation_expression))["total"] or 0
        low_stock = products.filter(quantity__lte=F("reorder_level")).count()
        return Response({
            "total_products": total_products,
            "total_units": total_units,
            "stock_value": str(stock_value),
            "low_stock_count": low_stock,
        })
