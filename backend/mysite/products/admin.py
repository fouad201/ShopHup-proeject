from django.contrib import admin
from django.utils.html import format_html
from django.urls import path
from django.shortcuts import render
from django.db.models import Count, Sum, Avg, Q
from django.utils import timezone
from datetime import timedelta
from .models import Category, Brand, Tag, Product, ProductImage, Review


# =============================
# Custom Actions
# =============================

@admin.action(description='Approve selected products')
def approve_products(modeladmin, request, queryset):
    """Approve products"""
    updated = queryset.update(is_approved=True, approval_note='Approved by admin')
    modeladmin.message_user(request, f'{updated} product(s) approved successfully.')

@admin.action(description='Reject selected products')
def reject_products(modeladmin, request, queryset):
    """Reject products"""
    updated = queryset.update(is_approved=False, is_active=False, approval_note='Rejected by admin')
    modeladmin.message_user(request, f'{updated} product(s) rejected.')

@admin.action(description='Mark as featured')
def mark_featured(modeladmin, request, queryset):
    """Mark products as featured"""
    updated = queryset.update(is_featured=True)
    modeladmin.message_user(request, f'{updated} product(s) marked as featured.')

@admin.action(description='Remove featured status')
def remove_featured(modeladmin, request, queryset):
    """Remove featured status"""
    updated = queryset.update(is_featured=False)
    modeladmin.message_user(request, f'Featured status removed from {updated} product(s).')

@admin.action(description='✨ Approve & Feature (Frontend Ready)')
def approve_and_feature(modeladmin, request, queryset):
    """Approve and feature products - makes them immediately visible in featured section"""
    updated = queryset.update(
        is_approved=True,
        is_featured=True,
        is_active=True,
        approval_note='Approved and featured by admin'
    )
    modeladmin.message_user(
        request, 
        f'✨ {updated} product(s) approved and featured! They will now appear in the frontend featured section.',
        level='SUCCESS'
    )

@admin.action(description='Activate selected products')
def activate_products(modeladmin, request, queryset):
    """Activate products"""
    updated = queryset.update(is_active=True)
    modeladmin.message_user(request, f'{updated} product(s) activated.')

@admin.action(description='Deactivate selected products')
def deactivate_products(modeladmin, request, queryset):
    """Deactivate products"""
    updated = queryset.update(is_active=False)
    modeladmin.message_user(request, f'{updated} product(s) deactivated.')


# =============================
# Inline Admins
# =============================

class ProductImageInline(admin.TabularInline):
    model = ProductImage
    extra = 1
    fields = ['image', 'alt_text', 'is_primary', 'order']


# =============================
# Custom Filters
# =============================

class ApprovalStatusFilter(admin.SimpleListFilter):
    title = 'approval status'
    parameter_name = 'approval'

    def lookups(self, request, model_admin):
        return (
            ('pending', 'Pending Approval'),
            ('approved', 'Approved'),
            ('rejected', 'Rejected'),
        )

    def queryset(self, request, queryset):
        if self.value() == 'pending':
            return queryset.filter(is_approved=False, is_active=True)
        if self.value() == 'approved':
            return queryset.filter(is_approved=True)
        if self.value() == 'rejected':
            return queryset.filter(is_approved=False, is_active=False)


# =============================
# Model Admins
# =============================

@admin.register(Category)
class CategoryAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug', 'parent', 'product_count', 'is_active', 'created_at']
    list_filter = ['is_active', 'created_at']
    search_fields = ['name', 'description']
    prepopulated_fields = {'slug': ('name',)}
    list_editable = ['is_active']
    readonly_fields = ['created_at', 'updated_at']

    def product_count(self, obj):
        count = obj.products.filter(is_active=True).count()
        return format_html('<strong>{}</strong>', count)
    product_count.short_description = 'Products'


