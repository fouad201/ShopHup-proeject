import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import orderService from '../../services/orderService'
import Loading from '../../components/common/Loading'
import Button from '../../components/common/Button'
import { FiArrowLeft, FiPackage, FiUser, FiMapPin } from 'react-icons/fi'
import toast from 'react-hot-toast'
import { getImageUrl } from '../../utils/imageHelper'

const SellerOrderDetail = () => {
  const { orderNumber } = useParams()
  const navigate = useNavigate()
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(true)
  const [updating, setUpdating] = useState(false)

  useEffect(() => {
    fetchOrder()
  }, [orderNumber])

  const fetchOrder = async () => {
    try {
      const data = await orderService.getSellerOrder(orderNumber)
      console.log('📦 Seller Order Detail Response:', data)
      // Extract order from response (backend returns { success, order })
      const orderData = data.order || data
      console.log('📦 Order data:', orderData)
      setOrder(orderData)
    } catch (error) {
      console.error('❌ Failed to fetch order:', error)
      toast.error('Failed to fetch order details')
      navigate('/seller/orders')
    } finally {
      setLoading(false)
    }
  }

  const handleStatusUpdate = async (newStatus) => {
    if (!window.confirm(`Are you sure you want to change status to ${newStatus}?`)) {
      return
    }

    setUpdating(true)
    try {
      await orderService.updateOrderStatus(orderNumber, { 
        status: newStatus,
        notes: `Status updated to ${newStatus} by seller`
      })
      toast.success('Order status updated successfully')
      fetchOrder()
    } catch (error) {
      console.error('❌ Failed to update status:', error)
      toast.error('Failed to update order status')
    } finally {
      setUpdating(false)
    }
  }

  const handlePaymentStatusUpdate = async (newPaymentStatus) => {
    const statusText = newPaymentStatus.charAt(0).toUpperCase() + newPaymentStatus.slice(1)
    if (!window.confirm(`Are you sure you want to mark payment as ${statusText}?`)) {
      return
    }

    setUpdating(true)
    try {
      await orderService.updatePaymentStatus(orderNumber, { 
        payment_status: newPaymentStatus,
        notes: `Payment status updated to ${statusText} by seller`
      })
      toast.success('Payment status updated successfully')
      fetchOrder()
    } catch (error) {
      console.error('❌ Failed to update payment status:', error)
      toast.error('Failed to update payment status')
    } finally {
      setUpdating(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" />
      </div>
    )
  }

  if (!order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Order not found</h2>
          <Link to="/seller/orders" className="text-primary-600 hover:text-primary-800">
            Back to Orders
          </Link>
        </div>
      </div>
    )
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'pending': return 'bg-yellow-100 text-yellow-800'
      case 'processing': return 'bg-blue-100 text-blue-800'
      case 'shipped': return 'bg-purple-100 text-purple-800'
      case 'delivered': return 'bg-green-100 text-green-800'
      case 'cancelled': return 'bg-red-100 text-red-800'
      default: return 'bg-gray-100 text-gray-800'
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <Link 
            to="/seller/orders" 
            className="inline-flex items-center text-primary-600 hover:text-primary-800 mb-4"
          >
            <FiArrowLeft className="mr-2" />
            Back to Orders
          </Link>
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold mb-2">Order #{order.order_number}</h1>
              <p className="text-gray-600">
                Placed on {new Date(order.created_at).toLocaleDateString()} at{' '}
                {new Date(order.created_at).toLocaleTimeString()}
              </p>
            </div>
            <span className={`px-4 py-2 rounded-full text-sm font-semibold ${getStatusColor(order.status)}`}>
              {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Items */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-xl font-semibold mb-4 flex items-center">
                <FiPackage className="mr-2" />
                Order Items
              </h2>
              <div className="space-y-4">
                {order.items && order.items.length > 0 ? (
                  order.items.map((item) => (
                    <div key={item.id} className="flex items-start space-x-4 border-b pb-4 last:border-b-0">
                      {/* Product Image */}
                      <div className="flex-shrink-0">
                        {item.product_slug ? (
                          <Link to={`/products/${item.product_slug}`} target="_blank">
                            <img
                              src={getImageUrl(item.product_image)}
                              alt={item.product_name}
                              className="w-20 h-20 object-cover rounded-lg border border-gray-200 hover:opacity-75 transition"
                              onError={(e) => {
                                e.target.src = '/placeholder-product.jpg'
                              }}
                            />
                          </Link>
                        ) : (
                          <img
                            src={getImageUrl(item.product_image)}
                            alt={item.product_name}
                            className="w-20 h-20 object-cover rounded-lg border border-gray-200"
                            onError={(e) => {
                              e.target.src = '/placeholder-product.jpg'
                            }}
                          />
                        )}
                      </div>
                      
                      {/* Product Details */}
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900">
                          {item.product_slug ? (
                            <Link 
                              to={`/products/${item.product_slug}`}
                              target="_blank"
                              className="hover:text-primary-600"
                            >
                              {item.product_name}
                            </Link>
                          ) : (
                            item.product_name
                          )}
                        </h3>
                        {item.product_sku && (
                          <p className="text-sm text-gray-500">SKU: {item.product_sku}</p>
                        )}
                        <div className="mt-2 text-sm text-gray-600">
                          <span>Quantity: {item.quantity}</span>
                          <span className="mx-2">•</span>
                          <span>Unit Price: ${parseFloat(item.unit_price).toFixed(2)}</span>
                          {item.discount_percentage > 0 && (
                            <>
                              <span className="mx-2">•</span>
                              <span className="text-red-600">
                                Discount: {item.discount_percentage}%
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      
                      {/* Price */}
                      <div className="text-right flex-shrink-0">
                        <p className="font-semibold text-gray-900">
                          ${parseFloat(item.subtotal).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="text-gray-500">No items in this order</p>
                )}
              </div>
            </div>

            {/* Order Status History */}
            {order.status_history && order.status_history.length > 0 && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-semibold mb-4">Status History</h2>
                <div className="space-y-3">
                  {order.status_history.map((history, index) => (
                    <div key={index} className="flex items-start">
                      <div className="flex-shrink-0 w-24 text-sm text-gray-500">
                        {new Date(history.created_at).toLocaleDateString()}
                      </div>
                      <div className="flex-1">
                        <span className={`inline-block px-2 py-1 rounded text-xs font-semibold ${getStatusColor(history.status)}`}>
                          {history.status}
                        </span>
                        {history.notes && (
                          <p className="text-sm text-gray-600 mt-1">{history.notes}</p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Update Status */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold mb-4">Update Status</h2>
              <div className="space-y-2">
                <Button
                  variant="secondary"
                  fullWidth
                  onClick={() => handleStatusUpdate('processing')}
                  disabled={updating || order.status === 'processing'}
                >
                  Mark as Processing
                </Button>
                <Button
                  variant="secondary"
                  fullWidth
                  onClick={() => handleStatusUpdate('shipped')}
                  disabled={updating || order.status === 'shipped'}
                >
                  Mark as Shipped
                </Button>
                <Button
                  variant="secondary"
                  fullWidth
                  onClick={() => handleStatusUpdate('delivered')}
                  disabled={updating || order.status === 'delivered'}
                >
                  Mark as Delivered
                </Button>
                <Button
                  variant="danger"
                  fullWidth
                  onClick={() => handleStatusUpdate('cancelled')}
                  disabled={updating || order.status === 'cancelled'}
                >
                  Cancel Order
                </Button>
              </div>
            </div>

            {/* Update Payment Status */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold mb-4">Update Payment Status</h2>
              <div className="mb-3">
                <p className="text-sm text-gray-600">Current Payment Status:</p>
                <span className={`inline-block mt-1 px-3 py-1 rounded-full text-sm font-semibold ${
                  order.payment_status === 'paid' 
                    ? 'bg-green-100 text-green-800'
                    : order.payment_status === 'failed'
                    ? 'bg-red-100 text-red-800'
                    : 'bg-yellow-100 text-yellow-800'
                }`}>
                  {order.payment_status?.charAt(0).toUpperCase() + order.payment_status?.slice(1)}
                </span>
              </div>
              <div className="space-y-2">
                <Button
                  variant="primary"
                  fullWidth
                  onClick={() => handlePaymentStatusUpdate('paid')}
                  disabled={updating || order.payment_status === 'paid'}
                >
                  Mark as Paid
                </Button>
                <Button
                  variant="danger"
                  fullWidth
                  onClick={() => handlePaymentStatusUpdate('failed')}
                  disabled={updating || order.payment_status === 'failed'}
                >
                  Mark as Failed
                </Button>
                <Button
                  variant="secondary"
                  fullWidth
                  onClick={() => handlePaymentStatusUpdate('pending')}
                  disabled={updating || order.payment_status === 'pending'}
                >
                  Mark as Pending
                </Button>
              </div>
            </div>

            {/* Customer Information */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center">
                <FiUser className="mr-2" />
                Customer Information
              </h2>
              <div className="space-y-2 text-sm">
                <p className="text-gray-600">Email:</p>
                <p className="font-medium">{order.user_email || 'N/A'}</p>
              </div>
            </div>

            {/* Shipping Address */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold mb-4 flex items-center">
                <FiMapPin className="mr-2" />
                Shipping Address
              </h2>
              <div className="space-y-1 text-sm">
                <p className="font-medium">{order.shipping_full_name}</p>
                <p className="text-gray-600">{order.shipping_phone}</p>
                <p className="text-gray-600">{order.shipping_address_line1}</p>
                {order.shipping_address_line2 && (
                  <p className="text-gray-600">{order.shipping_address_line2}</p>
                )}
                <p className="text-gray-600">
                  {order.shipping_city}, {order.shipping_state} {order.shipping_postal_code}
                </p>
                <p className="text-gray-600">{order.shipping_country}</p>
              </div>
            </div>

            {/* Order Summary */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h2 className="text-lg font-semibold mb-4">Order Summary</h2>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Subtotal:</span>
                  <span className="font-medium">${parseFloat(order.subtotal).toFixed(2)}</span>
                </div>
                {order.discount_amount > 0 && (
                  <div className="flex justify-between text-red-600">
                    <span>Discount:</span>
                    <span>-${parseFloat(order.discount_amount).toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span className="text-gray-600">Shipping:</span>
                  <span className="font-medium">${parseFloat(order.shipping_cost).toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Tax:</span>
                  <span className="font-medium">${parseFloat(order.tax_amount).toFixed(2)}</span>
                </div>
                <div className="border-t pt-2 flex justify-between text-base font-bold">
                  <span>Total:</span>
                  <span>${parseFloat(order.total_amount).toFixed(2)}</span>
                </div>
                <div className="mt-4 pt-4 border-t">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Payment Method:</span>
                    <span className="font-medium">{order.payment_method?.replace('_', ' ')}</span>
                  </div>
                  <div className="flex justify-between text-sm mt-1">
                    <span className="text-gray-600">Payment Status:</span>
                    <span className={`font-medium ${
                      order.payment_status === 'paid' ? 'text-green-600' : 'text-yellow-600'
                    }`}>
                      {order.payment_status?.charAt(0).toUpperCase() + order.payment_status?.slice(1)}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default SellerOrderDetail

