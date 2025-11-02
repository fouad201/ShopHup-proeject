import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import orderService from '../../services/orderService'
import productService from '../../services/productService'
import Card from '../../components/common/Card'
import Loading from '../../components/common/Loading'
import { FiDollarSign, FiPackage, FiShoppingBag, FiTrendingUp } from 'react-icons/fi'

const SellerDashboard = () => {
  const [stats, setStats] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const [dashboardResponse, myProductsResponse] = await Promise.all([
          orderService.getSellerDashboard(),
          productService.getMyProducts(),
        ])
        
        console.log('📊 Dashboard Response:', dashboardResponse)
        console.log('📦 Products Response:', myProductsResponse)
        
        // Extract dashboard data (backend returns { success: true, dashboard: {...} })
        const dashboardData = dashboardResponse.dashboard || dashboardResponse
        
        // Extract products array (handle different response structures)
        let productsArray = []
        if (Array.isArray(myProductsResponse)) {
          productsArray = myProductsResponse
        } else if (myProductsResponse?.products) {
          productsArray = myProductsResponse.products
        } else if (myProductsResponse?.results) {
          productsArray = myProductsResponse.results
        }
        
        console.log('📊 Dashboard Data:', dashboardData)
        console.log('📦 Products Count:', productsArray.length)
        
        setStats({
          total_sales: dashboardData.total_sales || 0,
          total_orders: dashboardData.total_orders || 0,
          pending_orders: dashboardData.pending_orders || 0,
          processing_orders: dashboardData.processing_orders || 0,
          shipped_orders: dashboardData.shipped_orders || 0,
          delivered_orders: dashboardData.delivered_orders || 0,
          total_products: productsArray.length || 0,
        })
      } catch (error) {
        console.error('❌ Failed to fetch dashboard data:', error)
        console.error('❌ Error details:', error.response?.data)
        console.error('❌ Error status:', error.response?.status)
        
        // Check if it's a permission error
        if (error.response?.status === 403) {
          console.error('🚫 Permission denied - User is not a seller')
        }
        
        // Set default values on error
        setStats({
          total_sales: 0,
          total_orders: 0,
          pending_orders: 0,
          total_products: 0,
        })
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2">Seller Dashboard</h1>
          <p className="text-gray-600">Manage your products and track your sales</p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Revenue</p>
                <p className="text-2xl font-bold">
                  ${stats?.total_sales ? parseFloat(stats.total_sales).toFixed(2) : '0.00'}
                </p>
              </div>
              <div className="bg-green-100 p-3 rounded-full">
                <FiDollarSign className="text-green-600" size={24} />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Total Orders</p>
                <p className="text-2xl font-bold">{stats?.total_orders || 0}</p>
              </div>
              <div className="bg-blue-100 p-3 rounded-full">
                <FiShoppingBag className="text-blue-600" size={24} />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Products Listed</p>
                <p className="text-2xl font-bold">{stats?.total_products || 0}</p>
              </div>
              <div className="bg-purple-100 p-3 rounded-full">
                <FiPackage className="text-purple-600" size={24} />
              </div>
            </div>
          </Card>

          <Card>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 mb-1">Pending Orders</p>
                <p className="text-2xl font-bold">{stats?.pending_orders || 0}</p>
              </div>
              <div className="bg-orange-100 p-3 rounded-full">
                <FiTrendingUp className="text-orange-600" size={24} />
              </div>
            </div>
          </Card>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">
          <Card hover>
            <h3 className="text-lg font-semibold mb-2">Manage Products</h3>
            <p className="text-gray-600 text-sm mb-4">
              View, edit, or delete your product listings
            </p>
            <Link
              to="/seller/products"
              className="text-primary-600 hover:text-primary-700 font-medium"
            >
              Go to Products →
            </Link>
          </Card>

          <Card hover>
            <h3 className="text-lg font-semibold mb-2">Add New Product</h3>
            <p className="text-gray-600 text-sm mb-4">
              List a new product to start selling
            </p>
            <Link
              to="/seller/products/create"
              className="text-primary-600 hover:text-primary-700 font-medium"
            >
              Add Product →
            </Link>
          </Card>

          <Card hover>
            <h3 className="text-lg font-semibold mb-2">View Orders</h3>
            <p className="text-gray-600 text-sm mb-4">
              Manage and fulfill customer orders
            </p>
            <Link
              to="/seller/orders"
              className="text-primary-600 hover:text-primary-700 font-medium"
            >
              View Orders →
            </Link>
          </Card>
        </div>

        {/* Recent Activity */}
        <Card>
          <h2 className="text-xl font-semibold mb-4">Getting Started</h2>
          <div className="space-y-4">
            <div className="flex items-start">
              <div className="bg-primary-100 rounded-full p-2 mr-4 mt-1">
                <FiPackage className="text-primary-600" />
              </div>
              <div>
                <h4 className="font-medium">List Your First Product</h4>
                <p className="text-sm text-gray-600">
                  Add product details, images, and pricing to start selling
                </p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="bg-primary-100 rounded-full p-2 mr-4 mt-1">
                <FiShoppingBag className="text-primary-600" />
              </div>
              <div>
                <h4 className="font-medium">Manage Orders</h4>
                <p className="text-sm text-gray-600">
                  Keep track of customer orders and update their status
                </p>
              </div>
            </div>
            <div className="flex items-start">
              <div className="bg-primary-100 rounded-full p-2 mr-4 mt-1">
                <FiTrendingUp className="text-primary-600" />
              </div>
              <div>
                <h4 className="font-medium">Grow Your Business</h4>
                <p className="text-sm text-gray-600">
                  Use analytics to understand your customers and increase sales
                </p>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </div>
  )
}

export default SellerDashboard