@admin.register(Brand)
class BrandAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug', 'website', 'product_count', 'is_active', 'created_at']
    list_filter = ['is_active', 'created_at']
    search_fields = ['name', 'description']
    prepopulated_fields = {'slug': ('name',)}
    list_editable = ['is_active']
    readonly_fields = ['created_at', 'updated_at']

    def product_count(self, obj):
        count = obj.products.filter(is_active=True).count()
        return format_html('<strong>{}</strong>', count)
    product_count.short_description = 'Products'


@admin.register(Tag)
class TagAdmin(admin.ModelAdmin):
    list_display = ['name', 'slug', 'product_count', 'created_at']
    search_fields = ['name']
    prepopulated_fields = {'slug': ('name',)}
    readonly_fields = ['created_at']

    def product_count(self, obj):
        count = obj.products.filter(is_active=True).count()
        return format_html('<strong>{}</strong>', count)
    product_count.short_description = 'Products'


@admin.register(Product)
class ProductAdmin(admin.ModelAdmin):
    list_display = [
        'title', 'seller', 'price', 'discount_badge', 'stock_badge',
        'category', 'approval_badge', 'featured_badge', 'active_badge',
        'views_count', 'rating_display', 'created_at'
    ]
    list_filter = [
        ApprovalStatusFilter, 'is_featured', 'is_active',
        'category', 'brand', 'created_at'
    ]
    search_fields = ['title', 'description', 'sku', 'seller__email']
    filter_horizontal = ['tags']
    inlines = [ProductImageInline]
    readonly_fields = ['slug', 'views_count', 'created_at', 'updated_at', 'rating_summary']
    actions = [
        approve_products, reject_products,
        mark_featured, remove_featured,
        approve_and_feature,  # NEW: One-click approve + feature
        activate_products, deactivate_products
    ]
    
    fieldsets = (
        ('Basic Information', {
            'fields': ('seller', 'title', 'slug', 'description')
        }),
        ('Pricing & Inventory', {
            'fields': ('price', 'discount_percentage', 'stock_quantity', 'sku')
        }),
        ('Categorization', {
            'fields': ('category', 'brand', 'tags')
        }),
        ('Status & Approval', {
            'fields': ('is_active', 'is_featured', 'is_approved', 'approval_note'),
            'classes': ('wide',)
        }),
        ('Statistics', {
            'fields': ('views_count', 'rating_summary'),
            'classes': ('collapse',)
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at'),
            'classes': ('collapse',)
        }),
    )

    def get_urls(self):
        urls = super().get_urls()
        custom_urls = [
            path('analytics/', self.admin_site.admin_view(self.analytics_view), name='products_analytics'),
        ]
        return custom_urls + urls

    def analytics_view(self, request):
        """Custom analytics view"""
        # Overall stats
        total_products = Product.objects.filter(is_active=True).count()
        pending_approval = Product.objects.filter(is_approved=False, is_active=True).count()
        featured_products = Product.objects.filter(is_featured=True).count()
        
        # Revenue stats (from orders)
        from orders.models import OrderItem
        total_revenue = OrderItem.objects.aggregate(total=Sum('subtotal'))['total'] or 0
        total_orders = OrderItem.objects.values('order').distinct().count()
        
        # Top products
        top_products = Product.objects.filter(is_active=True).order_by('-views_count')[:10]
        
        # Category distribution
        category_stats = Category.objects.annotate(
            product_count=Count('products', filter=Q(products__is_active=True))
        ).order_by('-product_count')[:10]
        
        # Recent products needing approval
        pending_products = Product.objects.filter(
            is_approved=False, is_active=True
        ).order_by('-created_at')[:10]

        context = {
            'title': 'Product Analytics Dashboard',
            'total_products': total_products,
            'pending_approval': pending_approval,
            'featured_products': featured_products,
            'total_revenue': total_revenue,
            'total_orders': total_orders,
            'top_products': top_products,
            'category_stats': category_stats,
            'pending_products': pending_products,
        }
        return render(request, 'admin/products/analytics.html', context)

    def discount_badge(self, obj):
        if obj.discount_percentage > 0:
            return format_html(
                '<span style="background-color: #28a745; color: white; padding: 3px 8px; border-radius: 3px;">'
                '{}% OFF</span>',
                int(obj.discount_percentage)
            )
        return '-'
    discount_badge.short_description = 'Discount'

    def stock_badge(self, obj):
        if obj.stock_quantity == 0:
            color = '#dc3545'
            text = 'Out of Stock'
        elif obj.stock_quantity < 10:
            color = '#ffc107'
            text = f'{obj.stock_quantity} left'
        else:
            color = '#28a745'
            text = f'{obj.stock_quantity} in stock'
        
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 8px; border-radius: 3px;">{}</span>',
            color, text
        )
    stock_badge.short_description = 'Stock'

    def approval_badge(self, obj):
        if obj.is_approved:
            return format_html(
                '<span style="background-color: #28a745; color: white; padding: 3px 8px; border-radius: 3px;">✓ Approved</span>'
            )
        else:
            return format_html(
                '<span style="background-color: #ffc107; color: black; padding: 3px 8px; border-radius: 3px;">⏳ Pending</span>'
            )
    approval_badge.short_description = 'Approval'

    def featured_badge(self, obj):
        if obj.is_featured:
            return format_html(
                '<span style="background-color: #007bff; color: white; padding: 3px 8px; border-radius: 3px;">⭐ Featured</span>'
            )
        return '-'
    featured_badge.short_description = 'Featured'

    def active_badge(self, obj):
        if obj.is_active:
            return format_html('<span style="color: #28a745;">✓</span>')
        return format_html('<span style="color: #dc3545;">✗</span>')
    active_badge.short_description = 'Active'

    def rating_display(self, obj):
        try:
            rating = obj.average_rating or 0
            reviews = obj.total_reviews or 0
            if reviews > 0:
                return format_html(
                    '<strong>⭐ {:.1f}</strong> ({} reviews)',
                    float(rating), reviews
                )
            return '-'
        except (AttributeError, TypeError, ValueError):
            return '-'
    rating_display.short_description = 'Rating'

    def rating_summary(self, obj):
        try:
            rating = obj.average_rating or 0
            reviews = obj.total_reviews or 0
            return f'Average Rating: {float(rating):.1f} / 5.0 ({reviews} reviews)'
        except (AttributeError, TypeError, ValueError):
            return 'No ratings yet'
    rating_summary.short_description = 'Rating Summary'


