from django.urls import path
from . import views

urlpatterns = [
    path('user_profile/', views.user_profile_detail, name='user_profile'),
    path('wishlist/', views.wishlist_management, name='wishlist'),
    path('wishlist/remove/<int:item_id>/', views.remove_wishlist_item, name='remove_wishlist_item'),
]