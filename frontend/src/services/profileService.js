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
    try {
      const response = await api.post('/profiles/wishlist/', wishlistData)
      return response.data
    } catch (error) {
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




