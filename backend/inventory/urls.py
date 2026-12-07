from rest_framework.routers import DefaultRouter
from django.urls import path, include
from .views import CategoryViewSet, SupplierViewSet, ProductViewSet, StockMovementViewSet, DashboardView

router = DefaultRouter()
router.register("categories", CategoryViewSet)
router.register("suppliers", SupplierViewSet)
router.register("products", ProductViewSet)
router.register("stock-movements", StockMovementViewSet)

urlpatterns = [
    path("dashboard/", DashboardView.as_view(), name="dashboard"),
    path("", include(router.urls)),
]
