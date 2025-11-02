import api from './api'

const profileService = {
  // Get user profile
  getUserProfile: async () => {
    const response = await api.get('/profiles/user_profile/')
    return response.data
  },

  // Get wishlist
  getWishlist: async () => {
    const response = await api.get('/profiles/wishlist/')
    return response.data
  },

  // Add to wishlist
  addToWishlist: async (wishlistData) => {
    console.log('❤️ PROFILE SERVICE: Adding to wishlist with data:', wishlistData)
    try {
      const response = await api.post('/profiles/wishlist/', wishlistData)
      console.log('❤️ PROFILE SERVICE: Response:', response.data)
      return response.data
    } catch (error) {
      console.error('❤️ PROFILE SERVICE: Full Error:', error)
      console.error('❤️ PROFILE SERVICE: Error Status:', error.response?.status)
      console.error('❤️ PROFILE SERVICE: Error Data:', error.response?.data)
      console.error('❤️ PROFILE SERVICE: Error Message:', error.message)
      throw error
    }
  },

  // Remove from wishlist
  removeFromWishlist: async (itemId) => {
    const response = await api.delete(`/profiles/wishlist/remove/${itemId}/`)
    return response.data
  },
}

export default profileService




