import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { fetchCategories, fetchBrands } from '../../store/slices/productSlice'

const ProductFilter = ({ filters, onFilterChange }) => {
  const dispatch = useDispatch()
  const { categories, brands } = useSelector((state) => state.products)

  useEffect(() => {
    dispatch(fetchCategories())
    dispatch(fetchBrands())
  }, [dispatch])

  const priceRanges = [
    { label: 'All Prices', value: '' },
    { label: 'Under $25', value: '0-25' },
    { label: '$25 - $50', value: '25-50' },
    { label: '$50 - $100', value: '50-100' },
    { label: '$100 - $200', value: '100-200' },
    { label: 'Over $200', value: '200-9999' },
  ]

  const sortOptions = [
    { label: 'Newest', value: '-created_at' },
    { label: 'Price: Low to High', value: 'price' },
    { label: 'Price: High to Low', value: '-price' },
    { label: 'Top Rated', value: '-average_rating' },
  ]

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <h3 className="text-lg font-semibold mb-4">Filters</h3>

      {/* Categories */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-900 mb-3">Category</h4>
        <div className="space-y-2">
          <label className="flex items-center">
            <input
              type="radio"
              name="category"
              value=""
              checked={!filters.category}
              onChange={(e) => onFilterChange('category', e.target.value)}
              className="mr-2"
            />
            <span className="text-sm text-gray-700">All Categories</span>
          </label>
          {Array.isArray(categories) && categories.length > 0 ? (
            categories.map((category) => (
              <label key={category.id} className="flex items-center">
                <input
                  type="radio"
                  name="category"
                  value={category.slug}
                  checked={filters.category === category.slug}
                  onChange={(e) => onFilterChange('category', e.target.value)}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700">{category.name}</span>
              </label>
            ))
          ) : (
            <p className="text-sm text-gray-500">No categories available</p>
          )}
        </div>
      </div>

      {/* Brands */}
      {brands.length > 0 && (
        <div className="mb-6">
          <h4 className="font-medium text-gray-900 mb-3">Brand</h4>
          <div className="space-y-2">
            <label className="flex items-center">
              <input
                type="radio"
                name="brand"
                value=""
                checked={!filters.brand}
                onChange={(e) => onFilterChange('brand', e.target.value)}
                className="mr-2"
              />
              <span className="text-sm text-gray-700">All Brands</span>
            </label>
            {brands.map((brand) => (
              <label key={brand.id} className="flex items-center">
                <input
                  type="radio"
                  name="brand"
                  value={brand.slug}
                  checked={filters.brand === brand.slug}
                  onChange={(e) => onFilterChange('brand', e.target.value)}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700">{brand.name}</span>
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Price Range */}
      <div className="mb-6">
        <h4 className="font-medium text-gray-900 mb-3">Price Range</h4>
        <div className="space-y-2">
          {priceRanges.map((range) => (
            <label key={range.value} className="flex items-center">
              <input
                type="radio"
                name="price"
                value={range.value}
                checked={filters.price === range.value}
                onChange={(e) => onFilterChange('price', e.target.value)}
                className="mr-2"
              />
              <span className="text-sm text-gray-700">{range.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Sort By */}
      <div>
        <h4 className="font-medium text-gray-900 mb-3">Sort By</h4>
        <select
          value={filters.ordering || ''}
          onChange={(e) => onFilterChange('ordering', e.target.value)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
        >
          {sortOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  )
}

export default ProductFilter


