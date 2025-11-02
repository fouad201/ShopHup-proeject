const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api'
const BACKEND_URL = API_URL.replace('/api', '') // Remove /api to get base URL

/**
 * Convert relative image path to full URL
 * @param {string} imagePath - Image path (can be relative or full URL)
 * @returns {string} Full image URL or placeholder
 */
export const getImageUrl = (imagePath) => {
  if (!imagePath) return '/placeholder-product.jpg'
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath // Already full URL
  }
  return `${BACKEND_URL}${imagePath}` // Prepend backend URL to relative path
}

/**
 * Get primary product image URL
 * @param {object} product - Product object
 * @returns {string} Primary image URL or placeholder
 */
export const getProductImageUrl = (product) => {
  if (!product) return '/placeholder-product.jpg'
  
  // Check for primary_image field (from ProductListSerializer)
  if (product.primary_image) {
    return getImageUrl(product.primary_image)
  }
  
  // Check for images array (from ProductDetailSerializer)
  if (product.images && Array.isArray(product.images) && product.images.length > 0) {
    const primaryImage = product.images.find(img => img.is_primary)
    if (primaryImage?.image) {
      return getImageUrl(primaryImage.image)
    }
    // Fallback to first image
    if (product.images[0]?.image) {
      return getImageUrl(product.images[0].image)
    }
  }
  
  return '/placeholder-product.jpg'
}

export default {
  getImageUrl,
  getProductImageUrl
}

