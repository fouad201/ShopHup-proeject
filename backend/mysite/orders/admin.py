from django.contrib import admin
from django.utils.html import format_html
from django.urls import path
from django.shortcuts import render
from django.db.models import Sum, Count, Avg
from django.utils import timezone
from datetime import timedelta
from .models import Cart, CartItem, ShippingAddress, Order, OrderItem, OrderStatusHistory


class CartItemInline(admin.TabularInline):
    model = CartItem
    extra = 0
    fields = ['product', 'quantity', 'added_at']
    readonly_fields = ['added_at']


@admin.register(Cart)
class CartAdmin(admin.ModelAdmin):
    list_display = ['id', 'user', 'session_key', 'total_items', 'subtotal', 'created_at']
    list_filter = ['created_at']
    search_fields = ['user__email', 'session_key']
    inlines = [CartItemInline]
    readonly_fields = ['created_at', 'updated_at']


@admin.register(CartItem)
class CartItemAdmin(admin.ModelAdmin):
    list_display = ['id', 'cart', 'product', 'quantity', 'unit_price', 'total_price', 'added_at']
    list_filter = ['added_at']
    search_fields = ['product__title', 'cart__user__email']
    readonly_fields = ['added_at', 'updated_at']


@admin.register(ShippingAddress)
class ShippingAddressAdmin(admin.ModelAdmin):
    list_display = [
        'id', 'user', 'full_name', 'city', 'country',
        'is_default', 'created_at'
    ]
    list_filter = ['is_default', 'country', 'created_at']
    search_fields = ['user__email', 'full_name', 'phone_number', 'city']
    list_editable = ['is_default']


class OrderItemInline(admin.TabularInline):
    model = OrderItem
    extra = 0
    fields = ['product', 'seller', 'product_name', 'quantity', 'unit_price', 'subtotal', 'status']
    readonly_fields = ['seller', 'created_at']


class OrderStatusHistoryInline(admin.TabularInline):
    model = OrderStatusHistory
    extra = 0
    fields = ['status', 'notes', 'changed_by', 'created_at']
    readonly_fields = ['created_at']


