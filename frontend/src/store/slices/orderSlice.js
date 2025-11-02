import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import orderService from '../../services/orderService'
import toast from 'react-hot-toast'

// Thunks
export const checkout = createAsyncThunk(
  'orders/checkout',
  async (orderData, { rejectWithValue }) => {
    try {
      const data = await orderService.checkout(orderData)
      toast.success('Order placed successfully!')
      return data
    } catch (error) {
      toast.error('Checkout failed')
      return rejectWithValue(error.response?.data)
    }
  }
)

export const fetchOrders = createAsyncThunk(
  'orders/fetchOrders',
  async (_, { rejectWithValue }) => {
    try {
      const data = await orderService.getOrders()
      return data
    } catch (error) {
      return rejectWithValue(error.response?.data)
    }
  }
)

export const fetchOrder = createAsyncThunk(
  'orders/fetchOrder',
  async (orderNumber, { rejectWithValue }) => {
    try {
      const data = await orderService.getOrder(orderNumber)
      return data
    } catch (error) {
      return rejectWithValue(error.response?.data)
    }
  }
)

export const fetchShippingAddresses = createAsyncThunk(
  'orders/fetchShippingAddresses',
  async (_, { rejectWithValue }) => {
    try {
      const data = await orderService.getShippingAddresses()
      return data
    } catch (error) {
      return rejectWithValue(error.response?.data)
    }
  }
)

export const createShippingAddress = createAsyncThunk(
  'orders/createShippingAddress',
  async (addressData, { rejectWithValue }) => {
    try {
      const data = await orderService.createShippingAddress(addressData)
      toast.success('Address added successfully!')
      return data
    } catch (error) {
      toast.error('Failed to add address')
      return rejectWithValue(error.response?.data)
    }
  }
)

const initialState = {
  orders: [],
  currentOrder: null,
  shippingAddresses: [],
  loading: false,
  error: null,
}

const orderSlice = createSlice({
  name: 'orders',
  initialState,
  reducers: {
    clearCurrentOrder: (state) => {
      state.currentOrder = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Checkout
      .addCase(checkout.pending, (state) => {
        state.loading = true
      })
      .addCase(checkout.fulfilled, (state, action) => {
        state.loading = false
        state.currentOrder = action.payload.order || action.payload
      })
      .addCase(checkout.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Fetch Orders
      .addCase(fetchOrders.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchOrders.fulfilled, (state, action) => {
        state.loading = false
        state.orders = action.payload.orders || action.payload
      })
      .addCase(fetchOrders.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Fetch Order
      .addCase(fetchOrder.fulfilled, (state, action) => {
        state.currentOrder = action.payload.order || action.payload
      })
      // Fetch Shipping Addresses
      .addCase(fetchShippingAddresses.fulfilled, (state, action) => {
        state.shippingAddresses = action.payload
      })
      // Create Shipping Address
      .addCase(createShippingAddress.fulfilled, (state, action) => {
        const address = action.payload.address || action.payload
        if (state.shippingAddresses.addresses) {
          state.shippingAddresses.addresses.push(address)
        } else if (Array.isArray(state.shippingAddresses)) {
          state.shippingAddresses.push(address)
        } else {
          state.shippingAddresses = { addresses: [address] }
        }
      })
  },
})

export const { clearCurrentOrder } = orderSlice.actions
export default orderSlice.reducer




