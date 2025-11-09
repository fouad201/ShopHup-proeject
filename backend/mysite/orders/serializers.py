from rest_framework import serializers
from .models import Cart, CartItem, ShippingAddress, Order, OrderItem, OrderStatusHistory
from products.serializers import ProductListSerializer


class CartItemSerializer(serializers.ModelSerializer):
    product = ProductListSerializer(read_only=True)
    product_id = serializers.IntegerField(write_only=True)
    unit_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    total_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    discount_amount = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    
    class Meta:
        model = CartItem
        fields = [
            'id', 'product', 'product_id', 'quantity',
            'unit_price', 'discount_amount', 'total_price',
            'added_at', 'updated_at'
        ]
        read_only_fields = ['id', 'added_at', 'updated_at']

    def validate_quantity(self, value):
        if value < 1:
            raise serializers.ValidationError("Quantity must be at least 1.")
        return value


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    total_items = serializers.IntegerField(read_only=True)
    subtotal = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    total_discount = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    total_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    
    class Meta:
        model = Cart
        fields = [
            'id', 'items', 'total_items', 'subtotal',
            'total_discount', 'total_price',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class ShippingAddressSerializer(serializers.ModelSerializer):
    class Meta:
        model = ShippingAddress
        fields = [
            'id', 'full_name', 'phone_number',
            'address_line1', 'address_line2',
            'city', 'state', 'postal_code', 'country',
            'is_default', 'created_at', 'updated_at'
        ]
        read_only_fields = ['id', 'created_at', 'updated_at']


class OrderItemSerializer(serializers.ModelSerializer):
    total_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    product_image = serializers.SerializerMethodField()
    product_slug = serializers.CharField(source='product.slug', read_only=True)
    
    class Meta:
        model = OrderItem
        fields = [
            'id', 'product', 'seller', 'product_name', 'product_sku',
            'unit_price', 'discount_percentage', 'quantity',
            'subtotal', 'total_price', 'status', 'created_at',
            'product_image', 'product_slug'
        ]
        read_only_fields = ['id', 'created_at']
    
    def get_product_image(self, obj):
        """Get product primary image URL"""
        if obj.product and obj.product.images.exists():
            primary_image = obj.product.images.filter(is_primary=True).first()
            if primary_image:
                return primary_image.image.url if primary_image.image else None
            # Fallback to first image
            first_image = obj.product.images.first()
            if first_image:
                return first_image.image.url if first_image.image else None
        return None


class OrderStatusHistorySerializer(serializers.ModelSerializer):
    changed_by_email = serializers.EmailField(source='changed_by.email', read_only=True)
    
    class Meta:
        model = OrderStatusHistory
        fields = ['id', 'status', 'notes', 'changed_by', 'changed_by_email', 'created_at']
        read_only_fields = ['id', 'created_at']


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    status_history = OrderStatusHistorySerializer(many=True, read_only=True)
    total_items = serializers.IntegerField(read_only=True)
    user_email = serializers.EmailField(source='user.email', read_only=True)
    
    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'user', 'user_email',
            'subtotal', 'discount_amount', 'shipping_cost',
            'tax_amount', 'total_amount', 'status',
            'payment_method', 'payment_status',
            'shipping_full_name', 'shipping_phone',
            'shipping_address_line1', 'shipping_address_line2',
            'shipping_city', 'shipping_state',
            'shipping_postal_code', 'shipping_country',
            'notes', 'tracking_number', 'total_items',
            'items', 'status_history',
            'created_at', 'updated_at', 'shipped_at', 'delivered_at'
        ]
        read_only_fields = [
            'id', 'order_number', 'user', 'created_at',
            'updated_at', 'shipped_at', 'delivered_at'
        ]


class OrderListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for order listings"""
    total_items = serializers.IntegerField(read_only=True)
    user_email = serializers.EmailField(source='user.email', read_only=True)
    
    class Meta:
        model = Order
        fields = [
            'id', 'order_number', 'user_email', 'total_amount',
            'status', 'payment_status', 'total_items',
            'created_at'
        ]


class CheckoutSerializer(serializers.Serializer):
    """Serializer for checkout process"""
    shipping_address_id = serializers.IntegerField(required=False)
    
    # Or provide shipping details directly
    shipping_full_name = serializers.CharField(max_length=200, required=False)
    shipping_phone = serializers.CharField(max_length=20, required=False)
    shipping_address_line1 = serializers.CharField(max_length=255, required=False)
    shipping_address_line2 = serializers.CharField(max_length=255, required=False, allow_blank=True)
    shipping_city = serializers.CharField(max_length=100, required=False)
    shipping_state = serializers.CharField(max_length=100, required=False)
    shipping_postal_code = serializers.CharField(max_length=20, required=False)
    shipping_country = serializers.CharField(max_length=100, required=False)
    
    payment_method = serializers.ChoiceField(
        choices=Order.PAYMENT_METHOD_CHOICES,
        default='cash_on_delivery'
    )
    notes = serializers.CharField(required=False, allow_blank=True)

    def validate(self, data):
        # Either shipping_address_id or all shipping fields must be provided
        if not data.get('shipping_address_id'):
            required_fields = [
                'shipping_full_name', 'shipping_phone', 'shipping_address_line1',
                'shipping_city', 'shipping_state', 'shipping_postal_code', 'shipping_country'
            ]
            for field in required_fields:
                if not data.get(field):
                    raise serializers.ValidationError(
                        f"Either provide shipping_address_id or all shipping details. Missing: {field}"
                    )
        return data


class OrderStatusUpdateSerializer(serializers.Serializer):
    """Serializer for updating order status"""
    status = serializers.ChoiceField(choices=Order.ORDER_STATUS_CHOICES)
    notes = serializers.CharField(required=False, allow_blank=True)
    tracking_number = serializers.CharField(max_length=100, required=False, allow_blank=True)


class PaymentStatusUpdateSerializer(serializers.Serializer):
    """Serializer for updating payment status"""
    PAYMENT_STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('paid', 'Paid'),
        ('failed', 'Failed'),
    ]
    payment_status = serializers.ChoiceField(choices=PAYMENT_STATUS_CHOICES)
    notes = serializers.CharField(required=False, allow_blank=True)


