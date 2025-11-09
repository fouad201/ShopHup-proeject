from django.urls import path
from . import views

urlpatterns = [
    # Categories
    path('categories/', views.category_list_create, name='category_list_create'),
    path('categories/<slug:slug>/', views.category_detail, name='category_detail'),
    
    # Brands
    path('brands/', views.brand_list, name='brand_list'),
    path('brands/<slug:slug>/', views.brand_detail, name='brand_detail'),
    
    # Tags
    path('tags/', views.tag_list, name='tag_list'),
    
    # Products - Browse & Search
    path('', views.product_list, name='product_list'),
    path('top-rated/', views.top_rated_products, name='top_rated_products'),
    path('featured/', views.featured_products, name='featured_products'),
    path('popular/', views.popular_products, name='popular_products'),
    path('detail/<slug:slug>/', views.product_detail, name='product_detail'),
    
    # Products - CRUD (Seller)
    path('my-products/', views.my_products, name='my_products'),
    path('create/', views.product_create, name='product_create'),
    path('update/<slug:slug>/', views.product_update, name='product_update'),
    path('delete/<slug:slug>/', views.product_delete, name='product_delete'),
    
    # Product Images
    path('<slug:slug>/images/upload/', views.product_image_upload, name='product_image_upload'),
    path('images/<int:image_id>/delete/', views.product_image_delete, name='product_image_delete'),
    
    # Reviews
    path('<slug:slug>/reviews/', views.product_reviews, name='product_reviews'),
    path('<slug:slug>/reviews/create/', views.review_create, name='review_create'),
]

