import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { fetchWishlist, removeFromWishlist } from '../store/slices/profileSlice'
import { addToCart } from '../store/slices/cartSlice'
import Button from '../components/common/Button'
import Loading from '../components/common/Loading'
import { FiHeart, FiShoppingCart } from 'react-icons/fi'
import { getProductImageUrl } from '../utils/imageHelper'

const WishlistPage = () => {
  const dispatch = useDispatch()
  const { wishlist, loading } = useSelector((state) => state.profile)

  useEffect(() => {
    dispatch(fetchWishlist())
  }, [dispatch])

  const handleRemove = (itemId) => {
    dispatch(removeFromWishlist(itemId))
  }

  const handleAddToCart = (productId) => {
    dispatch(addToCart({ product_id: productId, quantity: 1 }))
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
        <h1 className="text-3xl font-bold mb-8">My Wishlist</h1>

        {!wishlist || wishlist.length === 0 ? (
          <div className="text-center py-12">
            <FiHeart size={64} className="mx-auto text-gray-400 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Your wishlist is empty</h2>
            <p className="text-gray-600 mb-6">Save items you love for later</p>
            <Link to="/products">
              <Button>Browse Products</Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {wishlist.map((item) => (
              <div key={item.id} className="bg-white rounded-lg shadow-sm overflow-hidden">
                <div className="aspect-square bg-gray-100">
                  <img
                    src={item.product_image ? (item.product_image.startsWith('http') ? item.product_image : `http://localhost:8000${item.product_image}`) : '/placeholder-product.jpg'}
                    alt={item.product_name}
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.target.onerror = null
                      e.target.src = '/placeholder-product.jpg'
                    }}
                  />
                </div>
                <div className="p-4">
                  <h3 className="font-semibold text-gray-900 line-clamp-2">
                    {item.product_name}
                  </h3>
                  <p className="text-xl font-bold text-gray-900 mt-2">
                    ${item.product_price}
                  </p>
                  <div className="flex gap-2 mt-4">
                    <Button
                      onClick={() => handleAddToCart(item.product_id)}
                      className="flex-1 flex items-center justify-center text-sm py-2"
                    >
                      <FiShoppingCart className="mr-1" size={16} />
                      Add to Cart
                    </Button>
                    <button
                      onClick={() => handleRemove(item.id)}
                      className="px-3 py-2 border border-gray-300 rounded-lg hover:bg-gray-100 transition-colors"
                      title="Remove"
                    >
                      <FiHeart size={16} className="text-red-500" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default WishlistPage




