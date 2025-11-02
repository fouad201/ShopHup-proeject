# Product Image Upload Feature

## Overview
Product images are uploaded **after** creating a product using a two-step process.

## Flow

### 1. Create Product
- User fills out product form (title, description, price, category, etc.)
- User optionally selects an image file
- Form validation ensures image is:
  - Valid image file type (jpg, png, gif, etc.)
  - Under 5MB in size

### 2. Upload Image (if selected)
- After product is successfully created, the backend returns product details including `slug`
- Frontend automatically uploads the image to `/products/{slug}/images/upload/`
- Image is set as primary image with alt text from product title

## Backend API

### Create Product
```
POST /products/create/
Content-Type: application/json

{
  "title": "Product Name",
  "description": "...",
  "price": 99.99,
  "stock_quantity": 10,
  "category": 1,
  "sku": "SKU123",
  "discount_percentage": 0
}
```

### Upload Image
```
POST /products/{slug}/images/upload/
Content-Type: multipart/form-data

FormData:
- image: File
- is_primary: boolean (true/false)
- alt_text: string
- order: number (optional)
```

## Frontend Implementation

### Files Modified

1. **`frontend/src/services/productService.js`**
   - Added `uploadProductImage()` method
   - Handles FormData creation and multipart upload

2. **`frontend/src/pages/seller/ProductCreate.jsx`**
   - Added image file state management
   - Added image preview functionality
   - Added image upload after product creation
   - Added file validation (type and size)

### Features

- ✅ Image preview before upload
- ✅ File type validation
- ✅ File size validation (max 5MB)
- ✅ Automatic upload after product creation
- ✅ Error handling for failed uploads
- ✅ Loading state during upload
- ✅ Success/error notifications

## Usage

1. **Go to Seller Dashboard → Products → Add Product**
2. **Fill in product details**
3. **Click "Choose File" to select an image**
4. **Preview appears below the file input**
5. **Click "Create Product"**
6. **Product is created, then image is automatically uploaded**
7. **Success message shows when complete**

## Error Handling

- Product created but image upload fails → Shows warning, product still created
- Invalid file type → Shows error, prevents selection
- File too large → Shows error, prevents selection
- Network error → Shows error with details

## Future Enhancements

- [ ] Multiple image upload
- [ ] Drag-and-drop file upload
- [ ] Image cropping/editing before upload
- [ ] Progress bar for large uploads
- [ ] Image compression before upload

## Notes

- Images are stored in the `media/products/` directory on the backend
- ProductImage model supports multiple images per product
- First uploaded image is automatically set as primary
- Alt text is automatically generated from product title


