import api from './api'

const productService = {
  // Get all products with filters
  getProducts: async (params = {}) => {
    const response = await api.get('/products/', { params })
    return response.data
  },

  // Get product by slug
  getProduct: async (slug) => {
    const response = await api.get(`/products/detail/${slug}/`)
    return response.data
  },

  // Get featured products
  getFeaturedProducts: async () => {
    const response = await api.get('/products/featured/')
    return response.data
  },

  // Get popular products
  getPopularProducts: async () => {
    const response = await api.get('/products/popular/')
    return response.data
  },

  // Get top rated products
  getTopRatedProducts: async () => {
    const response = await api.get('/products/top-rated/')
    return response.data
  },

  // Get categories
  getCategories: async () => {
    console.log('📂 PRODUCT SERVICE: Fetching categories...')
    const response = await api.get('/products/categories/')
    console.log('📂 PRODUCT SERVICE: Categories response:', response.data)
    console.log('📂 PRODUCT SERVICE: Categories count:', response.data?.length || response.data?.results?.length || 0)
    return response.data
  },

  // Get brands
  getBrands: async () => {
    console.log('🏷️ PRODUCT SERVICE: Fetching brands...')
    const response = await api.get('/products/brands/')
    console.log('🏷️ PRODUCT SERVICE: Brands response:', response.data)
    return response.data
  },

  // Get product reviews
  getProductReviews: async (slug) => {
    const response = await api.get(`/products/${slug}/reviews/`)
    return response.data
  },

  // Create review
  createReview: async (slug, reviewData) => {
    const response = await api.post(`/products/${slug}/reviews/create/`, reviewData)
    return response.data
  },

  // Seller: Get my products
  getMyProducts: async () => {
    console.log('📦 PRODUCT SERVICE: Fetching seller products...')
    const response = await api.get('/products/my-products/')
    console.log('📦 PRODUCT SERVICE: My products response:', response.data)
    console.log('📦 PRODUCT SERVICE: Products count:', response.data?.length || response.data?.products?.length || response.data?.results?.length || 0)
    return response.data
  },

  // Seller: Create product
  createProduct: async (productData) => {
    console.log('📦 CREATE PRODUCT: Sending data:', productData)
    try {
      const response = await api.post('/products/create/', productData)
      console.log('📦 CREATE PRODUCT: Success response:', response.data)
      return response.data
    } catch (error) {
      console.error('❌ CREATE PRODUCT: ========== CREATION FAILED ==========')
      console.error('❌ CREATE PRODUCT: Status:', error.response?.status)
      console.error('❌ CREATE PRODUCT: Error:', error.response?.data || error.message)
      console.error('❌ CREATE PRODUCT: Error details (stringified):', JSON.stringify(error.response?.data, null, 2))
      if (error.response?.data?.errors) {
        console.error('❌ CREATE PRODUCT: Validation errors:')
        Object.entries(error.response.data.errors).forEach(([field, messages]) => {
          console.error(`  - ${field}:`, messages)
        })
      }
      console.error('❌ CREATE PRODUCT: ===================================')
      throw error
    }
  },

  // Seller: Update product
  updateProduct: async (slug, productData) => {
    const response = await api.put(`/products/update/${slug}/`, productData)
    return response.data
  },

  // Seller: Upload product image
  uploadProductImage: async (slug, imageData) => {
    console.log('🖼️ UPLOAD IMAGE: Starting upload for product slug:', slug)
    console.log('🖼️ UPLOAD IMAGE: Image file:', imageData.image)
    console.log('🖼️ UPLOAD IMAGE: Image file name:', imageData.image?.name)
    console.log('🖼️ UPLOAD IMAGE: Image file size:', imageData.image?.size)
    console.log('🖼️ UPLOAD IMAGE: Image file type:', imageData.image?.type)
    
    try {
      const formData = new FormData()
      formData.append('image', imageData.image)
      formData.append('is_primary', imageData.is_primary || true)
      formData.append('alt_text', imageData.alt_text || '')
      
      console.log('🖼️ UPLOAD IMAGE: FormData entries:')
      for (let [key, value] of formData.entries()) {
        console.log(`  ${key}:`, value)
      }
      
      console.log('🖼️ UPLOAD IMAGE: Sending POST request to:', `/products/${slug}/images/upload/`)
      // Don't set Content-Type manually - let Axios set it with the correct boundary
      const response = await api.post(`/products/${slug}/images/upload/`, formData)
      console.log('🖼️ UPLOAD IMAGE: ✅ Success:', response.data)
      return response.data
    } catch (error) {
      console.error('❌ UPLOAD IMAGE: ========== UPLOAD FAILED ==========')
      console.error('❌ UPLOAD IMAGE: Status:', error.response?.status)
      console.error('❌ UPLOAD IMAGE: Status Text:', error.response?.statusText)
      console.error('❌ UPLOAD IMAGE: Error data:', error.response?.data)
      console.error('❌ UPLOAD IMAGE: Error data (stringified):', JSON.stringify(error.response?.data, null, 2))
      console.error('❌ UPLOAD IMAGE: Error message:', error.message)
      console.error('❌ UPLOAD IMAGE: Request URL:', error.config?.url)
      console.error('❌ UPLOAD IMAGE: Request method:', error.config?.method)
      console.error('❌ UPLOAD IMAGE: Request headers:', error.config?.headers)
      console.error('❌ UPLOAD IMAGE: Full error:', error)
      console.error('❌ UPLOAD IMAGE: ===================================')
      throw error
    }
  },

  // Seller: Delete product
  deleteProduct: async (slug) => {
    const response = await api.delete(`/products/delete/${slug}/`)
    return response.data
  },

  // Seller: Delete product image
  deleteProductImage: async (imageId) => {
    const response = await api.delete(`/products/images/${imageId}/delete/`)
    return response.data
  },
}

export default productService


