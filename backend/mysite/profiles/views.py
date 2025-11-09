from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import IsAuthenticated
from django.shortcuts import get_object_or_404
import logging

from .models import UserProfile, Wishlist, WishlistItem
from .serializers import (
    UserProfileSerializer, UserProfileUpdateSerializer,
    WishlistSerializer, WishlistItemSerializer
)

logger = logging.getLogger(__name__)

# =============================
# User Profile Management
# =============================

@api_view(['GET', 'PUT', 'PATCH'])
@permission_classes([IsAuthenticated])
def user_profile_detail(request):
    """
    Get or update user profile
    """
    try:
        # Get or create user profile
        profile, created = UserProfile.objects.get_or_create(user=request.user)
        
        if request.method == 'GET':
            serializer = UserProfileSerializer(profile)
            return Response({
                'success': True,
                'profile': serializer.data
            })
        
        elif request.method in ['PUT', 'PATCH']:
            partial = request.method == 'PATCH'
            serializer = UserProfileUpdateSerializer(
                profile, 
                data=request.data, 
                partial=partial
            )
            
            if serializer.is_valid():
                serializer.save()
                # Return full profile data
                full_serializer = UserProfileSerializer(profile)
                return Response({
                    'success': True,
                    'message': 'Profile updated successfully',
                    'profile': full_serializer.data
                })
            return Response({
                'success': False,
                'message': 'Profile update failed',
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
            
    except Exception as e:
        logger.error(f"Profile error: {str(e)}")
        return Response({
            'success': False,
            'message': 'An error occurred',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

# =============================
# Wishlist Management
# =============================

@api_view(['GET', 'POST', 'DELETE'])
@permission_classes([IsAuthenticated])
def wishlist_management(request):
    """
    Manage user wishlist - GET all items, POST add item, DELETE clear all
    """
    try:
        # Get or create wishlist
        wishlist, created = Wishlist.objects.get_or_create(user=request.user)
        
        if request.method == 'GET':
            serializer = WishlistSerializer(wishlist)
            return Response({
                'success': True,
                'wishlist': serializer.data
            })
        
        elif request.method == 'POST':
            # Add item to wishlist
            product_id = request.data.get('product_id')
            product_name = request.data.get('product_name')
            product_price = request.data.get('product_price')
            product_image = request.data.get('product_image')
            
            if not all([product_id, product_name, product_price]):
                return Response({
                    'success': False,
                    'message': 'product_id, product_name, and product_price are required'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            # Check if item already exists
            existing_item = wishlist.items.filter(product_id=product_id).first()
            if existing_item:
                return Response({
                    'success': False,
                    'message': 'Item already in wishlist'
                }, status=status.HTTP_400_BAD_REQUEST)
            
            # Create new wishlist item
            wishlist_item = WishlistItem.objects.create(
                wishlist=wishlist,
                product_id=product_id,
                product_name=product_name,
                product_price=product_price,
                product_image=product_image
            )
            
            serializer = WishlistItemSerializer(wishlist_item)
            return Response({
                'success': True,
                'message': 'Item added to wishlist',
                'item': serializer.data
            }, status=status.HTTP_201_CREATED)
        
        elif request.method == 'DELETE':
            # Clear all items from wishlist
            items_count = wishlist.items.count()
            wishlist.items.all().delete()
            
            return Response({
                'success': True,
                'message': f'Cleared {items_count} items from wishlist'
            })
            
    except Exception as e:
        logger.error(f"Wishlist error: {str(e)}")
        return Response({
            'success': False,
            'message': 'An error occurred',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

@api_view(['DELETE'])
@permission_classes([IsAuthenticated])
def remove_wishlist_item(request, item_id):
    """
    Remove specific item from wishlist
    """
    try:
        wishlist = get_object_or_404(Wishlist, user=request.user)
        item = get_object_or_404(WishlistItem, id=item_id, wishlist=wishlist)
        
        item.delete()
        
        return Response({
            'success': True,
            'message': 'Item removed from wishlist'
        })
        
    except Exception as e:
        logger.error(f"Remove wishlist item error: {str(e)}")
        return Response({
            'success': False,
            'message': 'Failed to remove item',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)