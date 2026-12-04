from rest_framework.generics import ListCreateAPIView, RetrieveUpdateDestroyAPIView
from rest_framework.permissions import IsAuthenticated
from rest_framework import filters
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.exceptions import PermissionDenied
from rest_framework.views import APIView
from rest_framework.response import Response

from .models import Product
from .serializers import ProductSerializer
from .pagination import ProductPagination
from .permissions import IsSellerOrReadOnly
from .filters import ProductFilter


def visible_products(user):
    if user.is_authenticated:
        return Product.objects.all()
    return Product.objects.exclude(is_prime=True)


class ProductListView(ListCreateAPIView):
    serializer_class = ProductSerializer
    filter_backends = [DjangoFilterBackend, filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["title", "brand"]
    ordering_fields = ["price", "rating"]
    filterset_class = ProductFilter
    pagination_class = ProductPagination

    def get_queryset(self):
        return visible_products(self.request.user)

    def get_permissions(self):
        if self.request.method == "POST":
            return [IsAuthenticated(), IsSellerOrReadOnly()]
        asked_for_prime = self.request.query_params.get("is_prime", "")
        if asked_for_prime.lower() in {"true", "1"}:
            return [IsAuthenticated()]
        return super().get_permissions()

    def perform_create(self, serializer):
        if self.request.user.user_type != "seller":
            raise PermissionDenied("Only seller accounts can add products.")
        serializer.save(seller=self.request.user)


class SellerProductListView(ListCreateAPIView):
    serializer_class = ProductSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = ProductPagination
    filter_backends = [filters.SearchFilter, filters.OrderingFilter]
    search_fields = ["title", "brand", "category"]
    ordering_fields = ["price", "rating", "title"]

    def get_queryset(self):
        if self.request.user.user_type != "seller":
            raise PermissionDenied("Seller account required.")
        return Product.objects.filter(seller=self.request.user).order_by("-id")

    def post(self, request, *args, **kwargs):
        raise PermissionDenied("Use POST /api/products/ to add a product.")


class SellerSummaryView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if request.user.user_type != "seller":
            raise PermissionDenied("Seller account required.")
        return Response({
            "products": Product.objects.filter(seller=request.user).count(),
            "orders_available": False,
            "message": "Order and revenue statistics will be available after the Orders module is implemented.",
        })


class ProductDetailView(RetrieveUpdateDestroyAPIView):
    serializer_class = ProductSerializer
    permission_classes = [IsSellerOrReadOnly]

    def get_queryset(self):
        queryset = visible_products(self.request.user)
        # Sellers can only edit/delete products they own. Product details remain
        # readable according to the existing public/Prime visibility rules.
        if self.request.method not in ("GET", "HEAD", "OPTIONS"):
            if not self.request.user.is_authenticated or self.request.user.user_type != "seller":
                return Product.objects.none()
            return queryset.filter(seller=self.request.user)
        return queryset
