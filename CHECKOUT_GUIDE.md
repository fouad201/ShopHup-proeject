# Checkout Process Guide

## Overview
This guide explains the complete checkout process implemented in the fullstack e-commerce application, including shipping address management, payment method selection (simulated), and order confirmation.

---

## Features Implemented

### ✅ Multi-Step Checkout Process
1. **Step 1: Shipping Address**
   - Select from saved addresses
   - Add new shipping address
   - Display default address
   - Full address validation

2. **Step 2: Payment Method (Simulated)**
   - Cash on Delivery
   - Credit Card (Demo)
   - PayPal (Demo)
   - Bank Transfer (Demo)

3. **Step 3: Review & Confirm**
   - Order items summary with images
   - Shipping address review
   - Payment method review
   - Order notes (optional)
   - Complete order summary

### ✅ Order Confirmation Page
- Success message with order number
- Complete order details
- Order status and payment status
- Shipping information
- Order timeline/history
- Quick actions (View Orders, Continue Shopping)

---

## Backend Implementation

### Models (Django)

#### ShippingAddress Model
```python
class ShippingAddress(models.Model):
    user = ForeignKey(AUTH_USER_MODEL)
    full_name = CharField(max_length=200)
    phone_number = CharField(max_length=20)
    address_line1 = CharField(max_length=255)
    address_line2 = CharField(max_length=255, blank=True)
    city = CharField(max_length=100)
    state = CharField(max_length=100)
    postal_code = CharField(max_length=20)
    country = CharField(max_length=100)
    is_default = BooleanField(default=False)
```

#### Order Model
```python
class Order(models.Model):
    ORDER_STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('processing', 'Processing'),
        ('shipped', 'Shipped'),
        ('delivered', 'Delivered'),
        ('cancelled', 'Cancelled'),
        ('refunded', 'Refunded'),
    ]

    PAYMENT_METHOD_CHOICES = [
        ('cash_on_delivery', 'Cash on Delivery'),
        ('credit_card', 'Credit Card'),
        ('paypal', 'PayPal'),
        ('bank_transfer', 'Bank Transfer'),
    ]

    order_number = CharField(unique=True)
    user = ForeignKey(AUTH_USER_MODEL)
    subtotal = DecimalField(max_digits=10, decimal_places=2)
    discount_amount = DecimalField(max_digits=10, decimal_places=2)
    shipping_cost = DecimalField(max_digits=10, decimal_places=2)
    tax_amount = DecimalField(max_digits=10, decimal_places=2)
    total_amount = DecimalField(max_digits=10, decimal_places=2)
    status = CharField(choices=ORDER_STATUS_CHOICES)
    payment_method = CharField(choices=PAYMENT_METHOD_CHOICES)
    payment_status = CharField(choices=[...])
    
    # Shipping fields stored directly in order
    shipping_full_name = CharField(max_length=200)
    shipping_phone = CharField(max_length=20)
    shipping_address_line1 = CharField(max_length=255)
    # ... other shipping fields
```

### API Endpoints

#### Shipping Addresses
- `GET /api/orders/shipping-addresses/` - List user's addresses
- `POST /api/orders/shipping-addresses/` - Create new address
- `GET /api/orders/shipping-addresses/{id}/` - Get address details
- `PUT /api/orders/shipping-addresses/{id}/` - Update address
- `DELETE /api/orders/shipping-addresses/{id}/` - Delete address

#### Checkout & Orders
- `POST /api/orders/checkout/` - Process checkout and create order
- `GET /api/orders/orders/` - List user's orders
- `GET /api/orders/orders/{order_number}/` - Get order details

### Checkout Request Format
```json
{
  "shipping_address_id": 1,
  "payment_method": "cash_on_delivery",
  "notes": "Please call before delivery"
}
```

Or with full address details:
```json
{
  "shipping_full_name": "John Doe",
  "shipping_phone": "+1 555-123-4567",
  "shipping_address_line1": "123 Main St",
  "shipping_address_line2": "Apt 4B",
  "shipping_city": "New York",
  "shipping_state": "NY",
  "shipping_postal_code": "10001",
  "shipping_country": "United States",
  "payment_method": "credit_card",
  "notes": "Optional notes"
}
```

