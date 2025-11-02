import api from './api'

const orderService = {
  // Checkout
  checkout: async (orderData) => {
    const response = await api.post('/orders/checkout/', orderData)
    return response.data
  },

  // Get user orders
  getOrders: async () => {
    const response = await api.get('/orders/orders/')
    return response.data
  },

  // Get order details
  getOrder: async (orderNumber) => {
    const response = await api.get(`/orders/orders/${orderNumber}/`)
    return response.data
  },

  // Get shipping addresses
  getShippingAddresses: async () => {
    const response = await api.get('/orders/shipping-addresses/')
    return response.data
  },

  // Create shipping address
  createShippingAddress: async (addressData) => {
    const response = await api.post('/orders/shipping-addresses/', addressData)
    return response.data
  },

  // Update shipping address
  updateShippingAddress: async (addressId, addressData) => {
    const response = await api.put(`/orders/shipping-addresses/${addressId}/`, addressData)
    return response.data
  },

  // Delete shipping address
  deleteShippingAddress: async (addressId) => {
    const response = await api.delete(`/orders/shipping-addresses/${addressId}/`)
    return response.data
  },

  // Seller: Get dashboard stats
  getSellerDashboard: async () => {
    const response = await api.get('/orders/seller/dashboard/')
    return response.data
  },

  // Seller: Get seller orders
  getSellerOrders: async () => {
    const response = await api.get('/orders/seller/orders/')
    return response.data
  },

  // Seller: Get seller order details
  getSellerOrder: async (orderNumber) => {
    const response = await api.get(`/orders/seller/orders/${orderNumber}/`)
    return response.data
  },

  // Seller: Update order status
  updateOrderStatus: async (orderNumber, statusData) => {
    const response = await api.put(`/orders/seller/orders/${orderNumber}/update-status/`, statusData)
    return response.data
  },

  // Seller: Update payment status
  updatePaymentStatus: async (orderNumber, paymentData) => {
    const response = await api.put(`/orders/seller/orders/${orderNumber}/update-payment/`, paymentData)
    return response.data
  },
}

export default orderService




