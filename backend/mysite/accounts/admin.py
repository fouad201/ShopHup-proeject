from django.contrib import admin
from django.contrib.auth.admin import UserAdmin
from django.utils.html import format_html
from django.db.models import Count
from .models import CustomUser


@admin.register(CustomUser)
class CustomUserAdmin(UserAdmin):
    model = CustomUser
    list_display = [
        'email', 'full_name', 'role_badge', 'email_verified_badge',
        'is_active_badge', 'product_count', 'order_count', 'date_joined'
    ]
    list_filter = ['is_seller', 'is_staff', 'is_superuser', 'is_active', 'email_verified', 'date_joined']
    search_fields = ['email', 'first_name', 'last_name', 'mobile_phone']
    ordering = ['-date_joined']
    
    fieldsets = (
        ('Login Info', {
            'fields': ('email', 'password')
        }),
        ('Personal Info', {
            'fields': ('first_name', 'last_name', 'mobile_phone', 'profile_picture')
        }),
        ('Permissions', {
            'fields': ('is_active', 'is_staff', 'is_superuser', 'is_seller', 'groups', 'user_permissions'),
            'classes': ('wide',)
        }),
        ('Email Verification', {
            'fields': ('email_verified', 'verification_token', 'token_created_at'),
            'classes': ('collapse',)
        }),
        ('Password Reset', {
            'fields': ('reset_password_token', 'reset_password_token_created'),
            'classes': ('collapse',)
        }),
        ('Important Dates', {
            'fields': ('date_joined', 'last_login'),
            'classes': ('collapse',)
        }),
    )
    
    add_fieldsets = (
        (None, {
            'classes': ('wide',),
            'fields': ('email', 'first_name', 'last_name', 'mobile_phone', 'password1', 'password2', 'is_seller'),
        }),
    )
    
    readonly_fields = ['date_joined', 'last_login', 'verification_token', 'token_created_at']

    actions = ['activate_users', 'deactivate_users', 'make_seller', 'remove_seller']

    def full_name(self, obj):
        return f'{obj.first_name} {obj.last_name}'
    full_name.short_description = 'Name'

    def role_badge(self, obj):
        if obj.is_superuser:
            return format_html(
                '<span style="background-color: #dc3545; color: white; padding: 3px 8px; border-radius: 3px;">👑 Admin</span>'
            )
        elif obj.is_seller:
            return format_html(
                '<span style="background-color: #007bff; color: white; padding: 3px 8px; border-radius: 3px;">🛍️ Seller</span>'
            )
        else:
            return format_html(
                '<span style="background-color: #6c757d; color: white; padding: 3px 8px; border-radius: 3px;">👤 Customer</span>'
            )
    role_badge.short_description = 'Role'

    def email_verified_badge(self, obj):
        if obj.email_verified:
            return format_html('<span style="color: #28a745; font-size: 18px;">✓</span>')
        return format_html('<span style="color: #dc3545; font-size: 18px;">✗</span>')
    email_verified_badge.short_description = 'Verified'

    def is_active_badge(self, obj):
        if obj.is_active:
            return format_html('<span style="color: #28a745; font-size: 18px;">✓</span>')
        return format_html('<span style="color: #dc3545; font-size: 18px;">✗</span>')
    is_active_badge.short_description = 'Active'

    def product_count(self, obj):
        if obj.is_seller:
            count = obj.products.count()
            return format_html('<strong>{}</strong>', count)
        return '-'
    product_count.short_description = 'Products'

    def order_count(self, obj):
        count = obj.orders.count()
        return format_html('<strong>{}</strong>', count)
    order_count.short_description = 'Orders'

    @admin.action(description='Activate selected users')
    def activate_users(self, request, queryset):
        updated = queryset.update(is_active=True)
        self.message_user(request, f'{updated} user(s) activated.')

    @admin.action(description='Deactivate selected users')
    def deactivate_users(self, request, queryset):
        updated = queryset.update(is_active=False)
        self.message_user(request, f'{updated} user(s) deactivated.')

    @admin.action(description='Upgrade to seller')
    def make_seller(self, request, queryset):
        updated = queryset.update(is_seller=True)
        self.message_user(request, f'{updated} user(s) upgraded to seller.')

    @admin.action(description='Remove seller status')
    def remove_seller(self, request, queryset):
        updated = queryset.update(is_seller=False)
        self.message_user(request, f'Seller status removed from {updated} user(s).')
