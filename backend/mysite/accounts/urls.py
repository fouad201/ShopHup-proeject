from django.urls import path
from . import views

urlpatterns = [
    # Authentication
    path('register/', views.register_user, name='register'),
    path('register_seller/', views.register_seller, name='register_seller'),
    path('login/', views.login_user, name='login'),
    path('logout/', views.logout_user, name='logout'),
    path('token_refresh/', views.refresh_token, name='token_refresh'),
    
    # Account activation
    path('activate/<uuid:token>/', views.activate_account, name='activate_account'),
    path('resend_activation/', views.resend_activation_email, name='resend_activation'),
    
    # Profile management (basic user info)
    path('profile/', views.get_user_profile, name='profile'),
    path('profile_update/', views.update_user_profile, name='update_profile'),
    
    # Password management
    path('change_password/', views.change_password, name='change_password'),
    path('password_reset/', views.password_reset_request, name='password_reset'),
    path('password-reset-confirm/<uuid:token>/', views.password_reset_confirm, name='password_reset_confirm'),
    
    # Seller Management
    path('become_seller/', views.become_seller, name='become_seller'),
    
    # Account utilities
    path('check_email/', views.check_email_exists, name='check_email'),
    path('delete_account/', views.delete_user_account, name='delete_account'),
]