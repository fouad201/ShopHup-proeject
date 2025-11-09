from rest_framework import status
from rest_framework.decorators import api_view, permission_classes, parser_classes
from rest_framework.parsers import MultiPartParser, FormParser, JSONParser
from rest_framework.response import Response
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework_simplejwt.tokens import RefreshToken
from django.contrib.auth import authenticate, get_user_model
from django.shortcuts import get_object_or_404
import logging

from .models import CustomUser
from .serializers import UserRegistrationSerializer, UserProfileSerializer, UserLoginSerializer
from .email_service import (
    send_activation_email,
    send_welcome_email,
    send_password_reset_email,
)
from orders.views import merge_guest_cart_to_user

logger = logging.getLogger(__name__)
User = get_user_model()

# =============================
# User Registration
# =============================
@api_view(["POST"])
@permission_classes([AllowAny])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def register_user(request):
    """
    Register a new user and send activation email
    """
    try:
        logger.info(f"Registration attempt with data: {request.data.keys()}")
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            
            # Merge guest cart to user cart if exists
            session_key = request.session.session_key
            if session_key:
                merge_guest_cart_to_user(session_key, user)
            
            # Send activation email
            email_sent = send_activation_email(user, request)
            
            if email_sent:
                logger.info(f"User account created: {user.email}. Activation email sent.")
                return Response({
                    "success": True,
                    "message": "Registration successful! Please check your email to activate your account.",
                    "user": {
                        "email": user.email,
                        "first_name": user.first_name,
                        "last_name": user.last_name
                    },
                }, status=status.HTTP_201_CREATED)
            else:
                # If email fails, still create account but notify user
                logger.warning(f"User account created: {user.email}, but activation email failed to send.")
                return Response({
                    "success": True,
                    "message": "Registration successful but we couldn't send the activation email. Please contact support.",
                    "user": {
                        "email": user.email,
                        "first_name": user.first_name,
                        "last_name": user.last_name
                    },
                }, status=status.HTTP_201_CREATED)
        else:
            logger.error(f"Validation errors: {serializer.errors}")
            return Response({
                "success": False,
                "message": "Registration failed",
                "errors": serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        logger.error(f"Registration error: {str(e)}", exc_info=True)
        return Response({"success": False, "message": "An error occurred", "error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
# =============================
# Account Activation
# =============================
@api_view(['GET'])
@permission_classes([AllowAny])
def activate_account(request, token):
    try:
        
        user = User.objects.get(verification_token=token)
        
        # Check if token is expired
        if user.is_verification_token_expired():
            return Response({
                "success": False,
                "message": "Activation link has expired. Please request a new one."
            }, status=status.HTTP_400_BAD_REQUEST)
        
        user.is_active = True
        user.verification_token = None
        user.email_verified = True
        user.save()
        
        send_welcome_email(user)
        return Response({
            "success": True,
            "message": "Your account has been activated successfully!"
        }, status=status.HTTP_200_OK)
    except User.DoesNotExist:
        return Response({
            "success": False,
            "message": "Invalid or expired activation link."
        }, status=status.HTTP_400_BAD_REQUEST)

# =============================
# Resend Activation Email
# =============================
@api_view(["POST"])
@permission_classes([AllowAny])
def resend_activation_email(request):
    try:
        email = request.data.get("email")
        if not email:
            return Response({"success": False, "message": "Email is required"}, status=status.HTTP_400_BAD_REQUEST)

        user = get_object_or_404(CustomUser, email=email)
        if user.email_verified:
            return Response({"success": False, "message": "Account already activated."}, status=status.HTTP_400_BAD_REQUEST)

        user.generate_new_verification_token()
        email_sent = send_activation_email(user, request)
        if email_sent:
            return Response({"success": True, "message": "Activation email sent!"})
        return Response({"success": False, "message": "Failed to send activation email."}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)
    except Exception as e:
        logger.error(f"Resend activation email error: {str(e)}")
        return Response({"success": False, "message": "An error occurred", "error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# =============================
# Login
# =============================
@api_view(["POST"])
@permission_classes([AllowAny])
def login_user(request):
    try:
        serializer = UserLoginSerializer(data=request.data)
        if serializer.is_valid():
            email = serializer.validated_data["email"]
            password = serializer.validated_data["password"]

            user = authenticate(request, username=email, password=password)
            if not user:
                return Response({"success": False, "message": "Invalid email or password"}, status=status.HTTP_401_UNAUTHORIZED)

            # Check if email is verified
            if not user.email_verified:
                return Response({
                    "success": False, 
                    "message": "Please verify your email before login. Check your inbox for the activation link.",
                    "email": user.email
                }, status=status.HTTP_403_FORBIDDEN)

            # Merge guest cart to user cart if exists
            session_key = request.session.session_key
            if session_key:
                merge_guest_cart_to_user(session_key, user)

            refresh = RefreshToken.for_user(user)
            return Response({
                "success": True,
                "message": "Login successful",
                "user": UserProfileSerializer(user, context={'request': request}).data,
                "tokens": {
                    "refresh": str(refresh),
                    "access": str(refresh.access_token)
                }
            })
        else:
            return Response({"success": False, "errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        logger.error(f"Login error: {str(e)}")
        return Response({"success": False, "message": "Error during login", "error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# =============================
# Get / Update Profile
# =============================
@api_view(["GET"])
@permission_classes([IsAuthenticated])
def get_user_profile(request):
    serializer = UserProfileSerializer(request.user, context={'request': request})
    return Response({"success": True, "user": serializer.data})


@api_view(["PUT", "PATCH"])
@permission_classes([IsAuthenticated])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def update_user_profile(request):
    partial = request.method == "PATCH"
    serializer = UserProfileSerializer(request.user, data=request.data, partial=partial, context={'request': request})
    if serializer.is_valid():
        serializer.save()
        return Response({"success": True, "message": "Profile updated", "user": serializer.data})
    return Response({"success": False, "errors": serializer.errors}, status=status.HTTP_400_BAD_REQUEST)


# =============================
# Change Password (Authenticated)
# =============================
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def change_password(request):
    try:
        user = request.user
        current = request.data.get("current_password")
        new = request.data.get("new_password")
        confirm = request.data.get("confirm_password")

        if not all([current, new, confirm]):
            return Response({"success": False, "message": "All fields required"}, status=status.HTTP_400_BAD_REQUEST)

        if new != confirm:
            return Response({"success": False, "message": "Passwords do not match"}, status=status.HTTP_400_BAD_REQUEST)

        if not user.check_password(current):
            return Response({"success": False, "message": "Current password is incorrect"}, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(new)
        user.save()
        return Response({"success": True, "message": "Password changed successfully"})
    except Exception as e:
        return Response({"success": False, "error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# =============================
# Password Reset (Forgot Password)
# =============================
@api_view(["POST"])
@permission_classes([AllowAny])
def password_reset_request(request):
    """
    Send password reset link to email
    """
    try:
        email = request.data.get("email")
        if not email:
            return Response({"success": False, "message": "Email is required"}, status=status.HTTP_400_BAD_REQUEST)

        user = CustomUser.objects.filter(email=email).first()
        if not user:
            # Always return success to prevent user enumeration
            return Response({"success": True, "message": "If this email exists, a reset link was sent."})

        user.generate_password_reset_token()
        send_password_reset_email(user, request)
        return Response({"success": True, "message": "Password reset email sent."})
    except Exception as e:
        logger.error(f"Password reset request error: {str(e)}")
        return Response({"success": False, "error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(["POST"])
@permission_classes([AllowAny])
def password_reset_confirm(request, token):
    """
    Verify reset token and set new password
    """
    try:
        user = CustomUser.objects.filter(reset_password_token=token).first()
        if not user:
            return Response({"success": False, "message": "Invalid or expired token"}, status=status.HTTP_400_BAD_REQUEST)

        if user.is_password_reset_token_expired():
            return Response({"success": False, "message": "Reset token expired"}, status=status.HTTP_400_BAD_REQUEST)

        new_password = request.data.get("new_password")
        confirm_password = request.data.get("confirm_password")

        if not new_password or not confirm_password:
            return Response({"success": False, "message": "Password fields required"}, status=status.HTTP_400_BAD_REQUEST)

        if new_password != confirm_password:
            return Response({"success": False, "message": "Passwords do not match"}, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(new_password)
        user.clear_password_reset_token()
        user.save()

        return Response({"success": True, "message": "Password reset successfully"})
    except Exception as e:
        logger.error(f"Password reset confirm error: {str(e)}")
        return Response({"success": False, "error": str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# =============================
# Token Refresh
# =============================
@api_view(['POST'])
@permission_classes([AllowAny])
def refresh_token(request):
    """
    Refresh JWT token
    """
    try:
        refresh_token = request.data.get('refresh')
        if not refresh_token:
            return Response({
                'success': False,
                'message': 'Refresh token is required'
            }, status=status.HTTP_400_BAD_REQUEST)

        refresh = RefreshToken(refresh_token)
        return Response({
            'success': True,
            'access': str(refresh.access_token)
        }, status=status.HTTP_200_OK)

    except Exception as e:
        logger.error(f"Token refresh error: {str(e)}")
        return Response({
            'success': False,
            'message': 'Invalid refresh token',
            'error': str(e)
        }, status=status.HTTP_400_BAD_REQUEST)


# =============================
# Logout
# =============================
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def logout_user(request):
    logger.info(f"User logged out: {request.user.email}")
    return Response({"success": True, "message": "Logged out successfully"})


# =============================
# Check Email Exists
# =============================
@api_view(["GET"])
@permission_classes([AllowAny])
def check_email_exists(request):
    email = request.GET.get("email")
    exists = CustomUser.objects.filter(email=email).exists()
    return Response({"success": True, "exists": exists})


# =============================
# Seller Management
# =============================
@api_view(["POST"])
@permission_classes([IsAuthenticated])
def become_seller(request):
    """
    Upgrade current user to seller status
    """
    try:
        user = request.user
        
        if user.is_seller:
            return Response({
                "success": False,
                "message": "You are already a seller"
            }, status=status.HTTP_400_BAD_REQUEST)
        
        user.is_seller = True
        user.save()
        
        logger.info(f"User {user.email} upgraded to seller")
        
        return Response({
            "success": True,
            "message": "You are now a seller! You can start adding products.",
            "user": UserProfileSerializer(user, context={'request': request}).data
        })
        
    except Exception as e:
        logger.error(f"Become seller error: {str(e)}")
        return Response({
            "success": False,
            "message": "Failed to upgrade to seller",
            "error": str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


@api_view(["POST"])
@permission_classes([AllowAny])
@parser_classes([MultiPartParser, FormParser, JSONParser])
def register_seller(request):
    """
    Register a new seller and send activation email
    """
    try:
        serializer = UserRegistrationSerializer(data=request.data)
        if serializer.is_valid():
            # Create user as seller (requires email verification)
            user = serializer.save()
            user.is_seller = True
            user.save()
            
            # Merge guest cart to user cart if exists
            session_key = request.session.session_key
            if session_key:
                merge_guest_cart_to_user(session_key, user)
            
            # Send activation email
            email_sent = send_activation_email(user, request)
            
            if email_sent:
                logger.info(f"Seller account created: {user.email}. Activation email sent.")
                return Response({
                    "success": True,
                    "message": "Seller registration successful! Please check your email to activate your account.",
                    "user": {
                        "email": user.email,
                        "first_name": user.first_name,
                        "last_name": user.last_name,
                        "is_seller": True
                    },
                }, status=status.HTTP_201_CREATED)
            else:
                logger.warning(f"Seller account created: {user.email}, but activation email failed to send.")
                return Response({
                    "success": True,
                    "message": "Seller registration successful but we couldn't send the activation email. Please contact support.",
                    "user": {
                        "email": user.email,
                        "first_name": user.first_name,
                        "last_name": user.last_name,
                        "is_seller": True
                    },
                }, status=status.HTTP_201_CREATED)
        else:
            return Response({
                "success": False,
                "message": "Registration failed",
                "errors": serializer.errors
            }, status=status.HTTP_400_BAD_REQUEST)
    except Exception as e:
        logger.error(f"Seller registration error: {str(e)}")
        return Response({
            "success": False,
            "message": "An error occurred",
            "error": str(e)
        }, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


# =============================
# Delete Account
# =============================
@api_view(["DELETE"])
@permission_classes([IsAuthenticated])
def delete_user_account(request):
    user = request.user
    password = request.data.get("password")

    if not password:
        return Response({"success": False, "message": "Password confirmation required"}, status=status.HTTP_400_BAD_REQUEST)
    if not user.check_password(password):
        return Response({"success": False, "message": "Invalid password"}, status=status.HTTP_400_BAD_REQUEST)

    email = user.email
    user.delete()
    logger.info(f"Deleted account: {email}")
    return Response({"success": True, "message": "Account deleted successfully"})