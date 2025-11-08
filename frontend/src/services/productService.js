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
    const response = await api.get('/products/categories/')
    return response.data
  },

  // Get brands
  getBrands: async () => {
    const response = await api.get('/products/brands/')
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
    const response = await api.get('/products/my-products/')
    return response.data
  },

  // Seller: Create product
  createProduct: async (productData) => {
    try {
      const response = await api.post('/products/create/', productData)
      return response.data
    } catch (error) {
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
    try {
      const formData = new FormData()
      formData.append('image', imageData.image)
      formData.append('is_primary', imageData.is_primary || true)
      formData.append('alt_text', imageData.alt_text || '')
      
      // Don't set Content-Type manually - let Axios set it with the correct boundary
      const response = await api.post(`/products/${slug}/images/upload/`, formData)
      return response.data
    } catch (error) {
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


