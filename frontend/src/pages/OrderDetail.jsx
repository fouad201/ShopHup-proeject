import { useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchOrder } from '../store/slices/orderSlice'
import Button from '../components/common/Button'
import Loading from '../components/common/Loading'

const OrderDetailPage = () => {
  const { orderNumber } = useParams()
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { currentOrder: order, loading } = useSelector((state) => state.orders)

  useEffect(() => {
    dispatch(fetchOrder(orderNumber))
  }, [dispatch, orderNumber])

  if (loading || !order) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" />
      </div>
    )
  }

  const orderData = order?.order || order

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      processing: 'bg-blue-100 text-blue-800',
      shipped: 'bg-indigo-100 text-indigo-800',
      delivered: 'bg-green-100 text-green-800',
      cancelled: 'bg-red-100 text-red-800',
      refunded: 'bg-gray-100 text-gray-800',
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  const getPaymentStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      paid: 'bg-green-100 text-green-800',
      failed: 'bg-red-100 text-red-800',
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  const formatPaymentMethod = (method) => {
    const methods = {
      cash_on_delivery: 'Cash on Delivery',
      credit_card: 'Credit Card',
      paypal: 'PayPal',
      bank_transfer: 'Bank Transfer',
    }
    return methods[method] || method
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Success Message */}
        <div className="bg-green-50 border border-green-200 rounded-lg p-6 mb-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="flex-shrink-0">
              <svg className="h-8 w-8 text-green-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
            <div>
              <h2 className="text-2xl font-bold text-green-900">Order Placed Successfully!</h2>
              <p className="text-green-700">Thank you for your order. We'll send you a confirmation email shortly.</p>
            </div>
          </div>
        </div>

        {/* Order Header */}
        <div className="bg-white rounded-lg shadow-sm p-6 mb-6">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Order #{orderData.order_number}</h1>
              <p className="text-gray-600 mt-1">
                Placed on {new Date(orderData.created_at).toLocaleDateString('en-US', {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                })}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row gap-3">
              <span className={`px-4 py-2 rounded-lg text-sm font-semibold ${getStatusColor(orderData.status)}`}>
                Order Status: {orderData.status.toUpperCase()}
              </span>
              <span className={`px-4 py-2 rounded-lg text-sm font-semibold ${getPaymentStatusColor(orderData.payment_status)}`}>
                Payment: {orderData.payment_status.toUpperCase()}
              </span>
            </div>
          </div>

          {orderData.tracking_number && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <p className="text-sm text-blue-800">
                <span className="font-semibold">Tracking Number:</span> {orderData.tracking_number}
              </p>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Order Items */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-xl font-semibold mb-4">Order Items</h3>
              <div className="space-y-4">
                {orderData.items?.map((item) => (
                  <div key={item.id} className="flex items-center gap-4 pb-4 border-b last:border-0">
                    <div className="flex-1 flex items-center gap-4">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">{item.product_name}</h4>
                        {item.product_sku && (
                          <p className="text-sm text-gray-500">SKU: {item.product_sku}</p>
                        )}
                        <div className="flex items-center gap-4 mt-2 text-sm text-gray-600">
                          <span>Qty: {item.quantity}</span>
                          <span>Unit Price: ${parseFloat(item.unit_price).toFixed(2)}</span>
                          {item.discount_percentage > 0 && (
                            <span className="text-green-600 font-medium">
                              {item.discount_percentage}% OFF
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold text-gray-900">
                          ${parseFloat(item.total_price || item.subtotal).toFixed(2)}
                        </p>
                        {item.discount_percentage > 0 && (
                          <p className="text-sm text-gray-500 line-through">
                            ${(parseFloat(item.unit_price) * item.quantity).toFixed(2)}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping Address */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-xl font-semibold mb-4">Shipping Address</h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="font-semibold text-gray-900">{orderData.shipping_full_name}</p>
                <p className="text-gray-700 mt-2">{orderData.shipping_address_line1}</p>
                {orderData.shipping_address_line2 && (
                  <p className="text-gray-700">{orderData.shipping_address_line2}</p>
                )}
                <p className="text-gray-700">
                  {orderData.shipping_city}, {orderData.shipping_state} {orderData.shipping_postal_code}
                </p>
                <p className="text-gray-700">{orderData.shipping_country}</p>
                <p className="text-gray-600 mt-2">📞 {orderData.shipping_phone}</p>
              </div>
            </div>

            {/* Payment Method */}
            <div className="bg-white rounded-lg shadow-sm p-6">
              <h3 className="text-xl font-semibold mb-4">Payment Method</h3>
              <div className="bg-gray-50 rounded-lg p-4">
                <p className="font-semibold text-gray-900">{formatPaymentMethod(orderData.payment_method)}</p>
                <p className="text-sm text-gray-600 mt-1">
                  Status: <span className={`font-medium ${
                    orderData.payment_status === 'paid' ? 'text-green-600' : 
                    orderData.payment_status === 'failed' ? 'text-red-600' : 
                    'text-yellow-600'
                  }`}>
                    {orderData.payment_status.toUpperCase()}
                  </span>
                </p>
              </div>
            </div>

            {orderData.notes && (
              <div className="bg-white rounded-lg shadow-sm p-6">
                <h3 className="text-xl font-semibold mb-4">Order Notes</h3>
                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-gray-700">{orderData.notes}</p>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm p-6 sticky top-24">
              <h3 className="text-xl font-semibold mb-4">Order Summary</h3>
              
              <div className="space-y-3">
                <div className="flex justify-between text-gray-700">
                  <span>Subtotal ({orderData.total_items || orderData.items?.length} items)</span>
                  <span className="font-medium">${parseFloat(orderData.subtotal).toFixed(2)}</span>
                </div>
                
                {orderData.discount_amount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span className="font-medium">-${parseFloat(orderData.discount_amount).toFixed(2)}</span>
                  </div>
                )}
                
                <div className="flex justify-between text-gray-700">
                  <span>Shipping</span>
                  <span className="font-medium">${parseFloat(orderData.shipping_cost).toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between text-gray-700">
                  <span>Tax</span>
                  <span className="font-medium">${parseFloat(orderData.tax_amount).toFixed(2)}</span>
                </div>
                
                <div className="border-t pt-3">
                  <div className="flex justify-between text-xl font-bold text-gray-900">
                    <span>Total</span>
                    <span>${parseFloat(orderData.total_amount).toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 space-y-3">
                <Button fullWidth onClick={() => navigate('/orders')}>
                  View All Orders
                </Button>
                <Button fullWidth variant="outline" onClick={() => navigate('/products')}>
                  Continue Shopping
                </Button>
              </div>

              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <p className="text-sm text-blue-800">
                  <span className="font-semibold">Need help?</span> Contact our support team for any questions about your order.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Order Timeline (if status history exists) */}
        {orderData.status_history && orderData.status_history.length > 0 && (
          <div className="bg-white rounded-lg shadow-sm p-6 mt-6">
            <h3 className="text-xl font-semibold mb-4">Order Timeline</h3>
            <div className="space-y-4">
              {orderData.status_history.map((history, index) => (
                <div key={history.id} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`w-3 h-3 rounded-full ${index === 0 ? 'bg-blue-600' : 'bg-gray-400'}`} />
                    {index < orderData.status_history.length - 1 && (
                      <div className="w-0.5 h-full bg-gray-300 mt-2" />
                    )}
                  </div>
                  <div className="flex-1 pb-4">
                    <p className="font-semibold text-gray-900">{history.status.toUpperCase()}</p>
                    <p className="text-sm text-gray-600">
                      {new Date(history.created_at).toLocaleDateString('en-US', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                    {history.notes && (
                      <p className="text-sm text-gray-700 mt-1">{history.notes}</p>
                    )}
                    {history.changed_by_email && (
                      <p className="text-xs text-gray-500 mt-1">by {history.changed_by_email}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default OrderDetailPage




