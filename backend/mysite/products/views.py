from rest_framework import status
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.parsers import MultiPartParser, FormParser
from django.shortcuts import get_object_or_404
from django.db.models import Q, Avg, Count
import logging

from .models import Category, Brand, Tag, Product, ProductImage, Review
from .serializers import (
    CategorySerializer, BrandSerializer, TagSerializer,
    ProductListSerializer, ProductDetailSerializer,
    ProductCreateUpdateSerializer, ProductImageSerializer,
    ReviewSerializer
)
from .permissions import IsSeller

logger = logging.getLogger(__name__)


# =============================
# Category Views
# =============================

@api_view(['GET', 'POST'])
@permission_classes([AllowAny])
def category_list_create(request):
    """
    GET: List all categories
    POST: Create new category (authenticated users only)
    """
    if request.method == 'GET':
        categories = Category.objects.filter(is_active=True, parent=None)
        serializer = CategorySerializer(categories, many=True)
        return Response({
            'success': True,
            'categories': serializer.data
        })
    
    elif request.method == 'POST':
        if not request.user.is_authenticated:
            return Response({
                'success': False,
                'message': 'Authentication required'
            }, status=status.HTTP_401_UNAUTHORIZED)
        
        serializer = CategorySerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({
                'success': True,
                'message': 'Category created successfully',
                'category': serializer.data
            }, status=status.HTTP_201_CREATED)
        return Response({
            'success': False,
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET'])
@permission_classes([AllowAny])
def category_detail(request, slug):
    """Get category details with products"""
    category = get_object_or_404(Category, slug=slug, is_active=True)
    serializer = CategorySerializer(category)
    
    # Get approved products in this category
    products = Product.objects.filter(category=category, is_active=True, is_approved=True)
    product_serializer = ProductListSerializer(products, many=True)
    
    return Response({
        'success': True,
        'category': serializer.data,
        'products': product_serializer.data
    })


# =============================
# Brand Views
# =============================

@api_view(['GET'])
@permission_classes([AllowAny])
def brand_list(request):
    """List all active brands"""
    brands = Brand.objects.filter(is_active=True)
    serializer = BrandSerializer(brands, many=True)
    return Response({
        'success': True,
        'brands': serializer.data
    })


@api_view(['GET'])
@permission_classes([AllowAny])
def brand_detail(request, slug):
    """Get brand details with products"""
    brand = get_object_or_404(Brand, slug=slug, is_active=True)
    serializer = BrandSerializer(brand)
    
    # Get approved products from this brand
    products = Product.objects.filter(brand=brand, is_active=True, is_approved=True)
    product_serializer = ProductListSerializer(products, many=True)
    
    return Response({
        'success': True,
        'brand': serializer.data,
        'products': product_serializer.data
    })


# =============================
# Tag Views
# =============================

@api_view(['GET'])
@permission_classes([AllowAny])
def tag_list(request):
    """List all tags"""
    tags = Tag.objects.all()
    serializer = TagSerializer(tags, many=True)
    return Response({
        'success': True,
        'tags': serializer.data
    })


# =============================
# Product Views - Browse & Search
# =============================

@api_view(['GET'])
@permission_classes([AllowAny])
def product_list(request):
    """
    Browse and filter products
    Query params:
    - search: Search in title and description
    - category: Filter by category slug
    - brand: Filter by brand slug
    - tag: Filter by tag slug
    - min_price: Minimum price
    - max_price: Maximum price
    - sort: Sort by (price_asc, price_desc, newest, popular, rating)
    - featured: Filter featured products (true/false)
    """
    try:
        # Only show approved products to public users
        products = Product.objects.filter(is_active=True, is_approved=True)
        
        # Search
        search = request.GET.get('search', '').strip()
        if search:
            products = products.filter(
                Q(title__icontains=search) | 
                Q(description__icontains=search) |
                Q(tags__name__icontains=search)
            ).distinct()
        
        # Filter by category
        category_slug = request.GET.get('category')
        if category_slug:
            products = products.filter(category__slug=category_slug)
        
        # Filter by brand
        brand_slug = request.GET.get('brand')
        if brand_slug:
            products = products.filter(brand__slug=brand_slug)
        
        # Filter by tag
        tag_slug = request.GET.get('tag')
        if tag_slug:
            products = products.filter(tags__slug=tag_slug)
        
        # Price range filter
        min_price = request.GET.get('min_price')
        if min_price:
            try:
                products = products.filter(price__gte=float(min_price))
            except ValueError:
                pass
        
        max_price = request.GET.get('max_price')
        if max_price:
            try:
                products = products.filter(price__lte=float(max_price))
            except ValueError:
                pass
        
        # Featured filter
        featured = request.GET.get('featured')
        if featured and featured.lower() == 'true':
            products = products.filter(is_featured=True)
        
        # In stock filter
        in_stock = request.GET.get('in_stock')
        if in_stock and in_stock.lower() == 'true':
            products = products.filter(stock_quantity__gt=0)
        
        # Sorting
        sort_by = request.GET.get('sort', 'newest')
        if sort_by == 'price_asc':
            products = products.order_by('price')
        elif sort_by == 'price_desc':
            products = products.order_by('-price')
        elif sort_by == 'newest':
            products = products.order_by('-created_at')
        elif sort_by == 'popular':
            products = products.order_by('-views_count')
        elif sort_by == 'rating':
            products = products.annotate(
                avg_rating=Avg('reviews__rating')
            ).order_by('-avg_rating')
        
        # Pagination
        page = int(request.GET.get('page', 1))
        page_size = int(request.GET.get('page_size', 12))
        start = (page - 1) * page_size
        end = start + page_size
        
        total_count = products.count()
        products_page = products[start:end]
        
        serializer = ProductListSerializer(products_page, many=True)
        
        return Response({
            'success': True,
            'products': serializer.data,
            'pagination': {
                'page': page,
                'page_size': page_size,
                'total_count': total_count,
                'total_pages': (total_count + page_size - 1) // page_size
            }
        })
        
    except Exception as e:
        logger.error(f"Product list error: {str(e)}")
        return Response({
            'success': False,
            'message': 'An error occurred',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([AllowAny])
def product_detail(request, slug):
    """Get detailed product information"""
    try:
        # Only show approved products to public users
        product = get_object_or_404(Product, slug=slug, is_active=True, is_approved=True)
        
        # Increment view count
        product.views_count += 1
        product.save(update_fields=['views_count'])
        
        serializer = ProductDetailSerializer(product)
        return Response({
            'success': True,
            'product': serializer.data
        })
        
    except Exception as e:
        logger.error(f"Product detail error: {str(e)}")
        return Response({
            'success': False,
            'message': 'Product not found',
            'error': str(e)
        }, status=status.HTTP_404_NOT_FOUND)


@api_view(['GET'])
@permission_classes([AllowAny])
def top_rated_products(request):
    """Get top-rated products"""
    try:
        # Get query parameters
        limit = int(request.GET.get('limit', 10))  # Default 10 products
        min_reviews = int(request.GET.get('min_reviews', 1))  # Minimum number of reviews
        
        # Get products with reviews, calculate average rating (only approved products)
        products = Product.objects.filter(
            is_active=True,
            is_approved=True,
            reviews__is_approved=True
        ).annotate(
            avg_rating=Avg('reviews__rating'),
            review_count=Count('reviews', distinct=True)
        ).filter(
            review_count__gte=min_reviews  # Only products with minimum reviews
        ).order_by('-avg_rating', '-review_count')[:limit]
        
        serializer = ProductListSerializer(products, many=True)
        
        return Response({
            'success': True,
            'products': serializer.data,
            'count': len(serializer.data)
        })
        
    except Exception as e:
        logger.error(f"Top rated products error: {str(e)}")
        return Response({
            'success': False,
            'message': 'Failed to fetch top rated products',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([AllowAny])
def featured_products(request):
    """Get featured products"""
    try:
        limit = int(request.GET.get('limit', 10))  # Default 10 products
        
        # Only show approved and featured products
        products = Product.objects.filter(
            is_active=True,
            is_approved=True,
            is_featured=True
        ).order_by('-created_at')[:limit]
        
        serializer = ProductListSerializer(products, many=True)
        
        return Response({
            'success': True,
            'products': serializer.data,
            'count': len(serializer.data)
        })
        
    except Exception as e:
        logger.error(f"Featured products error: {str(e)}")
        return Response({
            'success': False,
            'message': 'Failed to fetch featured products',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([AllowAny])
def popular_products(request):
    """Get most popular products (by views)"""
    try:
        limit = int(request.GET.get('limit', 10))  # Default 10 products
        
        # Only show approved products
        products = Product.objects.filter(
            is_active=True,
            is_approved=True
        ).order_by('-views_count')[:limit]
        
        serializer = ProductListSerializer(products, many=True)
        
        return Response({
            'success': True,
            'products': serializer.data,
            'count': len(serializer.data)
        })
        
    except Exception as e:
        logger.error(f"Popular products error: {str(e)}")
        return Response({
            'success': False,
            'message': 'Failed to fetch popular products',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# =============================
# Product CRUD (Seller)
# =============================

@api_view(['POST'])
@permission_classes([IsSeller])
def product_create(request):
    """Create new product (seller only)"""
    try:
        serializer = ProductCreateUpdateSerializer(data=request.data)
        if serializer.is_valid():
            product = serializer.save(seller=request.user)
            
            detail_serializer = ProductDetailSerializer(product)
            return Response({
                'success': True,
                'message': 'Product created successfully',
                'product': detail_serializer.data
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            'success': False,
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)
        
    except Exception as e:
        logger.error(f"Product creation error: {str(e)}")
        return Response({
            'success': False,
            'message': 'Failed to create product',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['PUT', 'PATCH'])
@permission_classes([IsSeller])
def product_update(request, slug):
    """Update product (only by seller who owns it)"""
    try:
        product = get_object_or_404(Product, slug=slug)
        
        # Check if user is the seller
        if product.seller != request.user:
            return Response({
                'success': False,
                'message': 'You do not have permission to edit this product'
            }, status=status.HTTP_403_FORBIDDEN)
        
        partial = request.method == 'PATCH'
        serializer = ProductCreateUpdateSerializer(
            product, 
            data=request.data, 
            partial=partial
        )
        
        if serializer.is_valid():
            serializer.save()
            detail_serializer = ProductDetailSerializer(product)
            return Response({
                'success': True,
                'message': 'Product updated successfully',
                'product': detail_serializer.data
            })
        
        return Response({
            'success': False,
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)
        
    except Exception as e:
        logger.error(f"Product update error: {str(e)}")
        return Response({
            'success': False,
            'message': 'Failed to update product',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['DELETE'])
@permission_classes([IsSeller])
def product_delete(request, slug):
    """Delete product (only by seller who owns it)"""
    try:
        product = get_object_or_404(Product, slug=slug)
        
        # Check if user is the seller
        if product.seller != request.user:
            return Response({
                'success': False,
                'message': 'You do not have permission to delete this product'
            }, status=status.HTTP_403_FORBIDDEN)
        
        product.delete()
        return Response({
            'success': True,
            'message': 'Product deleted successfully'
        })
        
    except Exception as e:
        logger.error(f"Product deletion error: {str(e)}")
        return Response({
            'success': False,
            'message': 'Failed to delete product',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsSeller])
def my_products(request):
    """Get all products for current seller"""
    products = Product.objects.filter(seller=request.user)
    serializer = ProductListSerializer(products, many=True)
    return Response({
        'success': True,
        'products': serializer.data,
        'count': products.count()
    })


# =============================
# Product Images
# =============================

@api_view(['POST'])
@permission_classes([IsSeller])
@parser_classes([MultiPartParser, FormParser])
def product_image_upload(request, slug):
    """Upload product image (seller only)"""
    try:
        product = get_object_or_404(Product, slug=slug)
        
        # Check if user is the seller
        if product.seller != request.user:
            return Response({
                'success': False,
                'message': 'Permission denied'
            }, status=status.HTTP_403_FORBIDDEN)
        
        serializer = ProductImageSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(product=product)
            return Response({
                'success': True,
                'message': 'Image uploaded successfully',
                'image': serializer.data
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            'success': False,
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)
        
    except Exception as e:
        logger.error(f"Image upload error: {str(e)}")
        return Response({
            'success': False,
            'message': 'Failed to upload image',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['DELETE'])
@permission_classes([IsSeller])
def product_image_delete(request, image_id):
    """Delete product image (seller only)"""
    try:
        image = get_object_or_404(ProductImage, id=image_id)
        
        # Check if user is the seller
        if image.product.seller != request.user:
            return Response({
                'success': False,
                'message': 'Permission denied'
            }, status=status.HTTP_403_FORBIDDEN)
        
        image.delete()
        return Response({
            'success': True,
            'message': 'Image deleted successfully'
        })
        
    except Exception as e:
        logger.error(f"Image deletion error: {str(e)}")
        return Response({
            'success': False,
            'message': 'Failed to delete image',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# =============================
# Reviews
# =============================

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def review_create(request, slug):
    """Create product review"""
    try:
        product = get_object_or_404(Product, slug=slug)
        
        # Check if user already reviewed this product
        if Review.objects.filter(product=product, user=request.user).exists():
            return Response({
                'success': False,
                'message': 'You have already reviewed this product'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        serializer = ReviewSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user, product=product)
            return Response({
                'success': True,
                'message': 'Review submitted successfully',
                'review': serializer.data
            }, status=status.HTTP_201_CREATED)
        
        return Response({
            'success': False,
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)
        
    except Exception as e:
        logger.error(f"Review creation error: {str(e)}")
        return Response({
            'success': False,
            'message': 'Failed to submit review',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([AllowAny])
def product_reviews(request, slug):
    """Get all reviews for a product"""
    try:
        product = get_object_or_404(Product, slug=slug)
        reviews = Review.objects.filter(product=product, is_approved=True)
        
        # Pagination
        page = int(request.GET.get('page', 1))
        page_size = int(request.GET.get('page_size', 10))
        start = (page - 1) * page_size
        end = start + page_size
        
        total_count = reviews.count()
        reviews_page = reviews[start:end]
        
        serializer = ReviewSerializer(reviews_page, many=True)
        
        return Response({
            'success': True,
            'reviews': serializer.data,
            'pagination': {
                'page': page,
                'page_size': page_size,
                'total_count': total_count,
                'total_pages': (total_count + page_size - 1) // page_size
            }
        })
        
    except Exception as e:
        logger.error(f"Get reviews error: {str(e)}")
        return Response({
            'success': False,
            'message': 'Failed to fetch reviews',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