### Order Calculation Logic
- **Subtotal**: Sum of all cart items (after product discounts)
- **Discount Amount**: Total discounts applied
- **Shipping Cost**: Fixed $10.00 (configurable)
- **Tax Amount**: 10% of subtotal (configurable)
- **Total Amount**: Subtotal - Discounts + Shipping + Tax

---

## Frontend Implementation

### Pages

#### Checkout Page (`/checkout`)
**File**: `frontend/src/pages/Checkout.jsx`

**Features**:
- 3-step wizard interface with progress indicator
- Responsive design (mobile & desktop)
- Form validation
- Loading states
- Error handling
- Modal for adding new addresses

**State Management**:
```javascript
const [currentStep, setCurrentStep] = useState(1)
const [selectedAddress, setSelectedAddress] = useState(null)
const [selectedPaymentMethod, setSelectedPaymentMethod] = useState('cash_on_delivery')
const [orderNotes, setOrderNotes] = useState('')
```

#### Order Detail Page (`/orders/{orderNumber}`)
**File**: `frontend/src/pages/OrderDetail.jsx`

**Features**:
- Success confirmation message
- Order summary with all details
- Order status badges
- Payment status
- Shipping information
- Order timeline
- Action buttons (View Orders, Continue Shopping)

### Redux Slices

#### Order Slice
**File**: `frontend/src/store/slices/orderSlice.js`

**Actions**:
- `fetchShippingAddresses` - Get user's saved addresses
- `createShippingAddress` - Add new address
- `checkout` - Process checkout
- `fetchOrders` - Get user's orders
- `fetchOrder` - Get specific order details

---

## Usage Flow

### Customer Checkout Flow

1. **Add Items to Cart**
   ```javascript
   dispatch(addToCart({ product_id: 123, quantity: 2 }))
   ```

2. **Navigate to Checkout**
   ```javascript
   navigate('/checkout')
   ```

3. **Step 1: Select/Add Shipping Address**
   - User selects existing address OR
   - Clicks "Add New" and fills the form:
     - Full Name
     - Phone Number
     - Address Line 1
     - Address Line 2 (Optional)
     - City
     - State/Province
     - Postal Code
     - Country

4. **Step 2: Select Payment Method**
   - Cash on Delivery
   - Credit Card (Demo)
   - PayPal (Demo)
   - Bank Transfer (Demo)

5. **Step 3: Review & Confirm**
   - Review all order details
   - Add optional notes
   - Click "Place Order"

6. **Order Confirmation**
   - Redirected to `/orders/{orderNumber}`
   - See success message
   - View complete order details
   - Options to view all orders or continue shopping

---

## Code Examples

### Adding a New Shipping Address
```javascript
const handleAddAddress = async (e) => {
  e.preventDefault()
  const addressData = {
    full_name: 'John Doe',
    phone_number: '+1 555-123-4567',
    address_line1: '123 Main Street',
    address_line2: 'Apt 4B',
    city: 'New York',
    state: 'NY',
    postal_code: '10001',
    country: 'United States',
    is_default: false
  }
  await dispatch(createShippingAddress(addressData))
}
```

### Processing Checkout
```javascript
const handlePlaceOrder = async () => {
  const orderData = {
    shipping_address_id: selectedAddress,
    payment_method: 'cash_on_delivery',
    notes: 'Please call before delivery'
  }
  
  const result = await dispatch(checkout(orderData))
  if (result.type === 'orders/checkout/fulfilled') {
    navigate(`/orders/${result.payload.order.order_number}`)
  }
}
```

### Fetching Order Details
```javascript
useEffect(() => {
  dispatch(fetchOrder(orderNumber))
}, [dispatch, orderNumber])
```

---

## Payment Methods (Simulated)

### Important Note
⚠️ **All payment methods are simulated for demonstration purposes. No actual payment processing occurs.**

### Available Methods

1. **Cash on Delivery** 💵
   - Customer pays with cash upon delivery
   - No upfront payment required
   - Default payment method

2. **Credit Card** 💳
   - Simulated credit card payment
   - No actual card processing
   - Order marked as "pending" payment

3. **PayPal** 🅿️
   - Simulated PayPal integration
   - No actual PayPal transaction
   - Demo mode only

4. **Bank Transfer** 🏦
   - Simulated bank transfer
   - No actual banking connection
   - Demo mode only

---

## Order Status Flow

```
PENDING → PROCESSING → SHIPPED → DELIVERED
    ↓
CANCELLED / REFUNDED
```

