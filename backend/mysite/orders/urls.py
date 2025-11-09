from django.urls import path
from . import views

urlpatterns = [
    # Cart URLs
    path('cart/', views.cart_detail, name='cart_detail'),
    path('cart/add/', views.cart_add_item, name='cart_add_item'),
    path('cart/update/<int:item_id>/', views.cart_update_item, name='cart_update_item'),
    path('cart/remove/<int:item_id>/', views.cart_remove_item, name='cart_remove_item'),
    path('cart/clear/', views.cart_clear, name='cart_clear'),
    
    # Shipping Address URLs
    path('shipping-addresses/', views.shipping_address_list_create, name='shipping_address_list_create'),
    path('shipping-addresses/<int:address_id>/', views.shipping_address_detail, name='shipping_address_detail'),
    
    # Checkout & Orders (Customer)
    path('checkout/', views.checkout, name='checkout'),
    path('orders/', views.order_list, name='order_list'),
    path('orders/<str:order_number>/', views.order_detail, name='order_detail'),
    
    # Seller Dashboard
    path('seller/dashboard/', views.seller_dashboard, name='seller_dashboard'),
    path('seller/orders/', views.seller_orders, name='seller_orders'),
    path('seller/orders/<str:order_number>/', views.seller_order_detail, name='seller_order_detail'),
    path('seller/orders/<str:order_number>/update-status/', views.seller_update_order_status, name='seller_update_order_status'),
    path('seller/orders/<str:order_number>/update-payment/', views.seller_update_payment_status, name='seller_update_payment_status'),
]