@admin.register(ProductImage)
class ProductImageAdmin(admin.ModelAdmin):
    list_display = ['id', 'product', 'image_preview', 'is_primary', 'order', 'created_at']
    list_filter = ['is_primary', 'created_at']
    search_fields = ['product__title', 'alt_text']
    list_editable = ['is_primary', 'order']

    def image_preview(self, obj):
        if obj.image:
            return format_html('<img src="{}" style="max-height: 50px;"/>', obj.image.url)
        return '-'
    image_preview.short_description = 'Preview'


@admin.register(Review)
class ReviewAdmin(admin.ModelAdmin):
    list_display = [
        'id', 'product', 'user', 'rating_stars', 'is_approved',
        'is_verified_purchase', 'helpful_count', 'created_at'
    ]
    list_filter = ['rating', 'is_approved', 'is_verified_purchase', 'created_at']
    search_fields = ['product__title', 'user__email', 'title', 'comment']
    list_editable = ['is_approved']
    readonly_fields = ['helpful_count', 'created_at', 'updated_at']
    actions = ['approve_reviews', 'reject_reviews']

    def rating_stars(self, obj):
        stars = '⭐' * obj.rating
        return format_html('<span style="font-size: 16px;">{}</span>', stars)
    rating_stars.short_description = 'Rating'

    @admin.action(description='Approve selected reviews')
    def approve_reviews(self, request, queryset):
        updated = queryset.update(is_approved=True)
        self.message_user(request, f'{updated} review(s) approved.')

    @admin.action(description='Reject selected reviews')
    def reject_reviews(self, request, queryset):
        updated = queryset.update(is_approved=False)
        self.message_user(request, f'{updated} review(s) rejected.')