### Status Descriptions
- **Pending**: Order placed, awaiting processing
- **Processing**: Order is being prepared
- **Shipped**: Order has been shipped
- **Delivered**: Order delivered to customer
- **Cancelled**: Order cancelled
- **Refunded**: Order refunded

---

## Security Features

1. **Authentication Required**
   - Only logged-in users can checkout
   - Orders tied to user accounts

2. **Stock Validation**
   - Stock checked during checkout
   - Prevents overselling

3. **Price Snapshot**
   - Product prices stored in OrderItem
   - Protects against price changes

4. **Transaction Safety**
   - Django transactions ensure data consistency
   - Cart cleared only after successful order

---

## Responsive Design

### Mobile View
- Stack layout for narrow screens
- Touch-friendly buttons and inputs
- Collapsible sections
- Optimized form layouts

### Desktop View
- Side-by-side layout (form + summary)
- Sticky order summary sidebar
- Larger interactive elements
- Better use of screen space

---

## Error Handling

### Common Errors

1. **Empty Cart**
   ```javascript
   if (!cartItems || cartItems.length === 0) {
     navigate('/cart')
     return null
   }
   ```

2. **No Address Selected**
   ```javascript
   if (!selectedAddress) {
     toast.error('Please select a shipping address')
     return
   }
   ```

3. **Insufficient Stock**
   - Backend validates stock before order creation
   - Returns error if insufficient

4. **Payment Validation**
   - Validates payment method selection
   - Ensures all required fields present

---

## Database Migrations

To use this checkout system, ensure you run migrations:

```bash
cd backend
python manage.py makemigrations
python manage.py migrate
```

---

## Testing

### Manual Testing Checklist

- [ ] Add items to cart
- [ ] Navigate to checkout (logged in)
- [ ] Add new shipping address
- [ ] Select shipping address
- [ ] Navigate to payment step
- [ ] Select different payment methods
- [ ] Navigate to review step
- [ ] Verify all details are correct
- [ ] Add order notes
- [ ] Place order
- [ ] Verify order confirmation page
- [ ] Check order in "My Orders"
- [ ] Verify order details page

### Test Data
```python
# Create test shipping address
{
    "full_name": "Test User",
    "phone_number": "+1 555-0100",
    "address_line1": "123 Test Street",
    "city": "Test City",
    "state": "TS",
    "postal_code": "12345",
    "country": "Test Country"
}
```

---

## Future Enhancements

### Potential Improvements

1. **Real Payment Integration**
   - Stripe integration
   - PayPal SDK
   - Square payment

2. **Multiple Shipping Options**
   - Standard shipping
   - Express shipping
   - Overnight delivery

3. **Promo Codes**
   - Discount codes
   - Coupon system
   - Referral discounts

4. **Guest Checkout**
   - Checkout without registration
   - Email-based order tracking

5. **Order Tracking**
   - Real-time tracking
   - SMS notifications
   - Email updates

6. **Saved Payment Methods**
   - Store payment details (tokenized)
   - One-click checkout
   - Default payment method

7. **Delivery Time Slots**
   - Choose delivery date/time
   - Calendar integration
   - Availability checking

8. **Multiple Addresses per Order**
   - Ship to different addresses
   - Gift orders
   - Split shipments

---

## Troubleshooting

### Issue: Order not creating
**Solution**: Check Django logs for errors. Ensure:
- Cart has items
- Stock is available
- User is authenticated
- All required fields present

### Issue: Shipping address not saving
**Solution**: Verify:
- All required fields filled
- Phone number format
- User is authenticated

### Issue: Cart empty after failed order
**Solution**: Cart is only cleared on successful order. If order fails, cart should remain intact.

### Issue: Payment status stuck on "pending"
**Solution**: This is expected for simulated payments. In production, implement actual payment webhooks.

---

## Support

For issues or questions about the checkout process:
1. Check Django error logs: `backend/mysite/logs/`
2. Check browser console for frontend errors
3. Review network tab in DevTools for API calls
4. Ensure backend and frontend are running

---

## Summary

The checkout process provides:
- ✅ Multi-step wizard interface
- ✅ Shipping address management
- ✅ Multiple payment methods (simulated)
- ✅ Order review and confirmation
- ✅ Comprehensive order details page
- ✅ Order status tracking
- ✅ Responsive design
- ✅ Full backend/frontend integration

The system is ready for use in development/demo and can be extended with real payment processing for production use.

