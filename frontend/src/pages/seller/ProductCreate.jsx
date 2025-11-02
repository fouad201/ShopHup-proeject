import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { createProduct, fetchCategories, fetchBrands } from '../../store/slices/productSlice'
import productService from '../../services/productService'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Card from '../../components/common/Card'
import toast from 'react-hot-toast'

const ProductCreatePage = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { categories, brands } = useSelector((state) => state.products)

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    price: '',
    stock_quantity: '',
    category: '',
    brand: '',
    sku: '',
    discount_percentage: 0,
  })

  const [imageFiles, setImageFiles] = useState([])
  const [imagePreviews, setImagePreviews] = useState([])
  const [uploading, setUploading] = useState(false)

  useEffect(() => {
    console.log('📦 PRODUCT CREATE: Fetching categories and brands...')
    dispatch(fetchCategories())
    dispatch(fetchBrands())
  }, [dispatch])

  // Log categories when they load
  useEffect(() => {
    console.log('📦 PRODUCT CREATE: Categories updated:', {
      isArray: Array.isArray(categories),
      count: categories?.length || 0,
      categories: categories
    })
  }, [categories])

  // Log brands when they load
  useEffect(() => {
    console.log('📦 PRODUCT CREATE: Brands updated:', {
      isArray: Array.isArray(brands),
      count: brands?.length || 0,
      brands: brands
    })
  }, [brands])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleImageChange = (e) => {
    const files = Array.from(e.target.files)
    
    if (files.length === 0) return
    
    // Validate all files
    const validFiles = []
    const previews = []
    
    for (const file of files) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name} is not an image file`)
        continue
      }
      
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        toast.error(`${file.name} is too large (max 5MB)`)
        continue
      }
      
      validFiles.push(file)
      
      // Create preview
      const reader = new FileReader()
      reader.onloadend = () => {
        previews.push(reader.result)
        if (previews.length === validFiles.length) {
          setImagePreviews([...imagePreviews, ...previews])
        }
      }
      reader.readAsDataURL(file)
    }
    
    setImageFiles([...imageFiles, ...validFiles])
    toast.success(`${validFiles.length} image(s) added`)
  }

  const removeImage = (index) => {
    setImageFiles(imageFiles.filter((_, i) => i !== index))
    setImagePreviews(imagePreviews.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setUploading(true)
    
    try {
      // Prepare data
      const productData = {
        ...formData,
        discount_percentage: formData.discount_percentage || 0,
      }
      
      console.log('📦 PRODUCT CREATE: Submitting data:', productData)
      const result = await dispatch(createProduct(productData))
      
      console.log('📦 PRODUCT CREATE: Result type:', result.type)
      console.log('📦 PRODUCT CREATE: Full result:', result)
      console.log('📦 PRODUCT CREATE: Payload:', result.payload)
      
      if (result.type === 'products/create/fulfilled') {
        // Try different paths to find the product and slug
        const createdProduct = result.payload?.product || result.payload
        console.log('✅ Product created:', createdProduct)
        console.log('✅ Product slug:', createdProduct?.slug)
        console.log('✅ Image files count:', imageFiles.length)
        
        // Upload images if any were selected
        if (imageFiles.length > 0 && createdProduct?.slug) {
          console.log(`🖼️ Starting upload of ${imageFiles.length} images...`)
          console.log('🖼️ Product slug for upload:', createdProduct.slug)
          
          let successCount = 0
          for (let i = 0; i < imageFiles.length; i++) {
            try {
              await productService.uploadProductImage(createdProduct.slug, {
                image: imageFiles[i],
                is_primary: i === 0, // First image is primary
                alt_text: `${formData.title} - Image ${i + 1}`
              })
              successCount++
            } catch (imageError) {
              console.error(`❌ Image ${i + 1} upload failed:`, imageError)
            }
          }
          
          if (successCount === imageFiles.length) {
            toast.success(`Product and ${successCount} image(s) created successfully!`)
          } else if (successCount > 0) {
            toast.success(`Product created with ${successCount} of ${imageFiles.length} images`)
          } else {
            toast.error('Product created, but all images failed to upload')
          }
        } else {
          console.log('⚠️ Skipping image upload:', {
            hasImageFiles: imageFiles.length > 0,
            hasSlug: !!createdProduct?.slug,
            slug: createdProduct?.slug
          })
          toast.success('Product created successfully!')
        }
        
        navigate('/seller/products')
      }
    } catch (error) {
      console.error('❌ Product creation failed:', error)
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold mb-8">Add New Product</h1>

        <Card>
          <form onSubmit={handleSubmit}>
            <Input
              label="Product Name"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder="Enter product name"
              required
            />

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Description <span className="text-red-500">*</span>
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Enter product description"
                required
                rows="4"
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              />
            </div>

            {/* Multiple Image Upload */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Product Images (Optional - Multiple allowed)
              </label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleImageChange}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              />
              <p className="text-xs text-gray-500 mt-1">
                You can select multiple images. First image will be the primary. Max 5MB per image.
              </p>
              
              {/* Image Previews */}
              {imagePreviews.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">
                    Selected Images ({imagePreviews.length}):
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {imagePreviews.map((preview, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={preview}
                          alt={`Product preview ${index + 1}`}
                          className="w-full aspect-square object-cover rounded-lg border-2 border-gray-300"
                        />
                        {index === 0 && (
                          <span className="absolute top-2 left-2 bg-primary-600 text-white text-xs px-2 py-1 rounded">
                            Primary
                          </span>
                        )}
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                          title="Remove image"
                        >
                          ×
                        </button>
                        <span className="absolute bottom-2 left-2 bg-black/60 text-white text-xs px-2 py-0.5 rounded">
                          {index + 1}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="Price"
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="0.00"
                required
                step="0.01"
                min="0"
              />

              <Input
                label="Stock Quantity"
                type="number"
                name="stock_quantity"
                value={formData.stock_quantity}
                onChange={handleChange}
                placeholder="0"
                required
                min="0"
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Category <span className="text-red-500">*</span>
              </label>
              <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                required
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              >
                <option value="">Select a category</option>
                {Array.isArray(categories) && categories.length > 0 ? (
                  categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))
                ) : (
                  <option value="" disabled>Loading categories...</option>
                )}
              </select>
              {Array.isArray(categories) && categories.length === 0 && (
                <p className="text-sm text-red-600 mt-1">
                  No categories available. Please create categories first.
                </p>
              )}
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Brand (Optional)
              </label>
              <select
                name="brand"
                value={formData.brand}
                onChange={handleChange}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              >
                <option value="">Select a brand</option>
                {Array.isArray(brands) && brands.length > 0 ? (
                  brands.map((brand) => (
                    <option key={brand.id} value={brand.id}>
                      {brand.name}
                    </option>
                  ))
                ) : (
                  <option value="" disabled>Loading brands...</option>
                )}
              </select>
              <p className="text-xs text-gray-500 mt-1">
                Optional: Select a brand for your product
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <Input
                label="SKU (Optional)"
                name="sku"
                value={formData.sku}
                onChange={handleChange}
                placeholder="Enter SKU"
              />
              
              <Input
                label="Discount % (Optional)"
                type="number"
                name="discount_percentage"
                value={formData.discount_percentage}
                onChange={handleChange}
                placeholder="0"
                min="0"
                max="100"
                step="0.01"
              />
            </div>

            <div className="flex gap-3 mt-6">
              <Button type="submit" disabled={uploading}>
                {uploading ? 'Creating...' : 'Create Product'}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/seller/products')}
                disabled={uploading}
              >
                Cancel
              </Button>
            </div>
          </form>
        </Card>
      </div>
    </div>
  )
}

export default ProductCreatePage


