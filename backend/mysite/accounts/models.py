from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models
from django.utils import timezone
import uuid

class CustomUserManager(BaseUserManager):
    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError("The Email field must be set")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)
        extra_fields.setdefault('email_verified', True)  # Superuser is always verified

        if extra_fields.get('is_staff') is not True:
            raise ValueError("Superuser must have is_staff=True.")
        if extra_fields.get('is_superuser') is not True:
            raise ValueError("Superuser must have is_superuser=True.")

        return self.create_user(email, password, **extra_fields)

class CustomUser(AbstractBaseUser, PermissionsMixin):
    email = models.EmailField(unique=True)
    first_name = models.CharField(max_length=50)
    last_name = models.CharField(max_length=50)
    mobile_phone = models.CharField(max_length=15, blank=True, null=True)
    profile_picture = models.ImageField(upload_to='profiles/', blank=True, null=True)
    
    # Additional profile fields
    address = models.CharField(max_length=255, blank=True, null=True)
    city = models.CharField(max_length=100, blank=True, null=True)
    country = models.CharField(max_length=100, blank=True, null=True)
    birthdate = models.DateField(blank=True, null=True)
    
    date_joined = models.DateTimeField(default=timezone.now)
    is_active = models.BooleanField(default=False)  # Requires email verification
    is_staff = models.BooleanField(default=False)
    is_seller = models.BooleanField(default=False)
    email_verified = models.BooleanField(default=False)  # Requires email verification
    verification_token = models.UUIDField(default=uuid.uuid4, editable=False, null=True, blank=True) 
    token_created_at = models.DateTimeField(default=timezone.now, null=True, blank=True)
    
    # Password reset fields
    reset_password_token = models.UUIDField(default=None, null=True, blank=True)
    reset_password_token_created = models.DateTimeField(null=True, blank=True)

    objects = CustomUserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['first_name', 'last_name']

    def __str__(self):
        return self.email
    
    def is_verification_token_expired(self):
        if not self.token_created_at:
            return True
        return (timezone.now() - self.token_created_at).days > 1
    
    def generate_new_verification_token(self):
        self.verification_token = uuid.uuid4()
        self.token_created_at = timezone.now()
        self.save()
    
    def generate_password_reset_token(self):
        self.reset_password_token = uuid.uuid4()
        self.reset_password_token_created = timezone.now()
        self.save()

    def clear_password_reset_token(self):
        self.reset_password_token = None
        self.reset_password_token_created = None
        self.save()

    def is_password_reset_token_expired(self):
        if not self.reset_password_token_created:
            return True
        return (timezone.now() - self.reset_password_token_created).days > 1