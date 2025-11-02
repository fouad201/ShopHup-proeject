import { createSlice, createAsyncThunk } from '@reduxjs/toolkit'
import productService from '../../services/productService'
import toast from 'react-hot-toast'

// Thunks
export const fetchProducts = createAsyncThunk(
  'products/fetchProducts',
  async (params, { rejectWithValue }) => {
    try {
      const data = await productService.getProducts(params)
      return data
    } catch (error) {
      return rejectWithValue(error.response?.data)
    }
  }
)

export const fetchProduct = createAsyncThunk(
  'products/fetchProduct',
  async (slug, { rejectWithValue }) => {
    try {
      const data = await productService.getProduct(slug)
      return data
    } catch (error) {
      return rejectWithValue(error.response?.data)
    }
  }
)

export const fetchFeaturedProducts = createAsyncThunk(
  'products/fetchFeatured',
  async (_, { rejectWithValue }) => {
    try {
      const data = await productService.getFeaturedProducts()
      return data
    } catch (error) {
      return rejectWithValue(error.response?.data)
    }
  }
)

export const fetchPopularProducts = createAsyncThunk(
  'products/fetchPopular',
  async (_, { rejectWithValue }) => {
    try {
      const data = await productService.getPopularProducts()
      return data
    } catch (error) {
      return rejectWithValue(error.response?.data)
    }
  }
)

export const fetchCategories = createAsyncThunk(
  'products/fetchCategories',
  async (_, { rejectWithValue }) => {
    try {
      const data = await productService.getCategories()
      return data
    } catch (error) {
      return rejectWithValue(error.response?.data)
    }
  }
)

export const fetchBrands = createAsyncThunk(
  'products/fetchBrands',
  async (_, { rejectWithValue }) => {
    try {
      const data = await productService.getBrands()
      return data
    } catch (error) {
      return rejectWithValue(error.response?.data)
    }
  }
)

export const createProduct = createAsyncThunk(
  'products/create',
  async (productData, { rejectWithValue }) => {
    try {
      const data = await productService.createProduct(productData)
      toast.success('Product created successfully!')
      return data
    } catch (error) {
      const errorMessage = error.response?.data?.message 
        || error.response?.data?.error 
        || Object.values(error.response?.data || {}).flat().join(', ')
        || 'Failed to create product'
      toast.error(errorMessage)
      console.error('❌ CREATE PRODUCT THUNK: Full error:', error.response?.data)
      return rejectWithValue(error.response?.data)
    }
  }
)

export const updateProduct = createAsyncThunk(
  'products/update',
  async ({ slug, productData }, { rejectWithValue }) => {
    try {
      const data = await productService.updateProduct(slug, productData)
      toast.success('Product updated successfully!')
      return data
    } catch (error) {
      toast.error('Failed to update product')
      return rejectWithValue(error.response?.data)
    }
  }
)

export const deleteProduct = createAsyncThunk(
  'products/delete',
  async (slug, { rejectWithValue }) => {
    try {
      await productService.deleteProduct(slug)
      toast.success('Product deleted successfully!')
      return slug
    } catch (error) {
      toast.error('Failed to delete product')
      return rejectWithValue(error.response?.data)
    }
  }
)

const initialState = {
  products: [],
  currentProduct: null,
  featuredProducts: [],
  popularProducts: [],
  categories: [],
  brands: [],
  loading: false,
  error: null,
  pagination: null,
}

const productSlice = createSlice({
  name: 'products',
  initialState,
  reducers: {
    clearCurrentProduct: (state) => {
      state.currentProduct = null
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch Products
      .addCase(fetchProducts.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchProducts.fulfilled, (state, action) => {
        state.loading = false
        // Handle different response structures
        if (Array.isArray(action.payload)) {
          state.products = action.payload
        } else if (action.payload?.products && Array.isArray(action.payload.products)) {
          state.products = action.payload.products
        } else if (action.payload?.results && Array.isArray(action.payload.results)) {
          state.products = action.payload.results
        } else {
          state.products = []
        }
        state.pagination = action.payload.pagination
      })
      .addCase(fetchProducts.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Fetch Product
      .addCase(fetchProduct.pending, (state) => {
        state.loading = true
      })
      .addCase(fetchProduct.fulfilled, (state, action) => {
        state.loading = false
        // Backend returns {success: true, product: {...}}, so extract the product
        state.currentProduct = action.payload.product || action.payload
      })
      .addCase(fetchProduct.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload
      })
      // Featured Products
      .addCase(fetchFeaturedProducts.fulfilled, (state, action) => {
        if (Array.isArray(action.payload)) {
          state.featuredProducts = action.payload
        } else if (action.payload?.products && Array.isArray(action.payload.products)) {
          state.featuredProducts = action.payload.products
        } else if (action.payload?.results && Array.isArray(action.payload.results)) {
          state.featuredProducts = action.payload.results
        } else {
          state.featuredProducts = []
        }
      })
      .addCase(fetchFeaturedProducts.rejected, (state) => {
        state.featuredProducts = []
      })
      // Popular Products
      .addCase(fetchPopularProducts.fulfilled, (state, action) => {
        if (Array.isArray(action.payload)) {
          state.popularProducts = action.payload
        } else if (action.payload?.products && Array.isArray(action.payload.products)) {
          state.popularProducts = action.payload.products
        } else if (action.payload?.results && Array.isArray(action.payload.results)) {
          state.popularProducts = action.payload.results
        } else {
          state.popularProducts = []
        }
      })
      .addCase(fetchPopularProducts.rejected, (state) => {
        state.popularProducts = []
      })
      // Categories
      .addCase(fetchCategories.fulfilled, (state, action) => {
        console.log('📂 PRODUCT SLICE: Categories fetched successfully:', action.payload)
        
        // Handle different response structures
        let categoriesArray = []
        if (Array.isArray(action.payload)) {
          // Direct array
          categoriesArray = action.payload
        } else if (action.payload?.categories && Array.isArray(action.payload.categories)) {
          // Wrapped in {success: true, categories: [...]}
          categoriesArray = action.payload.categories
        } else if (action.payload?.results && Array.isArray(action.payload.results)) {
          // Paginated response
          categoriesArray = action.payload.results
        }
        
        state.categories = categoriesArray
        console.log('📂 PRODUCT SLICE: ✅ Categories stored:', state.categories.length, 'items')
      })
      .addCase(fetchCategories.rejected, (state, action) => {
        console.error('❌ PRODUCT SLICE: Failed to fetch categories:', action.error)
        state.categories = []
      })
      // Brands
      .addCase(fetchBrands.fulfilled, (state, action) => {
        if (Array.isArray(action.payload)) {
          state.brands = action.payload
        } else if (action.payload?.brands && Array.isArray(action.payload.brands)) {
          state.brands = action.payload.brands
        } else if (action.payload?.results && Array.isArray(action.payload.results)) {
          state.brands = action.payload.results
        } else {
          state.brands = []
        }
      })
      .addCase(fetchBrands.rejected, (state) => {
        state.brands = []
      })
      // Delete Product
      .addCase(deleteProduct.fulfilled, (state, action) => {
        state.products = state.products.filter(p => p.slug !== action.payload)
      })
  },
})

export const { clearCurrentProduct } = productSlice.actions
export default productSlice.reducer

