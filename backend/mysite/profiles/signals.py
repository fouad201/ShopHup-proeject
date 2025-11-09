from django.db.models.signals import post_save
from django.dispatch import receiver
from django.conf import settings
from .models import UserProfile, Wishlist


@receiver(post_save, sender=settings.AUTH_USER_MODEL)
def create_user_profile_and_wishlist(sender, instance, created, **kwargs):
    """
    Automatically create UserProfile and Wishlist when a new user is created
    """
    if created:
        # Create UserProfile
        UserProfile.objects.get_or_create(user=instance)
        # Create Wishlist
        Wishlist.objects.get_or_create(user=instance)

