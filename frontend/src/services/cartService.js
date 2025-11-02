import api from './api'

const cartService = {
  // Get cart
  getCart: async () => {
    const response = await api.get('/orders/cart/')
    return response.data
  },

  // Add item to cart
  addToCart: async (itemData) => {
    const response = await api.post('/orders/cart/add/', itemData)
    return response.data
  },

  // Update cart item
  updateCartItem: async (itemId, quantity) => {
    const response = await api.put(`/orders/cart/update/${itemId}/`, { quantity })
    return response.data
  },

  // Remove cart item
  removeCartItem: async (itemId) => {
    const response = await api.delete(`/orders/cart/remove/${itemId}/`)
    return response.data
  },

  // Clear cart
  clearCart: async () => {
    const response = await api.delete('/orders/cart/clear/')
    return response.data
  },
}

export default cartService




