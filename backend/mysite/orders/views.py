from rest_framework import status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from django.shortcuts import get_object_or_404
from django.db import transaction
from django.db.models import Sum, Count, Q
from django.utils import timezone
from decimal import Decimal
import logging

from .models import Cart, CartItem, ShippingAddress, Order, OrderItem, OrderStatusHistory
from products.models import Product
from .serializers import (
    CartSerializer, CartItemSerializer, ShippingAddressSerializer,
    OrderSerializer, OrderListSerializer, CheckoutSerializer,
    OrderStatusUpdateSerializer
)
from products.permissions import IsSeller

logger = logging.getLogger(__name__)


# =============================
# Helper Functions
# =============================

def get_or_create_cart(request):
    """Get or create cart for authenticated user or guest"""
    if request.user.is_authenticated:
        cart, created = Cart.objects.get_or_create(user=request.user)
    else:
        # For guest users, use session
        session_key = request.session.session_key
        if not session_key:
            request.session.create()
            session_key = request.session.session_key
        cart, created = Cart.objects.get_or_create(session_key=session_key)
    return cart


def merge_guest_cart_to_user(session_key, user):
    """
    Merge guest cart items into user's cart after login/registration.
    Called when a guest user logs in or registers with items in their cart.
    """
    if not session_key:
        return
    
    try:
        # Get guest cart
        guest_cart = Cart.objects.filter(session_key=session_key).first()
        if not guest_cart or not guest_cart.items.exists():
            return
        
        # Get or create user cart
        user_cart, created = Cart.objects.get_or_create(user=user)
        
        # Transfer each item from guest cart to user cart
        for guest_item in guest_cart.items.all():
            user_cart_item, item_created = CartItem.objects.get_or_create(
                cart=user_cart,
                product=guest_item.product,
                defaults={'quantity': guest_item.quantity}
            )
            
            if not item_created:
                # If item already exists in user cart, add quantities together
                user_cart_item.quantity += guest_item.quantity
                user_cart_item.save()
        
        # Delete guest cart after merging
        guest_cart.delete()
        logger.info(f"Successfully merged guest cart (session: {session_key}) to user cart (user: {user.email})")
        
    except Exception as e:
        logger.error(f"Error merging guest cart to user cart: {str(e)}")


# =============================
# Cart Views
# =============================

