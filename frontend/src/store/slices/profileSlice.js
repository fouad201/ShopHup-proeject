import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import profileService from '../../services/profileService'
import toast from 'react-hot-toast'

// Thunks
export const fetchWishlist = createAsyncThunk(
  'profile/fetchWishlist',
  async (_, { rejectWithValue }) => {
    try {
      const data = await profileService.getWishlist()
      return data
    } catch (error) {
      return rejectWithValue(error.response?.data)
    }
  }
)

export const addToWishlist = createAsyncThunk(
  'profile/addToWishlist',
  async (productId, { rejectWithValue }) => {
    try {
      const data = await profileService.addToWishlist(productId)
      toast.success('Added to wishlist!')
      return data
    } catch (error) {
      toast.error('Failed to add to wishlist')
      return rejectWithValue(error.response?.data)
    }
  }
)

export const removeFromWishlist = createAsyncThunk(
  'profile/removeFromWishlist',
  async (itemId, { rejectWithValue }) => {
    try {
      await profileService.removeFromWishlist(itemId)
      toast.success('Removed from wishlist')
      return itemId
    } catch (error) {
      toast.error('Failed to remove from wishlist')
      return rejectWithValue(error.response?.data)
    }
  }
)

const initialState = {
  wishlist: [],
  loading: false,
  error: null,
}

const profileSlice = createSlice({
  name: 'profile',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch Wishlist
      .addCase(fetchWishlist.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.loading = false
        console.log('❤️ PROFILE SLICE: fetchWishlist.fulfilled payload:', action.payload)
        // Backend returns {success: true, wishlist: {items: [...]}}, so extract the items
        const wishlist = action.payload.wishlist || action.payload
        state.wishlist = wishlist.items || wishlist || []
        console.log('❤️ PROFILE SLICE: Wishlist items:', state.wishlist)
      })
      .addCase(fetchWishlist.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Add to Wishlist
      .addCase(addToWishlist.fulfilled, (state, action) => {
        console.log('❤️ PROFILE SLICE: addToWishlist.fulfilled payload:', action.payload)
        // Backend returns {success: true, item: {...}}, so extract the item
        const item = action.payload.item || action.payload
        if (item && !state.wishlist.find(w => w.id === item.id)) {
          state.wishlist.push(item)
        }
        console.log('❤️ PROFILE SLICE: Wishlist after add:', state.wishlist)
      })
      // Remove from Wishlist
      .addCase(removeFromWishlist.fulfilled, (state, action) => {
        state.wishlist = state.wishlist.filter(item => item.id !== action.payload)
      })
  },
})

export default profileSlice.reducer


