import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import cartService from '../../services/cartService'
import toast from 'react-hot-toast'

// Thunks
export const fetchCart = createAsyncThunk(
  'cart/fetchCart',
  async (_, { rejectWithValue }) => {
    try {
      const data = await cartService.getCart()
      return data
    } catch (error) {
      return rejectWithValue(error.response?.data)
    }
  }
)

export const addToCart = createAsyncThunk(
  'cart/addToCart',
  async (itemData, { rejectWithValue }) => {
    try {
      const data = await cartService.addToCart(itemData)
      toast.success('Added to cart!')
      return data
    } catch (error) {
      toast.error('Failed to add to cart')
      return rejectWithValue(error.response?.data)
    }
  }
)

export const updateCartItem = createAsyncThunk(
  'cart/updateCartItem',
  async ({ itemId, quantity }, { rejectWithValue }) => {
    try {
      const data = await cartService.updateCartItem(itemId, quantity)
      return data
    } catch (error) {
      toast.error('Failed to update cart')
      return rejectWithValue(error.response?.data)
    }
  }
)

export const removeFromCart = createAsyncThunk(
  'cart/removeFromCart',
  async (itemId, { rejectWithValue }) => {
    try {
      const data = await cartService.removeCartItem(itemId)
      toast.success('Item removed from cart')
      return data  // Return the full response with updated cart
    } catch (error) {
      toast.error('Failed to remove item')
      return rejectWithValue(error.response?.data)
    }
  }
)

export const clearCart = createAsyncThunk(
  'cart/clearCart',
  async (_, { rejectWithValue }) => {
    try {
      await cartService.clearCart()
      toast.success('Cart cleared')
      return true
    } catch (error) {
      return rejectWithValue(error.response?.data)
    }
  }
)

const initialState = {
  items: [],
  cart: null,
  totalAmount: 0,
  totalItems: 0,
  loading: false,
  error: null,
}

const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      // Fetch Cart
      .addCase(fetchCart.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.loading = false
        const cart = action.payload.cart || action.payload
        state.items = cart.items || []
        // Convert string to number (backend returns DecimalField as string)
        state.totalAmount = parseFloat(cart.total_price || cart.subtotal) || 0
        state.totalItems = cart.total_items || cart.items?.length || 0
        state.cart = cart
      })
      .addCase(fetchCart.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Add to Cart
      .addCase(addToCart.fulfilled, (state, action) => {
        const cart = action.payload.cart || action.payload
        state.items = cart.items || []
        state.totalAmount = parseFloat(cart.total_price || cart.subtotal) || 0
        state.totalItems = cart.total_items || cart.items?.length || 0
        state.cart = cart
      })
      // Update Cart Item
      .addCase(updateCartItem.fulfilled, (state, action) => {
        const cart = action.payload.cart || action.payload
        state.items = cart.items || []
        state.totalAmount = parseFloat(cart.total_price || cart.subtotal) || 0
        state.totalItems = cart.total_items || cart.items?.length || 0
        state.cart = cart
      })
      // Remove from Cart
      .addCase(removeFromCart.fulfilled, (state, action) => {
        // Backend returns updated cart after removal
        const cart = action.payload.cart || action.payload
        state.items = cart.items || []
        state.totalAmount = parseFloat(cart.total_price || cart.subtotal) || 0
        state.totalItems = cart.total_items || cart.items?.length || 0
        state.cart = cart
      })
      // Clear Cart
      .addCase(clearCart.fulfilled, (state) => {
        state.items = []
        state.cart = null
        state.totalAmount = 0
        state.totalItems = 0
      })
  },
})

export default cartSlice.reducer