@api_view(['GET'])
@permission_classes([AllowAny])
def cart_detail(request):
    """Get current user's cart"""
    try:
        cart = get_or_create_cart(request)
        serializer = CartSerializer(cart)
        return Response({
            'success': True,
            'cart': serializer.data
        })
    except Exception as e:
        logger.error(f"Cart detail error: {str(e)}")
        return Response({
            'success': False,
            'message': 'Failed to fetch cart',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST'])
@permission_classes([AllowAny])
def cart_add_item(request):
    """Add item to cart"""
    try:
        product_id = request.data.get('product_id')
        quantity = request.data.get('quantity', 1)

        if not product_id:
            return Response({
                'success': False,
                'message': 'product_id is required'
            }, status=status.HTTP_400_BAD_REQUEST)

        product = get_object_or_404(Product, id=product_id, is_active=True)

        # Check stock
        if product.stock_quantity < quantity:
            return Response({
                'success': False,
                'message': f'Only {product.stock_quantity} items available in stock'
            }, status=status.HTTP_400_BAD_REQUEST)

        cart = get_or_create_cart(request)

        # Check if item already in cart
        cart_item, created = CartItem.objects.get_or_create(
            cart=cart,
            product=product,
            defaults={'quantity': quantity}
        )

        if not created:
            # Update quantity if item already exists
            new_quantity = cart_item.quantity + quantity
            if new_quantity > product.stock_quantity:
                return Response({
                    'success': False,
                    'message': f'Cannot add more. Only {product.stock_quantity} items available'
                }, status=status.HTTP_400_BAD_REQUEST)
            cart_item.quantity = new_quantity
            cart_item.save()

        serializer = CartSerializer(cart)
        return Response({
            'success': True,
            'message': 'Product added to cart',
            'cart': serializer.data
        }, status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)

    except Exception as e:
        logger.error(f"Add to cart error: {str(e)}")
        return Response({
            'success': False,
            'message': 'Failed to add item to cart',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['PUT', 'PATCH'])
@permission_classes([AllowAny])
def cart_update_item(request, item_id):
    """Update cart item quantity"""
    try:
        cart = get_or_create_cart(request)
        cart_item = get_object_or_404(CartItem, id=item_id, cart=cart)

        quantity = request.data.get('quantity')
        if quantity is None:
            return Response({
                'success': False,
                'message': 'quantity is required'
            }, status=status.HTTP_400_BAD_REQUEST)

        quantity = int(quantity)
        if quantity < 1:
            return Response({
                'success': False,
                'message': 'Quantity must be at least 1'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Check stock
        if quantity > cart_item.product.stock_quantity:
            return Response({
                'success': False,
                'message': f'Only {cart_item.product.stock_quantity} items available'
            }, status=status.HTTP_400_BAD_REQUEST)

        cart_item.quantity = quantity
        cart_item.save()

        serializer = CartSerializer(cart)
        return Response({
            'success': True,
            'message': 'Cart updated',
            'cart': serializer.data
        })

    except Exception as e:
        logger.error(f"Update cart error: {str(e)}")
        return Response({
            'success': False,
            'message': 'Failed to update cart',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['DELETE'])
@permission_classes([AllowAny])
def cart_remove_item(request, item_id):
    """Remove item from cart"""
    try:
        cart = get_or_create_cart(request)
        cart_item = get_object_or_404(CartItem, id=item_id, cart=cart)
        cart_item.delete()

        serializer = CartSerializer(cart)
        return Response({
            'success': True,
            'message': 'Item removed from cart',
            'cart': serializer.data
        })

    except Exception as e:
        logger.error(f"Remove from cart error: {str(e)}")
        return Response({
            'success': False,
            'message': 'Failed to remove item',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['DELETE'])
@permission_classes([AllowAny])
def cart_clear(request):
    """Clear all items from cart"""
    try:
        cart = get_or_create_cart(request)
        cart.items.all().delete()

        return Response({
            'success': True,
            'message': 'Cart cleared'
        })

    except Exception as e:
        logger.error(f"Clear cart error: {str(e)}")
        return Response({
            'success': False,
            'message': 'Failed to clear cart',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# =============================
# Shipping Address Views
# =============================

@api_view(['GET', 'POST'])
@permission_classes([IsAuthenticated])
def shipping_address_list_create(request):
    """List or create shipping addresses"""
    if request.method == 'GET':
        addresses = ShippingAddress.objects.filter(user=request.user)
        serializer = ShippingAddressSerializer(addresses, many=True)
        return Response({
            'success': True,
            'addresses': serializer.data
        })

    elif request.method == 'POST':
        serializer = ShippingAddressSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save(user=request.user)
            return Response({
                'success': True,
                'message': 'Shipping address added',
                'address': serializer.data
            }, status=status.HTTP_201_CREATED)
        return Response({
            'success': False,
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)


@api_view(['GET', 'PUT', 'DELETE'])
@permission_classes([IsAuthenticated])
def shipping_address_detail(request, address_id):
    """Get, update, or delete shipping address"""
    address = get_object_or_404(ShippingAddress, id=address_id, user=request.user)

    if request.method == 'GET':
        serializer = ShippingAddressSerializer(address)
        return Response({
            'success': True,
            'address': serializer.data
        })

    elif request.method == 'PUT':
        serializer = ShippingAddressSerializer(address, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response({
                'success': True,
                'message': 'Address updated',
                'address': serializer.data
            })
        return Response({
            'success': False,
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)

    elif request.method == 'DELETE':
        address.delete()
        return Response({
            'success': True,
            'message': 'Address deleted'
        })


# =============================
# Checkout & Order Creation
# =============================

@api_view(['POST'])
@permission_classes([IsAuthenticated])
def checkout(request):
    """Process checkout and create order"""
    try:
        serializer = CheckoutSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({
                'success': False,
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)

        # Get cart
        cart = get_object_or_404(Cart, user=request.user)
        if not cart.items.exists():
            return Response({
                'success': False,
                'message': 'Cart is empty'
            }, status=status.HTTP_400_BAD_REQUEST)

        # Get shipping information
        shipping_data = serializer.validated_data
        if shipping_data.get('shipping_address_id'):
            address = get_object_or_404(
                ShippingAddress,
                id=shipping_data['shipping_address_id'],
                user=request.user
            )
            shipping_info = {
                'shipping_full_name': address.full_name,
                'shipping_phone': address.phone_number,
                'shipping_address_line1': address.address_line1,
                'shipping_address_line2': address.address_line2 or '',
                'shipping_city': address.city,
                'shipping_state': address.state,
                'shipping_postal_code': address.postal_code,
                'shipping_country': address.country,
            }
        else:
            shipping_info = {
                'shipping_full_name': shipping_data['shipping_full_name'],
                'shipping_phone': shipping_data['shipping_phone'],
                'shipping_address_line1': shipping_data['shipping_address_line1'],
                'shipping_address_line2': shipping_data.get('shipping_address_line2', ''),
                'shipping_city': shipping_data['shipping_city'],
                'shipping_state': shipping_data['shipping_state'],
                'shipping_postal_code': shipping_data['shipping_postal_code'],
                'shipping_country': shipping_data['shipping_country'],
            }

        with transaction.atomic():
            # Calculate totals
            subtotal = cart.subtotal  # Original prices
            discount_amount = cart.total_discount
            shipping_cost = Decimal('10.00')  # Fixed shipping for now
            # Tax calculated on price after discount
            price_after_discount = subtotal - discount_amount
            tax_amount = price_after_discount * Decimal('0.1')  # 10% tax on discounted price
            total_amount = price_after_discount + shipping_cost + tax_amount

            # Create order
            order = Order.objects.create(
                user=request.user,
                subtotal=subtotal,
                discount_amount=discount_amount,
                shipping_cost=shipping_cost,
                tax_amount=tax_amount,
                total_amount=total_amount,
                payment_method=shipping_data['payment_method'],
                notes=shipping_data.get('notes', ''),
                **shipping_info
            )

            # Create order items
            for cart_item in cart.items.all():
                # Check stock again
                if cart_item.product.stock_quantity < cart_item.quantity:
                    raise Exception(f"Insufficient stock for {cart_item.product.title}")

                OrderItem.objects.create(
                    order=order,
                    product=cart_item.product,
                    seller=cart_item.product.seller,
                    product_name=cart_item.product.title,
                    product_sku=cart_item.product.sku or '',
                    unit_price=cart_item.product.price,
                    discount_percentage=cart_item.product.discount_percentage,
                    quantity=cart_item.quantity,
                    subtotal=cart_item.product.price * cart_item.quantity  # Store original price
                )

                # Reduce stock
                cart_item.product.stock_quantity -= cart_item.quantity
                cart_item.product.save()

            # Create status history
            OrderStatusHistory.objects.create(
                order=order,
                status='pending',
                notes='Order placed',
                changed_by=request.user
            )

            # Clear cart
            cart.items.all().delete()

            serializer = OrderSerializer(order)
            return Response({
                'success': True,
                'message': 'Order placed successfully',
                'order': serializer.data
            }, status=status.HTTP_201_CREATED)

    except Exception as e:
        logger.error(f"Checkout error: {str(e)}")
        return Response({
            'success': False,
            'message': 'Failed to process checkout',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# =============================
# Order Views (Customer)
# =============================

@api_view(['GET'])
@permission_classes([IsAuthenticated])
def order_list(request):
    """Get user's orders"""
    try:
        orders = Order.objects.filter(user=request.user)
        serializer = OrderListSerializer(orders, many=True)
        return Response({
            'success': True,
            'orders': serializer.data,
            'count': orders.count()
        })
    except Exception as e:
        logger.error(f"Order list error: {str(e)}")
        return Response({
            'success': False,
            'message': 'Failed to fetch orders',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsAuthenticated])
def order_detail(request, order_number):
    """Get order details"""
    try:
        order = get_object_or_404(Order, order_number=order_number, user=request.user)
        serializer = OrderSerializer(order)
        return Response({
            'success': True,
            'order': serializer.data
        })
    except Exception as e:
        logger.error(f"Order detail error: {str(e)}")
        return Response({
            'success': False,
            'message': 'Order not found',
            'error': str(e)
        }, status=status.HTTP_404_NOT_FOUND)


# =============================
# Seller Dashboard Views
# =============================

@api_view(['GET'])
@permission_classes([IsSeller])
def seller_dashboard(request):
    """Get seller dashboard statistics"""
    try:
        seller = request.user

        # Get orders containing seller's products
        seller_order_ids = OrderItem.objects.filter(seller=seller).values_list('order_id', flat=True).distinct()
        seller_orders = Order.objects.filter(id__in=seller_order_ids)

        # Calculate statistics
        # Total sales from seller's order items (only from PAID orders)
        # FIXED: Calculate using discounted prices, not original subtotal
        paid_order_ids = seller_orders.filter(payment_status='paid').values_list('id', flat=True)
        seller_items = OrderItem.objects.filter(
            seller=seller,
            order_id__in=paid_order_ids
        )
        
        # Calculate total with discounts applied
        total_sales = 0
        for item in seller_items:
            total_sales += item.total_price  # This property calculates the discounted price

        # Count orders by their status (not OrderItem status)
        total_orders = seller_orders.count()
        pending_orders = seller_orders.filter(status='pending').count()
        processing_orders = seller_orders.filter(status='processing').count()
        shipped_orders = seller_orders.filter(status='shipped').count()
        delivered_orders = seller_orders.filter(status='delivered').count()
        
        # Count paid orders
        paid_orders = seller_orders.filter(payment_status='paid').count()

        return Response({
            'success': True,
            'dashboard': {
                'total_sales': float(total_sales),
                'total_orders': total_orders,
                'pending_orders': pending_orders,
                'processing_orders': processing_orders,
                'shipped_orders': shipped_orders,
                'delivered_orders': delivered_orders,
                'paid_orders': paid_orders,
            }
        })

    except Exception as e:
        logger.error(f"Seller dashboard error: {str(e)}")
        return Response({
            'success': False,
            'message': 'Failed to fetch dashboard data',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsSeller])
def seller_orders(request):
    """Get orders containing seller's products"""
    try:
        seller = request.user

        # Get distinct orders containing seller's products
        order_items = OrderItem.objects.filter(seller=seller).select_related('order')
        order_ids = order_items.values_list('order_id', flat=True).distinct()
        orders = Order.objects.filter(id__in=order_ids).order_by('-created_at')

        serializer = OrderListSerializer(orders, many=True)
        return Response({
            'success': True,
            'orders': serializer.data,
            'count': orders.count()
        })

    except Exception as e:
        logger.error(f"Seller orders error: {str(e)}")
        return Response({
            'success': False,
            'message': 'Failed to fetch orders',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['GET'])
@permission_classes([IsSeller])
def seller_order_detail(request, order_number):
    """Get order details for seller (only their items)"""
    try:
        seller = request.user
        order = get_object_or_404(Order, order_number=order_number)

        # Check if seller has items in this order
        seller_items = OrderItem.objects.filter(order=order, seller=seller)
        if not seller_items.exists():
            return Response({
                'success': False,
                'message': 'You do not have items in this order'
            }, status=status.HTTP_403_FORBIDDEN)

        serializer = OrderSerializer(order)
        return Response({
            'success': True,
            'order': serializer.data
        })

    except Exception as e:
        logger.error(f"Seller order detail error: {str(e)}")
        return Response({
            'success': False,
            'message': 'Failed to fetch order',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST', 'PUT', 'PATCH'])
@permission_classes([IsSeller])
def seller_update_order_status(request, order_number):
    """Update order status by seller"""
    try:
        seller = request.user
        order = get_object_or_404(Order, order_number=order_number)

        # Check if seller has items in this order
        seller_items = OrderItem.objects.filter(order=order, seller=seller)
        if not seller_items.exists():
            return Response({
                'success': False,
                'message': 'You do not have items in this order'
            }, status=status.HTTP_403_FORBIDDEN)

        serializer = OrderStatusUpdateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({
                'success': False,
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)

        new_status = serializer.validated_data['status']
        notes = serializer.validated_data.get('notes', '')
        tracking_number = serializer.validated_data.get('tracking_number', '')

        with transaction.atomic():
            # Update order status
            order.status = new_status
            if tracking_number:
                order.tracking_number = tracking_number
            if new_status == 'shipped':
                order.shipped_at = timezone.now()
            elif new_status == 'delivered':
                order.delivered_at = timezone.now()
            order.save()

            # Update seller's items status
            seller_items.update(status=new_status)

            # Create status history
            OrderStatusHistory.objects.create(
                order=order,
                status=new_status,
                notes=notes,
                changed_by=seller
            )

        serializer = OrderSerializer(order)
        return Response({
            'success': True,
            'message': 'Order status updated',
            'order': serializer.data
        })

    except Exception as e:
        logger.error(f"Update order status error: {str(e)}")
        return Response({
            'success': False,
            'message': 'Failed to update order status',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(['POST', 'PUT', 'PATCH'])
@permission_classes([IsSeller])
def seller_update_payment_status(request, order_number):
    """Update payment status by seller"""
    try:
        seller = request.user
        order = get_object_or_404(Order, order_number=order_number)

        # Check if seller has items in this order
        seller_items = OrderItem.objects.filter(order=order, seller=seller)
        if not seller_items.exists():
            return Response({
                'success': False,
                'message': 'You do not have items in this order'
            }, status=status.HTTP_403_FORBIDDEN)

        from .serializers import PaymentStatusUpdateSerializer
        serializer = PaymentStatusUpdateSerializer(data=request.data)
        if not serializer.is_valid():
            return Response({
                'success': False,
                'errors': serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)

        new_payment_status = serializer.validated_data['payment_status']
        notes = serializer.validated_data.get('notes', '')

        # Update payment status
        old_payment_status = order.payment_status
        order.payment_status = new_payment_status
        order.save()

        # Create status history entry
        OrderStatusHistory.objects.create(
            order=order,
            status=order.status,  # Keep current order status
            notes=f"Payment status changed from {old_payment_status} to {new_payment_status}. {notes}",
            changed_by=seller
        )

        serializer = OrderSerializer(order)
        return Response({
            'success': True,
            'message': 'Payment status updated',
            'order': serializer.data
        })

    except Exception as e:
        logger.error(f"Update payment status error: {str(e)}")
        return Response({
            'success': False,
            'message': 'Failed to update payment status',
            'error': str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)

