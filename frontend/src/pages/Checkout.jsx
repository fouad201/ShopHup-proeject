import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { fetchCart } from '../store/slices/cartSlice'
import { fetchShippingAddresses, createShippingAddress } from '../store/slices/orderSlice'
import { checkout } from '../store/slices/orderSlice'
import Button from '../components/common/Button'
import Input from '../components/common/Input'
import Modal from '../components/common/Modal'
import Loading from '../components/common/Loading'
import toast from 'react-hot-toast'

const CheckoutPage = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { cart, loading: cartLoading } = useSelector((state) => state.cart)
  const { shippingAddresses, loading } = useSelector((state) => state.orders)
  const { user } = useSelector((state) => state.auth)

  const [currentStep, setCurrentStep] = useState(1)
  const [selectedAddress, setSelectedAddress] = useState(null)
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('cash_on_delivery')
  const [showAddressModal, setShowAddressModal] = useState(false)
  const [orderNotes, setOrderNotes] = useState('')
  const [newAddress, setNewAddress] = useState({
    full_name: '',
    phone_number: '',
    address_line1: '',
    address_line2: '',
    city: '',
    state: '',
    postal_code: '',
    country: '',
  })

  useEffect(() => {
    if (!user) {
      toast.error('Please login to checkout')
      navigate('/login')
      return
    }
    dispatch(fetchCart())
    dispatch(fetchShippingAddresses())
  }, [dispatch, user, navigate])

  useEffect(() => {
    if (shippingAddresses && shippingAddresses.addresses && shippingAddresses.addresses.length > 0 && !selectedAddress) {
      const defaultAddress = shippingAddresses.addresses.find(addr => addr.is_default) || shippingAddresses.addresses[0]
      setSelectedAddress(defaultAddress.id)
    }
  }, [shippingAddresses, selectedAddress])

  // Redirect to cart if empty
  useEffect(() => {
    const cartItems = cart?.cart?.items || cart?.items || []
    if (!cartLoading && cartItems.length === 0) {
      navigate('/cart')
    }
  }, [cart, cartLoading, navigate])

  const handleAddressChange = (e) => {
    setNewAddress({ ...newAddress, [e.target.name]: e.target.value })
  }

  const handleAddAddress = async (e) => {
    e.preventDefault()
    const result = await dispatch(createShippingAddress(newAddress))
    if (result.type === 'orders/createShippingAddress/fulfilled') {
      setShowAddressModal(false)
      setNewAddress({
        full_name: '',
        phone_number: '',
        address_line1: '',
        address_line2: '',
        city: '',
        state: '',
        postal_code: '',
        country: '',
      })
    }
  }

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      toast.error('Please select a shipping address')
      return
    }

    if (!selectedPaymentMethod) {
      toast.error('Please select a payment method')
      return
    }

    const orderData = {
      shipping_address_id: selectedAddress,
      payment_method: selectedPaymentMethod,
      notes: orderNotes,
    }

    const result = await dispatch(checkout(orderData))
    if (result.type === 'orders/checkout/fulfilled') {
      navigate(`/orders/${result.payload.order.order_number}`)
    }
  }

  const goToNextStep = () => {
    if (currentStep === 1 && !selectedAddress) {
      toast.error('Please select or add a shipping address')
      return
    }
    if (currentStep === 2 && !selectedPaymentMethod) {
      toast.error('Please select a payment method')
      return
    }
    setCurrentStep(currentStep + 1)
  }

  const goToPreviousStep = () => {
    setCurrentStep(currentStep - 1)
  }

  if (!user) {
    return null
  }

  if (cartLoading) {
    return <Loading />
  }

  const cartItems = cart?.cart?.items || cart?.items || []
  // Convert string values to numbers (backend returns DecimalField as string)
  const subtotal = parseFloat(cart?.cart?.subtotal || cart?.subtotal) || 0
  const totalDiscount = parseFloat(cart?.cart?.total_discount || cart?.total_discount) || 0
  const shippingCost = 10.00 // Fixed shipping
  const taxAmount = subtotal * 0.1 // 10% tax
  const finalTotal = subtotal - totalDiscount + shippingCost + taxAmount

  // Show loading while cart is being checked
  if (!cartItems || cartItems.length === 0) {
    return <Loading />
  }

  const addressList = shippingAddresses?.addresses || shippingAddresses || []

  const paymentMethods = [
    {
      id: 'cash_on_delivery',
      name: 'Cash on Delivery',
      description: 'Pay with cash when your order is delivered',
      icon: '💵'
    },
    {
      id: 'credit_card',
      name: 'Credit Card',
      description: 'Pay securely with your credit card (Demo - No actual charge)',
      icon: '💳'
    },
    {
      id: 'paypal',
      name: 'PayPal',
      description: 'Fast & secure payment with PayPal (Demo)',
      icon: '🅿️'
    },
    {
      id: 'bank_transfer',
      name: 'Bank Transfer',
      description: 'Direct bank transfer (Demo)',
      icon: '🏦'
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center px-4">
            {[1, 2, 3].map((step) => (
              <div key={step} className="flex items-center">
                <div
                  className={`flex items-center justify-center w-8 h-8 sm:w-10 sm:h-10 rounded-full text-sm sm:text-base ${
                    currentStep >= step
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-300 text-gray-600'
                  }`}
                >
                  {step}
                </div>
                {step < 3 && (
                  <div
                    className={`w-12 sm:w-24 h-1 mx-1 sm:mx-2 ${
                      currentStep > step ? 'bg-blue-600' : 'bg-gray-300'
                    }`}
                  />
                )}
              </div>
            ))}
          </div>
          <div className="flex justify-center mt-4 text-xs sm:text-sm font-medium px-2">
            <span className={`w-20 sm:w-32 text-center ${currentStep === 1 ? 'text-blue-600' : 'text-gray-500'}`}>
              Shipping
            </span>
            <span className={`w-20 sm:w-32 text-center ${currentStep === 2 ? 'text-blue-600' : 'text-gray-500'}`}>
              Payment
            </span>
            <span className={`w-20 sm:w-32 text-center ${currentStep === 3 ? 'text-blue-600' : 'text-gray-500'}`}>
              Review
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            {/* Step 1: Shipping Address */}
            {currentStep === 1 && (
              <div className="bg-white rounded-lg p-6 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-2xl font-semibold">Shipping Address</h2>
                  <Button
                    variant="outline"
                    onClick={() => setShowAddressModal(true)}
                  >
                    + Add New
                  </Button>
                </div>

                {addressList.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-gray-600 mb-4">No addresses found. Please add one to continue.</p>
                    <Button onClick={() => setShowAddressModal(true)}>
                      Add Your First Address
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {addressList.map((address) => (
                      <label
                        key={address.id}
                        className={`flex items-start p-4 border-2 rounded-lg cursor-pointer transition-all ${
                          selectedAddress === address.id
                            ? 'border-blue-600 bg-blue-50 shadow-md'
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                      >
                        <input
                          type="radio"
                          name="address"
                          value={address.id}
                          checked={selectedAddress === address.id}
                          onChange={() => setSelectedAddress(address.id)}
                          className="mt-1 mr-4 h-5 w-5 text-blue-600"
                        />
                        <div className="flex-1">
                          <p className="font-semibold text-lg">{address.full_name}</p>
                          <p className="text-gray-700 mt-1">{address.address_line1}</p>
                          {address.address_line2 && <p className="text-gray-700">{address.address_line2}</p>}
                          <p className="text-gray-700">
                            {address.city}, {address.state} {address.postal_code}
                          </p>
                          <p className="text-gray-700">{address.country}</p>
                          <p className="text-gray-600 mt-2">📞 {address.phone_number}</p>
                          {address.is_default && (
                            <span className="inline-block mt-2 px-3 py-1 bg-green-100 text-green-800 text-xs font-medium rounded-full">
                              Default Address
                            </span>
                          )}
                        </div>
                      </label>
                    ))}
                  </div>
                )}

                <div className="mt-6 flex justify-end">
                  <Button
                    onClick={goToNextStep}
                    disabled={!selectedAddress}
                  >
                    Continue to Payment →
                  </Button>
                </div>
              </div>
            )}

            {/* Step 2: Payment Method */}
            {currentStep === 2 && (
              <div className="bg-white rounded-lg p-6 shadow-sm">
                <h2 className="text-2xl font-semibold mb-6">Payment Method</h2>
                <p className="text-sm text-gray-600 mb-6">
                  ⚠️ All payment methods are simulated for demonstration purposes. No actual charges will be made.
                </p>

                <div className="space-y-4">
                  {paymentMethods.map((method) => (
                    <label
                      key={method.id}
                      className={`flex items-start p-5 border-2 rounded-lg cursor-pointer transition-all ${
                        selectedPaymentMethod === method.id
                          ? 'border-blue-600 bg-blue-50 shadow-md'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        value={method.id}
                        checked={selectedPaymentMethod === method.id}
                        onChange={() => setSelectedPaymentMethod(method.id)}
                        className="mt-1 mr-4 h-5 w-5 text-blue-600"
                      />
                      <div className="flex-1">
                        <div className="flex items-center gap-3">
                          <span className="text-3xl">{method.icon}</span>
                          <div>
                            <p className="font-semibold text-lg">{method.name}</p>
                            <p className="text-sm text-gray-600 mt-1">{method.description}</p>
                          </div>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>

                <div className="mt-6 flex justify-between">
                  <Button variant="outline" onClick={goToPreviousStep}>
                    ← Back to Shipping
                  </Button>
                  <Button onClick={goToNextStep}>
                    Review Order →
                  </Button>
                </div>
              </div>
            )}

            {/* Step 3: Review & Confirm */}
            {currentStep === 3 && (
              <div className="space-y-6">
                {/* Order Items */}
                <div className="bg-white rounded-lg p-6 shadow-sm">
                  <h2 className="text-2xl font-semibold mb-4">Order Items</h2>
                  <div className="space-y-4">
                    {cartItems.map((item) => (
                      <div key={item.id} className="flex items-center gap-4 p-4 border rounded-lg">
                        {item.product.images && item.product.images.length > 0 && (
                          <img
                            src={item.product.images[0].image}
                            alt={item.product.title}
                            className="w-20 h-20 object-cover rounded"
                          />
                        )}
                        <div className="flex-1">
                          <h3 className="font-semibold">{item.product.title}</h3>
                          <p className="text-sm text-gray-600">Quantity: {item.quantity}</p>
                          {item.product.discount_percentage > 0 && (
                            <p className="text-sm text-red-600">
                              Discount: {item.product.discount_percentage}% off
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-lg">
                            ${parseFloat(item.total_price).toFixed(2)}
                          </p>
                          {item.product.discount_percentage > 0 && (
                            <p className="text-sm text-gray-500 line-through">
                              ${(parseFloat(item.product.price) * item.quantity).toFixed(2)}
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Shipping Address Review */}
                <div className="bg-white rounded-lg p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold">Shipping Address</h2>
                    <Button variant="outline" size="sm" onClick={() => setCurrentStep(1)}>
                      Edit
                    </Button>
                  </div>
                  {selectedAddress && addressList.length > 0 && (() => {
                    const address = addressList.find(addr => addr.id === selectedAddress)
                    return address ? (
                      <div className="p-4 bg-gray-50 rounded-lg">
                        <p className="font-semibold">{address.full_name}</p>
                        <p className="text-gray-700 mt-1">{address.address_line1}</p>
                        {address.address_line2 && <p className="text-gray-700">{address.address_line2}</p>}
                        <p className="text-gray-700">
                          {address.city}, {address.state} {address.postal_code}
                        </p>
                        <p className="text-gray-700">{address.country}</p>
                        <p className="text-gray-600 mt-2">📞 {address.phone_number}</p>
                      </div>
                    ) : null
                  })()}
                </div>

                {/* Payment Method Review */}
                <div className="bg-white rounded-lg p-6 shadow-sm">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-semibold">Payment Method</h2>
                    <Button variant="outline" size="sm" onClick={() => setCurrentStep(2)}>
                      Edit
                    </Button>
                  </div>
                  {(() => {
                    const method = paymentMethods.find(m => m.id === selectedPaymentMethod)
                    return method ? (
                      <div className="p-4 bg-gray-50 rounded-lg flex items-center gap-3">
                        <span className="text-3xl">{method.icon}</span>
                        <div>
                          <p className="font-semibold">{method.name}</p>
                          <p className="text-sm text-gray-600">{method.description}</p>
                        </div>
                      </div>
                    ) : null
                  })()}
                </div>

                {/* Order Notes */}
                <div className="bg-white rounded-lg p-6 shadow-sm">
                  <h2 className="text-xl font-semibold mb-4">Order Notes (Optional)</h2>
                  <textarea
                    value={orderNotes}
                    onChange={(e) => setOrderNotes(e.target.value)}
                    placeholder="Any special instructions for your order..."
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    rows="4"
                  />
                </div>

                <div className="flex justify-between">
                  <Button variant="outline" onClick={goToPreviousStep}>
                    ← Back to Payment
                  </Button>
                  <Button
                    onClick={handlePlaceOrder}
                    disabled={loading}
                    className="bg-green-600 hover:bg-green-700"
                  >
                    {loading ? 'Placing Order...' : '✓ Place Order'}
                  </Button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg p-6 shadow-sm sticky top-24">
              <h2 className="text-xl font-bold mb-4">Order Summary</h2>

              <div className="space-y-3 border-t pt-4">
                <div className="flex justify-between text-gray-700">
                  <span>Subtotal ({cartItems.length} items)</span>
                  <span className="font-medium">${parseFloat(subtotal).toFixed(2)}</span>
                </div>
                {totalDiscount > 0 && (
                  <div className="flex justify-between text-green-600">
                    <span>Discount</span>
                    <span className="font-medium">-${parseFloat(totalDiscount).toFixed(2)}</span>
                  </div>
                )}
                <div className="flex justify-between text-gray-700">
                  <span>Shipping</span>
                  <span className="font-medium">${shippingCost.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-gray-700">
                  <span>Tax (10%)</span>
                  <span className="font-medium">${taxAmount.toFixed(2)}</span>
                </div>
                <div className="border-t pt-3">
                  <div className="flex justify-between text-xl font-bold text-gray-900">
                    <span>Total</span>
                    <span>${finalTotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-6 p-4 bg-blue-50 rounded-lg">
                <div className="flex items-start gap-2">
                  <span className="text-blue-600 mt-0.5">ℹ️</span>
                  <p className="text-sm text-blue-800">
                    Your order will be processed securely. You can track your order status from your orders page.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Add Address Modal */}
      <Modal
        isOpen={showAddressModal}
        onClose={() => setShowAddressModal(false)}
        title="Add New Shipping Address"
      >
        <form onSubmit={handleAddAddress} className="space-y-4">
          <Input
            label="Full Name"
            name="full_name"
            value={newAddress.full_name}
            onChange={handleAddressChange}
            placeholder="John Doe"
            required
          />
          <Input
            label="Phone Number"
            name="phone_number"
            type="tel"
            value={newAddress.phone_number}
            onChange={handleAddressChange}
            placeholder="+1 (555) 123-4567"
            required
          />
          <Input
            label="Address Line 1"
            name="address_line1"
            value={newAddress.address_line1}
            onChange={handleAddressChange}
            placeholder="123 Main Street"
            required
          />
          <Input
            label="Address Line 2 (Optional)"
            name="address_line2"
            value={newAddress.address_line2}
            onChange={handleAddressChange}
            placeholder="Apartment, suite, unit, etc."
          />
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="City"
              name="city"
              value={newAddress.city}
              onChange={handleAddressChange}
              placeholder="New York"
              required
            />
            <Input
              label="State/Province"
              name="state"
              value={newAddress.state}
              onChange={handleAddressChange}
              placeholder="NY"
              required
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="Postal Code"
              name="postal_code"
              value={newAddress.postal_code}
              onChange={handleAddressChange}
              placeholder="10001"
              required
            />
            <Input
              label="Country"
              name="country"
              value={newAddress.country}
              onChange={handleAddressChange}
              placeholder="United States"
              required
            />
          </div>
          <div className="flex gap-3 mt-6">
            <Button type="submit" fullWidth disabled={loading}>
              {loading ? 'Adding...' : 'Add Address'}
            </Button>
            <Button
              type="button"
              variant="outline"
              fullWidth
              onClick={() => setShowAddressModal(false)}
            >
              Cancel
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  )
}

export default CheckoutPage




