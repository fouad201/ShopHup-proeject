from rest_framework import serializers
from .models import Category, Brand, Tag, Product, ProductImage, Review


class CategorySerializer(serializers.ModelSerializer):
    subcategories = serializers.SerializerMethodField()
    product_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Category
        fields = [
            'id', 'name', 'slug', 'description', 'parent', 
            'image', 'is_active', 'subcategories', 'product_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['slug', 'created_at', 'updated_at']

    def get_subcategories(self, obj):
        if obj.subcategories.exists():
            return CategorySerializer(obj.subcategories.all(), many=True).data
        return []

    def get_product_count(self, obj):
        return obj.products.filter(is_active=True).count()


class BrandSerializer(serializers.ModelSerializer):
    product_count = serializers.SerializerMethodField()
    
    class Meta:
        model = Brand
        fields = [
            'id', 'name', 'slug', 'description', 'logo', 
            'website', 'is_active', 'product_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['slug', 'created_at', 'updated_at']

    def get_product_count(self, obj):
        return obj.products.filter(is_active=True).count()


class TagSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tag
        fields = ['id', 'name', 'slug', 'created_at']
        read_only_fields = ['slug', 'created_at']


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ['id', 'image', 'alt_text', 'is_primary', 'order', 'created_at']
        read_only_fields = ['created_at']


class ReviewSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source='user.first_name', read_only=True)
    user_email = serializers.EmailField(source='user.email', read_only=True)
    
    class Meta:
        model = Review
        fields = [
            'id', 'product', 'user', 'user_name', 'user_email',
            'rating', 'title', 'comment', 'is_approved', 
            'is_verified_purchase', 'helpful_count',
            'created_at', 'updated_at'
        ]
        read_only_fields = ['user', 'is_approved', 'helpful_count', 'created_at', 'updated_at']


class ProductListSerializer(serializers.ModelSerializer):
    """Lightweight serializer for product listings"""
    category_name = serializers.CharField(source='category.name', read_only=True)
    brand_name = serializers.CharField(source='brand.name', read_only=True)
    primary_image = serializers.SerializerMethodField()
    final_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    average_rating = serializers.FloatField(read_only=True)
    total_reviews = serializers.IntegerField(read_only=True)
    in_stock = serializers.BooleanField(read_only=True)
    
    class Meta:
        model = Product
        fields = [
            'id', 'title', 'slug', 'price', 'discount_percentage', 
            'final_price', 'stock_quantity', 'in_stock',
            'category_name', 'brand_name', 'primary_image',
            'average_rating', 'total_reviews', 'is_featured',
            'is_approved', 'is_active',
            'created_at'
        ]

    def get_primary_image(self, obj):
        primary_image = obj.images.filter(is_primary=True).first()
        if primary_image:
            return primary_image.image.url if primary_image.image else None
        # Fallback to first image
        first_image = obj.images.first()
        return first_image.image.url if first_image and first_image.image else None


class ProductDetailSerializer(serializers.ModelSerializer):
    """Detailed serializer for single product view"""
    category = CategorySerializer(read_only=True)
    brand = BrandSerializer(read_only=True)
    tags = TagSerializer(many=True, read_only=True)
    images = ProductImageSerializer(many=True, read_only=True)
    reviews = serializers.SerializerMethodField()
    seller_name = serializers.CharField(source='seller.first_name', read_only=True)
    seller_email = serializers.EmailField(source='seller.email', read_only=True)
    final_price = serializers.DecimalField(max_digits=10, decimal_places=2, read_only=True)
    average_rating = serializers.FloatField(read_only=True)
    total_reviews = serializers.IntegerField(read_only=True)
    in_stock = serializers.BooleanField(read_only=True)
    related_products = serializers.SerializerMethodField()
    
    class Meta:
        model = Product
        fields = [
            'id', 'seller', 'seller_name', 'seller_email',
            'title', 'slug', 'description', 'price', 
            'discount_percentage', 'final_price', 'stock_quantity', 
            'in_stock', 'sku', 'category', 'brand', 'tags', 
            'images', 'is_active', 'is_featured', 'views_count',
            'average_rating', 'total_reviews', 'reviews',
            'related_products', 'created_at', 'updated_at'
        ]
        read_only_fields = ['seller', 'views_count', 'created_at', 'updated_at']

    def get_reviews(self, obj):
        """Get approved reviews"""
        reviews = obj.reviews.filter(is_approved=True)[:10]  # Limit to 10 reviews
        return ReviewSerializer(reviews, many=True).data

    def get_related_products(self, obj):
        """Get related products from same category (only approved)"""
        related = Product.objects.filter(
            category=obj.category,
            is_active=True,
            is_approved=True
        ).exclude(id=obj.id).order_by('-created_at')[:6]  # Limit to 6 products
        return ProductListSerializer(related, many=True).data


class ProductCreateUpdateSerializer(serializers.ModelSerializer):
    """Serializer for creating and updating products"""
    tags = serializers.PrimaryKeyRelatedField(
        many=True, 
        queryset=Tag.objects.all(), 
        required=False
    )
    
    class Meta:
        model = Product
        fields = [
            'title', 'description', 'price', 'discount_percentage',
            'stock_quantity', 'sku', 'category', 'brand', 'tags',
            'is_active', 'is_featured'
        ]

    def validate_price(self, value):
        if value < 0:
            raise serializers.ValidationError("Price cannot be negative.")
        return value

    def validate_stock_quantity(self, value):
        if value < 0:
            raise serializers.ValidationError("Stock quantity cannot be negative.")
        return value

    def validate_discount_percentage(self, value):
        if value < 0 or value > 100:
            raise serializers.ValidationError("Discount must be between 0 and 100.")
        return value

