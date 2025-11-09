from django.core.management.base import BaseCommand
from products.models import Category, Brand


class Command(BaseCommand):
    help = 'Create basic categories and brands for the store'

    def handle(self, *args, **options):
        self.stdout.write('Creating categories and brands...')
        
        # Create Categories
        categories_data = [
            {'name': 'Electronics', 'description': 'Electronic devices and gadgets'},
            {'name': 'Clothing', 'description': 'Fashion and apparel'},
            {'name': 'Books', 'description': 'Books and publications'},
            {'name': 'Home & Garden', 'description': 'Home improvement and garden supplies'},
            {'name': 'Sports & Outdoors', 'description': 'Sports equipment and outdoor gear'},
            {'name': 'Toys & Games', 'description': 'Toys, games, and entertainment'},
            {'name': 'Food & Beverages', 'description': 'Food products and drinks'},
            {'name': 'Health & Beauty', 'description': 'Health and beauty products'},
            {'name': 'Automotive', 'description': 'Auto parts and accessories'},
            {'name': 'Office Supplies', 'description': 'Office and school supplies'},
        ]
        
        created_categories = 0
        for cat_data in categories_data:
            category, created = Category.objects.get_or_create(
                name=cat_data['name'],
                defaults={'description': cat_data['description'], 'is_active': True}
            )
            if created:
                created_categories += 1
                self.stdout.write(self.style.SUCCESS(f'  Created category: {category.name}'))
            else:
                self.stdout.write(f'  Category already exists: {category.name}')
        
        # Create Brands
        brands_data = [
            {'name': 'Generic', 'description': 'Generic brand products'},
            {'name': 'Premium', 'description': 'Premium quality products'},
            {'name': 'Budget', 'description': 'Budget-friendly products'},
            {'name': 'Eco-Friendly', 'description': 'Environmentally friendly products'},
            {'name': 'Luxury', 'description': 'Luxury brand products'},
        ]
        
        created_brands = 0
        for brand_data in brands_data:
            brand, created = Brand.objects.get_or_create(
                name=brand_data['name'],
                defaults={'description': brand_data['description'], 'is_active': True}
            )
            if created:
                created_brands += 1
                self.stdout.write(self.style.SUCCESS(f'  Created brand: {brand.name}'))
            else:
                self.stdout.write(f'  Brand already exists: {brand.name}')
        
        self.stdout.write(self.style.SUCCESS(f'\nSummary:'))
        self.stdout.write(self.style.SUCCESS(f'  Categories created: {created_categories}'))
        self.stdout.write(self.style.SUCCESS(f'  Brands created: {created_brands}'))
        self.stdout.write(self.style.SUCCESS(f'  Total categories: {Category.objects.count()}'))
        self.stdout.write(self.style.SUCCESS(f'  Total brands: {Brand.objects.count()}'))

