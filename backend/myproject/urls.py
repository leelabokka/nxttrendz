from django.contrib import admin
from django.urls import path, include
from products.views import SellerProductListView, SellerSummaryView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/products/', include('products.urls')),
    path('api/users/', include('users.urls')),
    path('api/cart/', include('cart.urls')),
    path('api/seller/products/', SellerProductListView.as_view(), name='seller-products'),
    path('api/seller/summary/', SellerSummaryView.as_view(), name='seller-summary'),
]
