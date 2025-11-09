import api, { publicApi } from './api'

const authService = {
  // Register new user
  register: async (userData) => {
    const response = await publicApi.post('/accounts/register/', userData)
    return response.data
  },

  // Register seller
  registerSeller: async (userData) => {
    const response = await publicApi.post('/accounts/register_seller/', userData)
    return response.data
  },

  // Login
  login: async (credentials) => {
    const response = await publicApi.post('/accounts/login/', credentials)
    
    // Backend returns tokens nested in a 'tokens' object
    const tokens = response.data.tokens || response.data
    const accessToken = tokens.access
    const refreshToken = tokens.refresh
    
    if (accessToken) {
      localStorage.setItem('accessToken', accessToken)
      localStorage.setItem('refreshToken', refreshToken)
    }
    return response.data
  },

  // Logout
  logout: async () => {
    const response = await api.post('/accounts/logout/')
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')
    return response.data
  },

  // Get user profile
  getProfile: async () => {
    const response = await api.get('/accounts/profile/')
    
    // Check if user data is nested (similar to tokens issue)
    if (response.data.user) {
      return response.data.user
    }
    
    return response.data
  },

  // Update profile
  updateProfile: async (profileData) => {
    const response = await api.put('/accounts/profile_update/', profileData)
    
    // Check if updated user data is nested (similar to other endpoints)
    if (response.data.user) {
      return response.data.user
    }
    
    return response.data
  },

  // Change password
  changePassword: async (passwordData) => {
    const response = await api.post('/accounts/change_password/', passwordData)
    return response.data
  },

  // Become seller
  becomeSeller: async () => {
    const response = await api.post('/accounts/become_seller/')
    return response.data
  },

  // Delete account
  deleteAccount: async () => {
    const response = await api.delete('/accounts/delete_account/')
    return response.data
  },

  // Request password reset (forgot password)
  requestPasswordReset: async (email) => {
    const response = await publicApi.post('/accounts/password_reset/', { email })
    return response.data
  },

  // Confirm password reset with token
  confirmPasswordReset: async (token, passwordData) => {
    const response = await publicApi.post(`/accounts/password-reset-confirm/${token}/`, passwordData)
    return response.data
  },

  // Activate account
  activateAccount: async (token) => {
    const response = await publicApi.get(`/accounts/activate/${token}/`)
    return response.data
  },

  // Resend activation email
  resendActivation: async (email) => {
    const response = await publicApi.post('/accounts/resend_activation/', { email })
    return response.data
  },
}

export default authService

