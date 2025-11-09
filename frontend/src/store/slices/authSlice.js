import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import authService from '../../services/authService'
import toast from 'react-hot-toast'

// Thunks
export const register = createAsyncThunk(
  'auth/register',
  async (userData, { rejectWithValue }) => {
    try {
      const data = await authService.register(userData)
      toast.success('Registration successful! Please check your email to activate your account.')
      return data
    } catch (error) {
      const message = error.response?.data?.message 
        || error.response?.data?.error
        || error.response?.data?.detail
        || Object.values(error.response?.data?.errors || {}).flat().join(', ')
        || Object.values(error.response?.data || {}).flat().join(', ')
        || 'Registration failed'
      
      toast.error(message)
      return rejectWithValue(error.response?.data || message)
    }
  }
)

export const login = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue, dispatch }) => {
    try {
      const data = await authService.login(credentials)
      
      // After successful login, load the user profile
      await dispatch(loadUser())
      
      toast.success('Login successful!')
      return data
    } catch (error) {
      const message = error.response?.data?.message || error.response?.data?.detail || 'Login failed'
      toast.error(message)
      return rejectWithValue(message)
    }
  }
)

export const logout = createAsyncThunk('auth/logout', async () => {
  await authService.logout()
  toast.success('Logged out successfully')
})

export const loadUser = createAsyncThunk(
  'auth/loadUser',
  async (_, { rejectWithValue }) => {
    try {
      const token = localStorage.getItem('accessToken')
      if (!token) {
        return rejectWithValue('No token found')
      }
      const data = await authService.getProfile()
      return data
    } catch (error) {
      return rejectWithValue(error.response?.data)
    }
  }
)

export const updateProfile = createAsyncThunk(
  'auth/updateProfile',
  async (profileData, { rejectWithValue }) => {
    try {
      const data = await authService.updateProfile(profileData)
      toast.success('Profile updated successfully!')
      return data
    } catch (error) {
      const message = error.response?.data?.message || 'Update failed'
      toast.error(message)
      return rejectWithValue(message)
    }
  }
)

export const becomeSeller = createAsyncThunk(
  'auth/becomeSeller',
  async (_, { rejectWithValue, dispatch }) => {
    try {
      const data = await authService.becomeSeller()
      toast.success('You are now a seller!')
      // Reload user data to get updated is_seller status
      await dispatch(loadUser())
      return data
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to become seller'
      toast.error(message)
      return rejectWithValue(message)
    }
  }
)

const initialState = {
  user: null,
  isAuthenticated: false,
  loading: false,
  error: null,
}

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearError: (state) => {
      state.error = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Register
      .addCase(register.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(register.fulfilled, (state) => {
        state.loading = false
      })
      .addCase(register.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Login
      .addCase(login.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(login.fulfilled, (state) => {
        state.loading = false
        state.isAuthenticated = true
        // User data will be set by loadUser action
      })
      .addCase(login.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
        state.isAuthenticated = false
      })
      // Logout
      .addCase(logout.fulfilled, (state) => {
        state.user = null
        state.isAuthenticated = false
      })
      // Load User
      .addCase(loadUser.pending, (state) => {
        state.loading = true
      })
      .addCase(loadUser.fulfilled, (state, action) => {
        state.loading = false
        state.isAuthenticated = true
        state.user = action.payload
      })
      .addCase(loadUser.rejected, (state, action) => {
        state.loading = false
        const token = localStorage.getItem('accessToken')
        
        // Only clear everything if we got a 401 or explicit auth failure
        // Don't clear if it's just a network error
        if (token && action.payload?.status === 401) {
          localStorage.removeItem('accessToken')
          localStorage.removeItem('refreshToken')
          state.isAuthenticated = false
          state.user = null
        } else if (!token) {
          state.isAuthenticated = false
        }
        // Otherwise keep auth state - might be temporary network error
      })
      // Update Profile
      .addCase(updateProfile.pending, (state) => {
        state.loading = true
      })
      .addCase(updateProfile.fulfilled, (state, action) => {
        state.loading = false
        state.user = action.payload
      })
      .addCase(updateProfile.rejected, (state) => {
        state.loading = false
      })
      // Become Seller
      .addCase(becomeSeller.fulfilled, (state, action) => {
        state.user = action.payload
      })
  },
})

export const { clearError } = authSlice.actions
export default authSlice.reducer

