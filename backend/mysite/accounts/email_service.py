from django.core.mail import send_mail
from django.conf import settings
import logging

logger = logging.getLogger(__name__)

def send_activation_email(user, request):
    """
    Send email activation link to user (plain text only)
    """
    try:
        # Build activation URL pointing to frontend
        # Frontend will handle the activation and call the backend API
        frontend_host = "http://localhost:3000"  # Frontend development server port
        activation_url = f"{frontend_host}/activate/{user.verification_token}"
        
        # Plain text email content
        subject = 'Activate Your Account'
        message = f"""
Hello {user.first_name} {user.last_name},

Thank you for registering with us! Please click the link below to activate your account:

{activation_url}

This activation link will expire in 24 hours.

If you didn't create an account, please ignore this email.

Best regards,
The Team
        """
        
        # Send email with timeout protection
        send_mail(
            subject=subject,
            message=message.strip(),
            from_email=settings.DEFAULT_FROM_EMAIL or 'noreply@yourapp.com',
            recipient_list=[user.email],
            fail_silently=False,  # Show errors in development
        )
        
        logger.info(f"Activation email sent to {user.email}")
        return True
        
    except Exception as e:
        logger.error(f"Failed to send activation email to {user.email}: {str(e)}")
        return False

def send_welcome_email(user):
    """
    Send welcome email after successful activation (plain text only)
    """
    try:
        subject = 'Welcome to Our Platform!'
        message = f"""
Hello {user.first_name},

Welcome to our platform! Your account has been successfully activated.

You can now log in and start using our services.

Thank you for joining us!

Best regards,
The Team
        """
        
        send_mail(
            subject=subject,
            message=message.strip(),
            from_email=settings.DEFAULT_FROM_EMAIL or 'noreply@yourapp.com',
            recipient_list=[user.email],
            fail_silently=False,  # Show errors in development
        )
        
        logger.info(f"Welcome email sent to {user.email}")
        return True
        
    except Exception as e:
        logger.error(f"Failed to send welcome email to {user.email}: {str(e)}")
        return False
    
def send_password_reset_email(user, request):
    """
    Send password reset email with token link
    """
    try:
        # Build reset URL pointing to frontend
        frontend_host = "http://localhost:3000"  # Frontend development server port
        reset_url = f"{frontend_host}/reset-password/{user.reset_password_token}"
        
        subject = "Reset Your Password"
        message = f"""
Hello {user.first_name},

We received a request to reset your password.
Click the link below to set a new password:

{reset_url}

This link will expire in 24 hours.
If you didn't request a password reset, please ignore this email.

Best regards,
The Team
        """
        send_mail(
            subject=subject,
            message=message.strip(),
            from_email=settings.DEFAULT_FROM_EMAIL or 'noreply@yourapp.com',
            recipient_list=[user.email],
            fail_silently=False,  # Show errors in development
        )
        logger.info(f"Password reset email sent to {user.email}")
        return True
    except Exception as e:
        logger.error(f"Failed to send password reset email to {user.email}: {str(e)}")
        return False