import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useSearchParams } from 'react-router-dom'
import { fetchProducts } from '../store/slices/productSlice'
import ProductCard from '../components/products/ProductCard'
import ProductFilter from '../components/products/ProductFilter'
import SearchBar from '../components/common/SearchBar'
import Loading from '../components/common/Loading'

const ProductsPage = () => {
  const dispatch = useDispatch()
  const [searchParams, setSearchParams] = useSearchParams()
  const { products, loading } = useSelector((state) => state.products)

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    brand: searchParams.get('brand') || '',
    price: searchParams.get('price') || '',
    ordering: searchParams.get('ordering') || '-created_at',
  })

  useEffect(() => {
    const params = {}
    Object.keys(filters).forEach((key) => {
      if (filters[key]) {
        params[key] = filters[key]
      }
    })
    dispatch(fetchProducts(params))
  }, [filters, dispatch])

  const handleFilterChange = (key, value) => {
    const newFilters = { ...filters, [key]: value }
    setFilters(newFilters)
    
    // Update URL params
    const newSearchParams = new URLSearchParams()
    Object.keys(newFilters).forEach((k) => {
      if (newFilters[k]) {
        newSearchParams.set(k, newFilters[k])
      }
    })
    setSearchParams(newSearchParams)
  }

  const handleSearch = (query) => {
    handleFilterChange('search', query)
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-4">All Products</h1>
          <div className="max-w-2xl">
            <SearchBar onSearch={handleSearch} />
          </div>
        </div>

        {/* Content */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <aside className="lg:col-span-1">
            <ProductFilter filters={filters} onFilterChange={handleFilterChange} />
          </aside>

          {/* Products Grid */}
          <main className="lg:col-span-3">
            {loading ? (
              <div className="flex justify-center py-12">
                <Loading size="lg" />
              </div>
            ) : products.length > 0 ? (
              <>
                <div className="mb-4 text-gray-600">
                  Showing {products.length} products
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {Array.isArray(products) && products.length > 0 ? (
                    products.map((product) => (
                      <ProductCard key={product.id} product={product} />
                    ))
                  ) : (
                    !loading && (
                      <div className="col-span-full text-center py-12">
                        <p className="text-gray-500">No products found</p>
                      </div>
                    )
                  )}
                </div>
              </>
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-600 text-lg">No products found</p>
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  )
}

export default ProductsPage