@admin.register(Order)
class OrderAdmin(admin.ModelAdmin):
    list_display = [
        'order_number', 'user_link', 'total_amount_display', 'status_badge',
        'payment_badge', 'payment_method', 'items_count', 'created_at'
    ]
    list_filter = ['status', 'payment_status', 'payment_method', 'created_at']
    search_fields = [
        'order_number', 'user__email', 'shipping_full_name',
        'tracking_number'
    ]
    inlines = [OrderItemInline, OrderStatusHistoryInline]
    readonly_fields = [
        'order_number', 'created_at', 'updated_at',
        'shipped_at', 'delivered_at'
    ]
    actions = ['mark_as_processing', 'mark_as_shipped', 'mark_as_delivered', 'mark_as_cancelled', 'mark_as_paid']
    
    fieldsets = (
        ('Order Information', {
            'fields': ('order_number', 'user', 'status', 'payment_status', 'payment_method')
        }),
        ('Pricing', {
            'fields': ('subtotal', 'discount_amount', 'shipping_cost', 'tax_amount', 'total_amount')
        }),
        ('Shipping Information', {
            'fields': (
                'shipping_full_name', 'shipping_phone',
                'shipping_address_line1', 'shipping_address_line2',
                'shipping_city', 'shipping_state',
                'shipping_postal_code', 'shipping_country'
            )
        }),
        ('Additional Information', {
            'fields': ('notes', 'tracking_number')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at', 'shipped_at', 'delivered_at'),
            'classes': ('collapse',)
        }),
    )

    def get_urls(self):
        urls = super().get_urls()
        custom_urls = [
            path('sales-analytics/', self.admin_site.admin_view(self.sales_analytics_view), name='orders_sales_analytics'),
        ]
        return custom_urls + urls

    def sales_analytics_view(self, request):
        """Sales analytics dashboard"""
        # Overall statistics
        total_orders = Order.objects.count()
        total_revenue = Order.objects.filter(payment_status='paid').aggregate(total=Sum('total_amount'))['total'] or 0
        pending_orders = Order.objects.filter(status='pending').count()
        
        # Recent orders
        recent_orders = Order.objects.order_by('-created_at')[:10]
        
        # Orders by status
        status_stats = {}
        for status_code, status_name in Order.ORDER_STATUS_CHOICES:
            count = Order.objects.filter(status=status_code).count()
            status_stats[status_name] = count
        
        # Top customers
        top_customers = Order.objects.values('user__email', 'user__first_name').annotate(
            total_spent=Sum('total_amount'),
            order_count=Count('id')
        ).order_by('-total_spent')[:10]
        
        # Revenue by day (last 7 days)
        daily_revenue = []
        for i in range(7):
            date = timezone.now().date() - timedelta(days=i)
            revenue = Order.objects.filter(
                created_at__date=date,
                payment_status='paid'
            ).aggregate(total=Sum('total_amount'))['total'] or 0
            daily_revenue.append({'date': date, 'revenue': revenue})
        daily_revenue.reverse()

        context = {
            'title': 'Sales Analytics Dashboard',
            'total_orders': total_orders,
            'total_revenue': total_revenue,
            'pending_orders': pending_orders,
            'recent_orders': recent_orders,
            'status_stats': status_stats,
            'top_customers': top_customers,
            'daily_revenue': daily_revenue,
        }
        return render(request, 'admin/orders/sales_analytics.html', context)

    def user_link(self, obj):
        return format_html('<a href="mailto:{}">{}</a>', obj.user.email, obj.user.email)
    user_link.short_description = 'Customer'

    def total_amount_display(self, obj):
        try:
            from decimal import Decimal
            amount = float(obj.total_amount) if obj.total_amount else 0
            return format_html('<strong>${:.2f}</strong>', amount)
        except (ValueError, TypeError, AttributeError):
            return format_html('<strong>$0.00</strong>')
    total_amount_display.short_description = 'Total'

    def status_badge(self, obj):
        colors = {
            'pending': '#ffc107',
            'processing': '#007bff',
            'shipped': '#17a2b8',
            'delivered': '#28a745',
            'cancelled': '#dc3545',
            'refunded': '#6c757d',
        }
        color = colors.get(obj.status, '#6c757d')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 8px; border-radius: 3px;">{}</span>',
            color, obj.get_status_display()
        )
    status_badge.short_description = 'Status'

    def payment_badge(self, obj):
        colors = {
            'pending': '#ffc107',
            'paid': '#28a745',
            'failed': '#dc3545',
        }
        color = colors.get(obj.payment_status, '#6c757d')
        return format_html(
            '<span style="background-color: {}; color: white; padding: 3px 8px; border-radius: 3px;">{}</span>',
            color, obj.get_payment_status_display()
        )
    payment_badge.short_description = 'Payment'

    def items_count(self, obj):
        return obj.items.count()
    items_count.short_description = 'Items'

    @admin.action(description='Mark as Processing')
    def mark_as_processing(self, request, queryset):
        count = 0
        for order in queryset:
            order.status = 'processing'
            order.save()
            # Sync OrderItem statuses
            order.items.all().update(status='processing')
            OrderStatusHistory.objects.create(
                order=order,
                status='processing',
                notes='Status updated by admin',
                changed_by=request.user
            )
            count += 1
        self.message_user(request, f'{count} order(s) marked as processing.')

    @admin.action(description='Mark as Shipped')
    def mark_as_shipped(self, request, queryset):
        count = 0
        for order in queryset:
            order.status = 'shipped'
            order.shipped_at = timezone.now()
            order.save()
            # Sync OrderItem statuses
            order.items.all().update(status='shipped')
            OrderStatusHistory.objects.create(
                order=order,
                status='shipped',
                notes='Order shipped by admin',
                changed_by=request.user
            )
            count += 1
        self.message_user(request, f'{count} order(s) marked as shipped.')

    @admin.action(description='Mark as Delivered')
    def mark_as_delivered(self, request, queryset):
        count = 0
        for order in queryset:
            order.status = 'delivered'
            order.delivered_at = timezone.now()
            order.save()
            # Sync OrderItem statuses
            order.items.all().update(status='delivered')
            OrderStatusHistory.objects.create(
                order=order,
                status='delivered',
                notes='Order delivered',
                changed_by=request.user
            )
            count += 1
        self.message_user(request, f'{count} order(s) marked as delivered.')

    @admin.action(description='Mark as Paid')
    def mark_as_paid(self, request, queryset):
        count = 0
        for order in queryset:
            order.payment_status = 'paid'
            order.save()
            count += 1
        self.message_user(request, f'{count} order(s) marked as paid.')
    
    @admin.action(description='Mark as Cancelled')
    def mark_as_cancelled(self, request, queryset):
        count = 0
        for order in queryset:
            order.status = 'cancelled'
            order.save()
            # Sync OrderItem statuses
            order.items.all().update(status='cancelled')
            OrderStatusHistory.objects.create(
                order=order,
                status='cancelled',
                notes='Order cancelled by admin',
                changed_by=request.user
            )
            count += 1
        self.message_user(request, f'{count} order(s) marked as cancelled.')
    
    def save_model(self, request, obj, form, change):
        """Override save_model to create status history when status changes"""
        if change:  # Editing existing order
            old_obj = Order.objects.get(pk=obj.pk)
            if old_obj.status != obj.status:
                # Status changed, create history
                super().save_model(request, obj, form, change)
                # Sync OrderItem statuses
                obj.items.all().update(status=obj.status)
                OrderStatusHistory.objects.create(
                    order=obj,
                    status=obj.status,
                    notes=f'Status changed from {old_obj.get_status_display()} to {obj.get_status_display()}',
                    changed_by=request.user
                )
                return
        super().save_model(request, obj, form, change)


@admin.register(OrderItem)
class OrderItemAdmin(admin.ModelAdmin):
    list_display = [
        'id', 'order', 'product_name', 'seller', 'quantity',
        'unit_price', 'subtotal', 'status', 'created_at'
    ]
    list_filter = ['status', 'created_at']
    search_fields = ['order__order_number', 'product_name', 'seller__email']
    readonly_fields = ['created_at']


@admin.register(OrderStatusHistory)
class OrderStatusHistoryAdmin(admin.ModelAdmin):
    list_display = ['id', 'order', 'status', 'changed_by', 'created_at']
    list_filter = ['status', 'created_at']
    search_fields = ['order__order_number', 'changed_by__email']
    readonly_fields = ['created_at']

