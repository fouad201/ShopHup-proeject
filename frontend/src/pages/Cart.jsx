import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { fetchCart, updateCartItem, removeFromCart, clearCart } from '../store/slices/cartSlice'
import Button from '../components/common/Button'
import Loading from '../components/common/Loading'
import { FiTrash2, FiShoppingCart } from 'react-icons/fi'
import { getProductImageUrl } from '../utils/imageHelper'

const CartPage = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { items, totalAmount: rawTotalAmount, loading } = useSelector((state) => state.cart)
  
  // Convert totalAmount to number (backend returns string)
  const totalAmount = parseFloat(rawTotalAmount) || 0

  useEffect(() => {
    dispatch(fetchCart())
  }, [dispatch])

  const handleUpdateQuantity = (itemId, quantity) => {
    if (quantity > 0) {
      dispatch(updateCartItem({ itemId, quantity }))
    }
  }

  const handleRemoveItem = (itemId) => {
    dispatch(removeFromCart(itemId))
  }

  const handleClearCart = () => {
    if (window.confirm('Are you sure you want to clear your cart?')) {
      dispatch(clearCart())
    }
  }

  const handleCheckout = () => {
    navigate('/checkout')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" />
      </div>
    )
  }

  if (!items || items.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <FiShoppingCart size={64} className="mx-auto text-gray-400 mb-4" />
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Your cart is empty</h2>
          <p className="text-gray-600 mb-6">Add some products to get started</p>
          <Link to="/products">
            <Button>Continue Shopping</Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold">Shopping Cart</h1>
          <Button variant="outline" onClick={handleClearCart} className="text-sm sm:text-base">
            Clear Cart
          </Button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div key={item.id} className="bg-white rounded-lg p-4 sm:p-6 shadow-sm">
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  {/* Image */}
                  <Link to={`/products/${item.product.slug}`} className="flex-shrink-0">
                    <img
                      src={getProductImageUrl(item.product)}
                      alt={item.product.title || item.product.name}
                      className="w-full sm:w-24 h-40 sm:h-24 object-cover rounded-lg"
                      onError={(e) => {
                        e.target.onerror = null
                        e.target.src = '/placeholder-product.jpg'
                      }}
                    />
                  </Link>

                  {/* Details */}
                  <div className="flex-grow w-full">
                    <Link
                      to={`/products/${item.product.slug}`}
                      className="font-semibold text-base sm:text-lg text-gray-900 hover:text-primary-600 line-clamp-2"
                    >
                      {item.product.title || item.product.name}
                    </Link>
                    <p className="text-gray-600 mt-1 text-sm sm:text-base">${item.product.price} each</p>
                    
                    {/* Mobile Price */}
                    <p className="sm:hidden text-lg font-bold text-gray-900 mt-2">
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </p>
                    
                    {/* Quantity Controls */}
                    <div className="flex items-center justify-between sm:justify-start gap-3 mt-3">
                      <div className="flex items-center space-x-3">
                        <button
                          onClick={() => handleUpdateQuantity(item.id, item.quantity - 1)}
                          className="w-8 h-8 border border-gray-300 rounded hover:bg-gray-100"
                        >
                          -
                        </button>
                        <span className="w-12 text-center font-medium">{item.quantity}</span>
                        <button
                          onClick={() => handleUpdateQuantity(item.id, item.quantity + 1)}
                          className="w-8 h-8 border border-gray-300 rounded hover:bg-gray-100"
                        >
                          +
                        </button>
                      </div>
                      
                      {/* Mobile Remove Button */}
                      <button
                        onClick={() => handleRemoveItem(item.id)}
                        className="sm:hidden text-red-600 hover:text-red-700 flex items-center text-sm"
                      >
                        <FiTrash2 className="mr-1" />
                        Remove
                      </button>
                    </div>
                  </div>

                  {/* Desktop Price and Remove */}
                  <div className="hidden sm:block text-right flex-shrink-0">
                    <p className="text-xl font-bold text-gray-900 mb-4">
                      ${(item.product.price * item.quantity).toFixed(2)}
                    </p>
                    <button
                      onClick={() => handleRemoveItem(item.id)}
                      className="text-red-600 hover:text-red-700 flex items-center justify-end text-sm"
                    >
                      <FiTrash2 className="mr-1" />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg p-6 shadow-sm sticky top-24">
              <h2 className="text-xl font-bold mb-4">Order Summary</h2>
              
              <div className="space-y-3 mb-6">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-medium">${totalAmount?.toFixed(2) || '0.00'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping</span>
                  <span className="font-medium">
                    {totalAmount > 50 ? 'FREE' : '$5.00'}
                  </span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between text-lg font-bold">
                    <span>Total</span>
                    <span>
                      ${(totalAmount + (totalAmount > 50 ? 0 : 5)).toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>

              <Button fullWidth onClick={handleCheckout} className="mb-3">
                Proceed to Checkout
              </Button>
              
              <Link to="/products">
                <Button fullWidth variant="outline">
                  Continue Shopping
                </Button>
              </Link>

              {totalAmount <= 50 && (
                <p className="text-sm text-gray-600 mt-4 text-center">
                  Add ${(50 - totalAmount).toFixed(2)} more for free shipping!
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default CartPage




