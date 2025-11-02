import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { fetchFeaturedProducts, fetchPopularProducts, fetchCategories } from '../store/slices/productSlice'
import ProductCard from '../components/products/ProductCard'
import Loading from '../components/common/Loading'
import ProductSlider from '../components/home/ProductSlider'
import { FiArrowRight, FiShoppingBag, FiTruck, FiShield } from 'react-icons/fi'
import { 
  FaCar, 
  FaBook, 
  FaTshirt, 
  FaLaptop, 
  FaUtensils, 
  FaHeartbeat,
  FaHome,
  FaTv,
  FaMobileAlt,
  FaCamera,
  FaGamepad,
  FaMusic
} from 'react-icons/fa'

const HomePage = () => {
  const dispatch = useDispatch()
  const { featuredProducts, popularProducts, categories, loading } = useSelector((state) => state.products)

  useEffect(() => {
    console.log('🏠 HOME: Fetching products and categories...')
    dispatch(fetchFeaturedProducts())
    dispatch(fetchPopularProducts())
    dispatch(fetchCategories())
  }, [dispatch])

  // Log categories when they change
  useEffect(() => {
    console.log('🏠 HOME: Categories updated:', {
      count: categories?.length || 0,
      categories: categories
    })
  }, [categories])

  // Map category names to icons
  const getCategoryIcon = (categoryName) => {
    const name = categoryName.toLowerCase()
    
    if (name.includes('automotive') || name.includes('car')) {
      return <FaCar className="text-5xl text-primary-600" />
    } else if (name.includes('book')) {
      return <FaBook className="text-5xl text-primary-600" />
    } else if (name.includes('clothing') || name.includes('fashion') || name.includes('apparel')) {
      return <FaTshirt className="text-5xl text-primary-600" />
    } else if (name.includes('electronic') || name.includes('computer') || name.includes('laptop')) {
      return <FaLaptop className="text-5xl text-primary-600" />
    } else if (name.includes('food') || name.includes('beverage') || name.includes('grocery')) {
      return <FaUtensils className="text-5xl text-primary-600" />
    } else if (name.includes('health') || name.includes('beauty') || name.includes('wellness')) {
      return <FaHeartbeat className="text-5xl text-primary-600" />
    } else if (name.includes('home') || name.includes('furniture') || name.includes('decor')) {
      return <FaHome className="text-5xl text-primary-600" />
    } else if (name.includes('tv') || name.includes('television')) {
      return <FaTv className="text-5xl text-primary-600" />
    } else if (name.includes('phone') || name.includes('mobile')) {
      return <FaMobileAlt className="text-5xl text-primary-600" />
    } else if (name.includes('camera') || name.includes('photo')) {
      return <FaCamera className="text-5xl text-primary-600" />
    } else if (name.includes('game') || name.includes('gaming')) {
      return <FaGamepad className="text-5xl text-primary-600" />
    } else if (name.includes('music') || name.includes('audio')) {
      return <FaMusic className="text-5xl text-primary-600" />
    } else {
      return <FiShoppingBag className="text-5xl text-primary-600" />
    }
  }

  return (
    <div className="min-h-screen">
      {/* Hero Product Slider */}
      <ProductSlider products={featuredProducts} />

      {/* Features */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="flex items-center space-x-4">
              <div className="bg-primary-100 p-4 rounded-full">
                <FiShoppingBag className="text-primary-600" size={28} />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Quality Products</h3>
                <p className="text-gray-600">Curated selection of premium items</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="bg-primary-100 p-4 rounded-full">
                <FiTruck className="text-primary-600" size={28} />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Fast Shipping</h3>
                <p className="text-gray-600">Quick delivery to your doorstep</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="bg-primary-100 p-4 rounded-full">
                <FiShield className="text-primary-600" size={28} />
              </div>
              <div>
                <h3 className="font-semibold text-lg">Secure Payment</h3>
                <p className="text-gray-600">Safe and secure transactions</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      {Array.isArray(categories) && categories.length > 0 && (
        <section className="py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-3xl font-bold mb-8">Shop by Category</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
              {categories.slice(0, 6).map((category) => (
                <Link
                  key={category.id}
                  to={`/products?category=${category.slug}`}
                  className="bg-white border border-gray-200 rounded-lg p-6 text-center hover:shadow-lg hover:border-primary-300 transition-all group"
                >
                  <div className="mb-3 flex justify-center transform group-hover:scale-110 transition-transform">
                    {getCategoryIcon(category.name)}
                  </div>
                  <h3 className="font-medium text-gray-900">{category.name}</h3>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Featured Products */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold">Featured Products</h2>
            <Link
              to="/products?featured=true"
              className="text-primary-600 hover:text-primary-700 font-medium flex items-center"
            >
              View All
              <FiArrowRight className="ml-1" />
            </Link>
          </div>

          {loading ? (
            <Loading size="lg" />
          ) : Array.isArray(featuredProducts) && featuredProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {featuredProducts.slice(0, 8).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>No featured products available</p>
            </div>
          )}
        </div>
      </section>

      {/* Popular Products */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-3xl font-bold">Popular Products</h2>
            <Link
              to="/products"
              className="text-primary-600 hover:text-primary-700 font-medium flex items-center"
            >
              View All
              <FiArrowRight className="ml-1" />
            </Link>
          </div>

          {loading ? (
            <Loading size="lg" />
          ) : Array.isArray(popularProducts) && popularProducts.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {popularProducts.slice(0, 8).map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              <p>No popular products available</p>
            </div>
          )}
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold mb-4">Want to Sell on ShopHub?</h2>
          <p className="text-xl mb-8 text-primary-100">
            Join thousands of sellers and grow your business
          </p>
          <Link
            to="/register"
            className="inline-block bg-white text-primary-600 font-semibold px-8 py-3 rounded-lg hover:bg-gray-100 transition-colors"
          >
            Start Selling
          </Link>
        </div>
      </section>
    </div>
  )
}

export default HomePage

