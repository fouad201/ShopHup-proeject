import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchProduct, updateProduct, fetchCategories, fetchBrands } from '../../store/slices/productSlice'
import productService from '../../services/productService'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Card from '../../components/common/Card'
import Loading from '../../components/common/Loading'
import toast from 'react-hot-toast'
import { getImageUrl } from '../../utils/imageHelper'
import { FiTrash2, FiStar } from 'react-icons/fi'

const ProductEditPage = () => {
  const { slug } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { currentProduct, categories, brands, loading } = useSelector((state) => state.products)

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

  const [productImages, setProductImages] = useState([])
  const [newImageFiles, setNewImageFiles] = useState([])
  const [newImagePreviews, setNewImagePreviews] = useState([])
  const [uploading, setUploading] = useState(false)
  const [deletingImageId, setDeletingImageId] = useState(null)

  useEffect(() => {
    dispatch(fetchProduct(slug))
    dispatch(fetchCategories())
    dispatch(fetchBrands())
  }, [dispatch, slug])

  useEffect(() => {
    if (currentProduct) {
      setFormData({
        title: currentProduct.title || '',
        description: currentProduct.description || '',
        price: currentProduct.price || '',
        stock_quantity: currentProduct.stock_quantity || '',
        category: currentProduct.category?.id || '',
        brand: currentProduct.brand?.id || '',
        sku: currentProduct.sku || '',
        discount_percentage: currentProduct.discount_percentage || 0,
      })
      
      // Sort images: primary first, then by order, then by creation date
      const sortedImages = [...(currentProduct.images || [])].sort((a, b) => {
        if (a.is_primary && !b.is_primary) return -1
        if (!a.is_primary && b.is_primary) return 1
        if (a.order !== b.order) return a.order - b.order
        return new Date(a.created_at) - new Date(b.created_at)
      })
      
      setProductImages(sortedImages)
    }
  }, [currentProduct])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleNewImagesChange = (e) => {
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
          setNewImagePreviews([...newImagePreviews, ...previews])
        }
      }
      reader.readAsDataURL(file)
    }
    
    setNewImageFiles([...newImageFiles, ...validFiles])
    toast.success(`${validFiles.length} image(s) added`)
  }

  const removeNewImage = (index) => {
    setNewImageFiles(newImageFiles.filter((_, i) => i !== index))
    setNewImagePreviews(newImagePreviews.filter((_, i) => i !== index))
  }

  const deleteExistingImage = async (imageId) => {
    if (!window.confirm('Are you sure you want to delete this image?')) return
    
    setDeletingImageId(imageId)
    try {
      await productService.deleteProductImage(imageId)
      setProductImages(productImages.filter(img => img.id !== imageId))
      toast.success('Image deleted successfully')
    } catch (error) {
      console.error('Error deleting image:', error)
      toast.error('Failed to delete image')
    } finally {
      setDeletingImageId(null)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setUploading(true)
    
    try {
      // Update product details
      const result = await dispatch(updateProduct({ slug, productData: formData }))
      
      if (result.type === 'products/update/fulfilled') {
        // Upload new images if any
        if (newImageFiles.length > 0) {
          console.log(`🖼️ Uploading ${newImageFiles.length} new images...`)
          
          let successCount = 0
          for (let i = 0; i < newImageFiles.length; i++) {
            try {
              await productService.uploadProductImage(slug, {
                image: newImageFiles[i],
                is_primary: productImages.length === 0 && i === 0, // Set as primary if no existing images
                alt_text: `${formData.title} - Image ${i + 1}`
              })
              successCount++
            } catch (imageError) {
              console.error(`❌ Image ${i + 1} upload failed:`, imageError)
            }
          }
          
          if (successCount === newImageFiles.length) {
            toast.success(`Product updated with ${successCount} new image(s)!`)
          } else if (successCount > 0) {
            toast.success(`Product updated. ${successCount} of ${newImageFiles.length} images uploaded`)
          } else {
            toast.error('Product updated, but new images failed to upload')
          }
        } else {
          toast.success('Product updated successfully!')
        }
        
        navigate('/seller/products')
      }
    } catch (error) {
      console.error('❌ Product update failed:', error)
      toast.error('Failed to update product')
    } finally {
      setUploading(false)
    }
  }

  if (loading || !currentProduct) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold mb-8">Edit Product</h1>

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

            {/* Existing Images */}
            {productImages.length > 0 && (
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Current Images ({productImages.length})
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                  {productImages.map((image) => (
                    <div key={image.id} className="relative group">
                      <img
                        src={getImageUrl(image.image)}
                        alt={image.alt_text || 'Product'}
                        className="w-full aspect-square object-cover rounded-lg border-2 border-gray-300"
                        onError={(e) => {
                          e.target.onerror = null
                          e.target.src = '/placeholder-product.jpg'
                        }}
                      />
                      {image.is_primary && (
                        <span className="absolute top-2 left-2 bg-primary-600 text-white text-xs px-2 py-1 rounded flex items-center gap-1">
                          <FiStar size={12} /> Primary
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={() => deleteExistingImage(image.id)}
                        disabled={deletingImageId === image.id}
                        className="absolute top-2 right-2 bg-red-500 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600 disabled:opacity-50"
                        title="Delete image"
                      >
                        {deletingImageId === image.id ? (
                          <div className="animate-spin">⟳</div>
                        ) : (
                          <FiTrash2 size={14} />
                        )}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Add New Images */}
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-1.5">
                Add New Images (Optional - Multiple allowed)
              </label>
              <input
                type="file"
                accept="image/*"
                multiple
                onChange={handleNewImagesChange}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all"
              />
              <p className="text-xs text-gray-500 mt-1">
                Select multiple images to add. Max 5MB per image.
              </p>
              
              {/* New Image Previews */}
              {newImagePreviews.length > 0 && (
                <div className="mt-4">
                  <p className="text-sm font-medium text-gray-700 mb-2">
                    New Images to Upload ({newImagePreviews.length}):
                  </p>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {newImagePreviews.map((preview, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={preview}
                          alt={`New preview ${index + 1}`}
                          className="w-full aspect-square object-cover rounded-lg border-2 border-green-300"
                        />
                        <span className="absolute top-2 left-2 bg-green-600 text-white text-xs px-2 py-1 rounded">
                          NEW
                        </span>
                        <button
                          type="button"
                          onClick={() => removeNewImage(index)}
                          className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-600"
                          title="Remove image"
                        >
                          ×
                        </button>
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
                {uploading ? 'Updating...' : 'Update Product'}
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

export default ProductEditPage
