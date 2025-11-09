from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from products.models import Product, ProductImage, Category, Brand, Tag, Review
from orders.models import Order, OrderItem, ShippingAddress
from profiles.models import UserProfile, Wishlist, WishlistItem
from django.db import transaction

User = get_user_model()


class Command(BaseCommand):
    help = 'Clear all data from the database (keeps superuser accounts)'

    def add_arguments(self, parser):
        parser.add_argument(
            '--keep-categories',
            action='store_true',
            help='Keep categories and brands',
        )
        parser.add_argument(
            '--keep-users',
            action='store_true',
            help='Keep all user accounts',
        )

    def handle(self, *args, **options):
        keep_categories = options['keep_categories']
        keep_users = options['keep_users']
        
        self.stdout.write(self.style.WARNING('WARNING: This will delete data from the database!'))
        self.stdout.write(self.style.WARNING('Superuser accounts will be preserved.'))
        
        confirm = input('Are you sure you want to continue? (yes/no): ')
        if confirm.lower() != 'yes':
            self.stdout.write(self.style.ERROR('Operation cancelled.'))
            return

        try:
            with transaction.atomic():
                # Delete Orders and related data
                self.stdout.write('Deleting orders...')
                order_count = Order.objects.count()
                Order.objects.all().delete()
                self.stdout.write(self.style.SUCCESS(f'Deleted {order_count} orders'))

                # Delete Shipping Addresses
                self.stdout.write('Deleting shipping addresses...')
                address_count = ShippingAddress.objects.count()
                ShippingAddress.objects.all().delete()
                self.stdout.write(self.style.SUCCESS(f'Deleted {address_count} shipping addresses'))

                # Delete Wishlist Items
                self.stdout.write('Deleting wishlist items...')
                wishlist_count = WishlistItem.objects.count()
                WishlistItem.objects.all().delete()
                self.stdout.write(self.style.SUCCESS(f'Deleted {wishlist_count} wishlist items'))

                # Delete Reviews
                self.stdout.write('Deleting reviews...')
                review_count = Review.objects.count()
                Review.objects.all().delete()
                self.stdout.write(self.style.SUCCESS(f'Deleted {review_count} reviews'))

                # Delete Product Images
                self.stdout.write('Deleting product images...')
                image_count = ProductImage.objects.count()
                ProductImage.objects.all().delete()
                self.stdout.write(self.style.SUCCESS(f'Deleted {image_count} product images'))

                # Delete Products
                self.stdout.write('Deleting products...')
                product_count = Product.objects.count()
                Product.objects.all().delete()
                self.stdout.write(self.style.SUCCESS(f'Deleted {product_count} products'))

                if not keep_categories:
                    # Delete Tags
                    self.stdout.write('Deleting tags...')
                    tag_count = Tag.objects.count()
                    Tag.objects.all().delete()
                    self.stdout.write(self.style.SUCCESS(f'Deleted {tag_count} tags'))

                    # Delete Brands
                    self.stdout.write('Deleting brands...')
                    brand_count = Brand.objects.count()
                    Brand.objects.all().delete()
                    self.stdout.write(self.style.SUCCESS(f'Deleted {brand_count} brands'))

                    # Delete Categories
                    self.stdout.write('Deleting categories...')
                    category_count = Category.objects.count()
                    Category.objects.all().delete()
                    self.stdout.write(self.style.SUCCESS(f'Deleted {category_count} categories'))

                if not keep_users:
                    # Delete non-superuser accounts
                    self.stdout.write('Deleting non-superuser accounts...')
                    user_count = User.objects.filter(is_superuser=False).count()
                    User.objects.filter(is_superuser=False).delete()
                    self.stdout.write(self.style.SUCCESS(f'Deleted {user_count} user accounts'))
                    
                    superuser_count = User.objects.filter(is_superuser=True).count()
                    self.stdout.write(self.style.SUCCESS(f'Kept {superuser_count} superuser account(s)'))

                self.stdout.write(self.style.SUCCESS('\nDatabase cleared successfully!'))
                self.stdout.write(self.style.SUCCESS('All data has been removed.'))
                if not keep_users:
                    self.stdout.write(self.style.SUCCESS('Superuser accounts are preserved for admin access.'))

        except Exception as e:
            self.stdout.write(self.style.ERROR(f'Error: {str(e)}'))
            raise

