import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import productService from '../../services/productService'
import Button from '../../components/common/Button'
import Loading from '../../components/common/Loading'
import { FiEdit, FiTrash2, FiPlus, FiPackage } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { getProductImageUrl } from '../../utils/imageHelper'

const SellerProducts = () => {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchProducts()
  }, [])

  const fetchProducts = async () => {
    try {
      const data = await productService.getMyProducts()
      console.log('📦 SELLER PRODUCTS: API response:', data)
      
      // Handle different response structures
      let productsArray = []
      if (Array.isArray(data)) {
        productsArray = data
      } else if (data?.products && Array.isArray(data.products)) {
        productsArray = data.products
      } else if (data?.results && Array.isArray(data.results)) {
        productsArray = data.results
      }
      
      console.log('📦 SELLER PRODUCTS: Setting products:', productsArray.length, 'items')
      if (productsArray.length > 0) {
        console.log('📦 SELLER PRODUCTS: First product structure:', productsArray[0])
        console.log('📦 SELLER PRODUCTS: First product keys:', Object.keys(productsArray[0]))
        console.log('📦 SELLER PRODUCTS: primary_image value:', productsArray[0].primary_image)
        console.log('📦 SELLER PRODUCTS: primary_image type:', typeof productsArray[0].primary_image)
      }
      setProducts(productsArray)
    } catch (error) {
      console.error('❌ SELLER PRODUCTS: Error fetching products:', error)
      toast.error('Failed to fetch products')
      setProducts([]) // Ensure it's always an array
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (slug) => {
    if (window.confirm('Are you sure you want to delete this product?')) {
      try {
        await productService.deleteProduct(slug)
        toast.success('Product deleted successfully')
        fetchProducts()
      } catch (error) {
        toast.error('Failed to delete product')
      }
    }
  }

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
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold">My Products</h1>
          <Link to="/seller/products/create">
            <Button className="flex items-center">
              <FiPlus className="mr-2" />
              Add Product
            </Button>
          </Link>
        </div>

        {!Array.isArray(products) || products.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg">
            <FiPackage size={64} className="mx-auto text-gray-400 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">No products yet</h2>
            <p className="text-gray-600 mb-6">Start by adding your first product</p>
            <Link to="/seller/products/create">
              <Button>Add Your First Product</Button>
            </Link>
          </div>
        ) : (
          <div className="bg-white rounded-lg shadow-sm overflow-hidden">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Product
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Stock
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {Array.isArray(products) && products.map((product) => (
                  <tr key={product.id}>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <img
                          src={getProductImageUrl(product)}
                          alt={product.title}
                          className="h-10 w-10 rounded object-cover"
                          onError={(e) => {
                            e.target.onerror = null
                            e.target.src = '/placeholder-product.jpg'
                          }}
                        />
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {product.title}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {product.category_name || 'N/A'}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">${product.price}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{product.stock_quantity}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`px-2 inline-flex text-xs leading-5 font-semibold rounded-full ${
                          product.is_approved
                            ? 'bg-green-100 text-green-800'
                            : 'bg-yellow-100 text-yellow-800'
                        }`}
                      >
                        {product.is_approved ? 'Active' : 'Pending'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <Link
                        to={`/seller/products/edit/${product.slug}`}
                        className="text-primary-600 hover:text-primary-900 mr-4"
                      >
                        <FiEdit className="inline" size={18} />
                      </Link>
                      <button
                        onClick={() => handleDelete(product.slug)}
                        className="text-red-600 hover:text-red-900"
                      >
                        <FiTrash2 className="inline" size={18} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}

export default SellerProducts

