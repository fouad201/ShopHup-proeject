import api from './api'

const authService = {
  // Register new user
  register: async (userData) => {
    const response = await api.post('/accounts/register/', userData)
    return response.data
  },

  // Register seller
  registerSeller: async (userData) => {
    const response = await api.post('/accounts/register_seller/', userData)
    return response.data
  },

  // Login
  login: async (credentials) => {
    console.log('🔐 LOGIN: Sending request to /accounts/login/')
    const response = await api.post('/accounts/login/', credentials)
    console.log('🔐 LOGIN: Response received:', response)
    console.log('🔐 LOGIN: Response.data:', response.data)
    
    // Backend returns tokens nested in a 'tokens' object
    const tokens = response.data.tokens || response.data
    const accessToken = tokens.access
    const refreshToken = tokens.refresh
    
    console.log('🔐 LOGIN: Has access token?', !!accessToken)
    
    if (accessToken) {
      console.log('✅ LOGIN: Saving tokens to localStorage')
      localStorage.setItem('accessToken', accessToken)
      localStorage.setItem('refreshToken', refreshToken)
      console.log('✅ LOGIN: Tokens saved successfully!')
      console.log('✅ LOGIN: Token preview:', accessToken.substring(0, 40) + '...')
      console.log('✅ LOGIN: Verifying storage...')
      console.log('✅ LOGIN: Token in storage?', !!localStorage.getItem('accessToken'))
    } else {
      console.error('❌ LOGIN: No access token in response!')
      console.error('❌ LOGIN: Response.data keys:', Object.keys(response.data))
      console.error('❌ LOGIN: Full response.data:', response.data)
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
    console.log('👤 AUTH SERVICE: Fetching user profile...')
    const response = await api.get('/accounts/profile/')
    console.log('👤 AUTH SERVICE: Profile response:', response)
    console.log('👤 AUTH SERVICE: Response.data:', response.data)
    console.log('👤 AUTH SERVICE: Response.data keys:', Object.keys(response.data))
    
    // Check if user data is nested (similar to tokens issue)
    if (response.data.user) {
      console.log('✅ AUTH SERVICE: User data is nested, extracting...')
      return response.data.user
    }
    
    console.log('✅ AUTH SERVICE: Returning response.data directly')
    return response.data
  },

  // Update profile
  updateProfile: async (profileData) => {
    console.log('📝 AUTH SERVICE: Updating profile with:', profileData)
    const response = await api.put('/accounts/profile_update/', profileData)
    console.log('📝 AUTH SERVICE: Update response:', response.data)
    console.log('📝 AUTH SERVICE: Response keys:', Object.keys(response.data))
    
    // Check if updated user data is nested (similar to other endpoints)
    if (response.data.user) {
      console.log('✅ AUTH SERVICE: Updated user data is nested, extracting...')
      return response.data.user
    }
    
    console.log('✅ AUTH SERVICE: Returning updated data directly')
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
}

export default authService

