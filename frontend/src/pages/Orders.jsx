import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link } from 'react-router-dom'
import { fetchOrders } from '../store/slices/orderSlice'
import Button from '../components/common/Button'
import Loading from '../components/common/Loading'
import { FiPackage, FiRefreshCw } from 'react-icons/fi'

const OrdersPage = () => {
  const dispatch = useDispatch()
  const { orders, loading } = useSelector((state) => state.orders)

  useEffect(() => {
    dispatch(fetchOrders())
  }, [dispatch])

  const handleRefresh = () => {
    dispatch(fetchOrders())
  }

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800 border-yellow-200',
      processing: 'bg-blue-100 text-blue-800 border-blue-200',
      shipped: 'bg-indigo-100 text-indigo-800 border-indigo-200',
      delivered: 'bg-green-100 text-green-800 border-green-200',
      cancelled: 'bg-red-100 text-red-800 border-red-200',
      refunded: 'bg-gray-100 text-gray-800 border-gray-200',
    }
    return colors[status] || 'bg-gray-100 text-gray-800 border-gray-200'
  }

  const getStatusIcon = (status) => {
    const icons = {
      pending: '⏳',
      processing: '⚙️',
      shipped: '📦',
      delivered: '✅',
      cancelled: '❌',
      refunded: '💰',
    }
    return icons[status] || '📋'
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" />
      </div>
    )
  }

  const ordersList = orders?.orders || orders || []

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-8">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-6 sm:mb-8">
          <h1 className="text-2xl sm:text-3xl font-bold">My Orders</h1>
          <Button
            variant="outline"
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center gap-2 text-sm sm:text-base"
          >
            <FiRefreshCw className={loading ? 'animate-spin' : ''} />
            <span className="hidden sm:inline">Refresh</span>
          </Button>
        </div>

        {!ordersList || ordersList.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-lg shadow-sm">
            <FiPackage size={64} className="mx-auto text-gray-400 mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">No orders yet</h2>
            <p className="text-gray-600 mb-6">Start shopping to see your orders here</p>
            <Link to="/products">
              <Button>Start Shopping</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {ordersList.map((order) => (
              <Link
                key={order.id}
                to={`/orders/${order.order_number}`}
                className="block bg-white rounded-lg p-4 sm:p-6 shadow-sm hover:shadow-md transition-all border border-gray-200"
              >
                <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
                  {/* Order Info */}
                  <div className="flex-1">
                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3 mb-2">
                      <h3 className="font-bold text-base sm:text-lg text-gray-900">
                        Order #{order.order_number}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-semibold border ${getStatusColor(
                          order.status
                        )}`}
                      >
                        <span>{getStatusIcon(order.status)}</span>
                        <span className="uppercase">{order.status}</span>
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600">
                      <span>
                        📅 {new Date(order.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        })}
                      </span>
                      <span>📦 {order.total_items || order.items?.length || 0} item(s)</span>
                      <span>
                        💳 {order.payment_method?.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>
                  </div>

                  {/* Price & Payment Status */}
                  <div className="text-left md:text-right">
                    <p className="text-2xl font-bold text-gray-900 mb-1">
                      ${parseFloat(order.total_amount).toFixed(2)}
                    </p>
                    <span
                      className={`inline-block text-xs px-2 py-1 rounded ${
                        order.payment_status === 'paid'
                          ? 'bg-green-100 text-green-800'
                          : order.payment_status === 'failed'
                          ? 'bg-red-100 text-red-800'
                          : 'bg-yellow-100 text-yellow-800'
                      }`}
                    >
                      Payment: {order.payment_status?.toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Progress Bar for Status */}
                {order.status !== 'cancelled' && order.status !== 'refunded' && (
                  <div className="mt-4 pt-4 border-t">
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-2">
                      <span className={order.status === 'pending' ? 'text-blue-600 font-semibold' : ''}>
                        Pending
                      </span>
                      <span className={order.status === 'processing' ? 'text-blue-600 font-semibold' : ''}>
                        Processing
                      </span>
                      <span className={order.status === 'shipped' ? 'text-blue-600 font-semibold' : ''}>
                        Shipped
                      </span>
                      <span className={order.status === 'delivered' ? 'text-blue-600 font-semibold' : ''}>
                        Delivered
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all ${
                          order.status === 'delivered'
                            ? 'bg-green-500 w-full'
                            : order.status === 'shipped'
                            ? 'bg-blue-500 w-3/4'
                            : order.status === 'processing'
                            ? 'bg-blue-500 w-1/2'
                            : 'bg-yellow-500 w-1/4'
                        }`}
                      />
                    </div>
                  </div>
                )}
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default OrdersPage




