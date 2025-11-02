# How to Update Order Status - Admin Tutorial

## 🎯 Step-by-Step Guide

There are **2 ways** to update order status in the admin panel:
1. **Bulk Actions** - Update multiple orders at once (FAST ⚡)
2. **Individual Edit** - Update one order with details (DETAILED 🔍)

---

## Method 1: Bulk Actions (Recommended for Multiple Orders)

### Step 1: Access Orders Admin

1. Open your browser
2. Go to: `http://localhost:8000/admin/`
3. Login with your admin credentials
4. Click on **"Orders"** under the ORDERS section
5. Click on **"Orders"** again to see the list

**URL:** `http://localhost:8000/admin/orders/order/`

### Step 2: See the Orders List

You'll see a table with columns:
```
┌─────────────────────────────────────────────────────────────────┐
│ ORDER NUMBER    CUSTOMER        TOTAL    STATUS    PAYMENT      │
├─────────────────────────────────────────────────────────────────┤
│ □ ORD-ABC123    user@mail.com  $50.00   PENDING   PENDING      │
│ □ ORD-DEF456    john@mail.com  $75.00   PENDING   PENDING      │
│ □ ORD-GHI789    jane@mail.com  $100.00  PROCESSING PAID        │
└─────────────────────────────────────────────────────────────────┘
```

### Step 3: Select Orders

- **Single Order**: Check the checkbox ☑ next to one order
- **Multiple Orders**: Check multiple checkboxes ☑☑☑
- **All Orders**: Check the checkbox in the header

```
┌─────────────────────────────────────────────────────────────────┐
│ ☑ ORDER NUMBER    CUSTOMER        TOTAL    STATUS    PAYMENT    │
├─────────────────────────────────────────────────────────────────┤
│ ☑ ORD-ABC123    user@mail.com  $50.00   PENDING   PENDING      │
│ ☑ ORD-DEF456    john@mail.com  $75.00   PENDING   PENDING      │
│ □ ORD-GHI789    jane@mail.com  $100.00  PROCESSING PAID        │
└─────────────────────────────────────────────────────────────────┘
    ↑ Selected (2 orders selected)
```

### Step 4: Choose Bulk Action

At the top of the page, you'll see:

```
┌──────────────────────────────────────────────┐
│ Action: [▼ Select an action          ] [Go] │
└──────────────────────────────────────────────┘
```

Click the dropdown and you'll see:

```
Action: ▼
    ├─ Mark as Processing
    ├─ Mark as Shipped
    ├─ Mark as Delivered
    ├─ Mark as Cancelled
    ├─ Mark as Paid
    └─ Delete selected orders
```

### Step 5: Select Action

Choose the action you want:

**📋 Mark as Processing** - Order is being prepared
- Use when: You start working on the order
- Status: `pending` → `processing`

**📦 Mark as Shipped** - Order has been sent
- Use when: You've shipped the package
- Status: `processing` → `shipped`
- Auto-sets: `shipped_at` timestamp

**✅ Mark as Delivered** - Order reached customer
- Use when: Delivery is confirmed
- Status: `shipped` → `delivered`
- Auto-sets: `delivered_at` timestamp

**❌ Mark as Cancelled** - Order was cancelled
- Use when: Order needs to be cancelled
- Status: any → `cancelled`

**💳 Mark as Paid** - Payment received
- Use when: Payment is confirmed
- Payment Status: `pending` → `paid`

### Step 6: Execute Action

1. Click **"Go"** button
2. See confirmation message at the top:
   ```
   ✓ Successfully marked 2 order(s) as processing.
   ```

### Step 7: Verify Changes

- Status badges will update immediately
- Color will change based on new status
- Customers can now see the updated status on their "My Orders" page

---

## Method 2: Individual Edit (Detailed Update)

### Step 1: Access Order Detail

1. Go to Orders list: `http://localhost:8000/admin/orders/order/`
2. **Click on the Order Number** (e.g., "ORD-ABC123")

### Step 2: Edit Order Form

You'll see a detailed form:

```
┌─────────────────────────────────────────────────────────┐
│ Change Order                                             │
├─────────────────────────────────────────────────────────┤
│                                                          │
│ ORDER INFORMATION                                        │
│ ─────────────────────────────────────────────────────   │
│ Order number: ORD-ABC123DEF456  (read-only)            │
│ User: customer@example.com                              │
│                                                          │
│ Status: [▼ Pending              ]  ← CHANGE THIS       │
│         - Pending                                       │
│         - Processing                                    │
│         - Shipped                                       │
│         - Delivered                                     │
│         - Cancelled                                     │
│         - Refunded                                      │
│                                                          │
│ Payment status: [▼ Pending       ]                     │
│ Payment method: Cash on Delivery                        │
│                                                          │
│ SHIPPING INFORMATION                                     │
│ ─────────────────────────────────────────────────────   │
│ Tracking number: [___________________]  ← ADD TRACKING  │
│                                                          │
└─────────────────────────────────────────────────────────┘
```

### Step 3: Update Status

1. Click on **"Status"** dropdown
2. Select new status from the list
3. (Optional) Add **Tracking Number** if shipping
4. (Optional) Add **Notes** in the notes field

### Step 4: Save Changes

Click **"SAVE"** button at the bottom of the page

Options:
- **Save and continue editing** - Save and stay on this page
- **Save and add another** - Save and create new order
- **Save** - Save and return to list

### Step 5: Status History Created

✅ **Automatically created:**
- Status history entry
- Records your username
- Adds timestamp
- Notes: "Status changed from Pending to Processing"

View history by scrolling down to **"Order status histories"** section on the same page.

---

## 📊 Status History Section

After updating, scroll down on the order detail page to see:

```
┌─────────────────────────────────────────────────────────┐
│ ORDER STATUS HISTORIES                                   │
├─────────────────────────────────────────────────────────┤
│                                                          │
│ Status: Delivered                                        │
│ Notes: Order delivered                                   │
│ Changed by: admin@example.com                           │
│ Created at: Oct. 31, 2025, 3:00 PM                     │
│                                                          │
│ Status: Shipped                                          │
│ Notes: Order shipped by admin                           │
│ Changed by: admin@example.com                           │
│ Created at: Oct. 30, 2025, 10:00 AM                    │
│                                                          │
│ Status: Processing                                       │
│ Notes: Status updated by admin                          │
│ Changed by: admin@example.com                           │
│ Created at: Oct. 30, 2025, 9:00 AM                     │
│                                                          │
│ Status: Pending                                          │
│ Notes: Order placed                                      │
│ Changed by: customer@example.com                        │
│ Created at: Oct. 29, 2025, 5:30 PM                     │
└─────────────────────────────────────────────────────────┘
```

---

## 🎬 Quick Example: Shipping an Order

### Scenario: You need to ship Order #ORD-ABC123

**Quick Way (Bulk Action):**
1. Go to Orders admin
2. Check ☑ the order
3. Action → "Mark as Shipped"
4. Click "Go"
5. ✅ Done in 10 seconds!

**Detailed Way (With Tracking):**
1. Click on "ORD-ABC123"
2. Status → Select "Shipped"
3. Tracking number → Enter: "1Z999AA10123456784"
4. Click "Save"
5. ✅ Done with tracking number!

**What Happens:**
- Order status: `pending` → `shipped`
- `shipped_at`: Set to current time
- History entry: Created automatically
- Customer sees: 📦 SHIPPED badge
- Tracking number: Visible to customer

---

## 💡 Best Practices

### When to Use Each Status

**⏳ Pending**
- Order just placed
- Awaiting your action
- Default status

**⚙️ Processing**
- You've started working on it
- Preparing items
- Packing order

**📦 Shipped**
- Package sent to customer
- ✅ Always add tracking number!
- Customer can track delivery

**✅ Delivered**
- Customer received the order
- Order complete
- Happy customer! 🎉

**❌ Cancelled**
- Order needs to be cancelled
- Refund if already paid
- Notify customer

**💰 Refunded**
- Money returned to customer
- After cancellation
- Keep for records

### Tips for Efficiency

1. **Use Bulk Actions** for multiple orders
   - Select all processing orders
   - Mark as shipped together
   - Saves time!

2. **Always Add Tracking Numbers**
   - Reduces "Where's my order?" questions
   - Customers can track themselves
   - Professional service

3. **Update Promptly**
   - Don't leave orders in "pending"
   - Keep customers informed
   - Builds trust

4. **Check Status History**
   - See who changed what
   - Audit trail for disputes
   - Training reference

---

## 🔍 Finding Orders

### Filters (Right Sidebar)

```
┌────────────────────┐
│ FILTER             │
├────────────────────┤
│ By status          │
│ - Pending (5)      │
│ - Processing (3)   │
│ - Shipped (2)      │
│ - Delivered (10)   │
│                    │
│ By payment status  │
│ - Pending (8)      │
│ - Paid (12)        │
│                    │
│ By date            │
│ - Today (3)        │
│ - Past 7 days (8)  │
│ - This month (15)  │
└────────────────────┘
```

### Search Bar (Top of Page)

Search by:
- Order number: `ORD-ABC123`
- Customer email: `customer@example.com`
- Customer name: `John Doe`
- Tracking number: `1Z999AA10`

---

## 📱 Customer View

After you update the status, customers will see:

### On Orders Page (`/orders`)
```
┌─────────────────────────────────────────────┐
│ Order #ORD-ABC123                            │
│ 📦 SHIPPED  ← Updated status!               │
│                                              │
│ 📅 October 30, 2025                         │
│ 📦 3 item(s)                                │
│ 💳 CASH ON DELIVERY                         │
│                                              │
│ Progress: [███████░░░] 75%  ← Progress!    │
│                                              │
│ $50.00    Payment: PENDING                  │
└─────────────────────────────────────────────┘
```

### On Order Detail Page
- Status badge updated
- Timeline shows history
- Tracking number visible
- Timestamps shown

---

## 🆘 Troubleshooting

### Problem: Can't find Orders menu

**Solution:**
1. Make sure you're logged in as admin
2. Check URL: `http://localhost:8000/admin/`
3. Look for "ORDERS" section in left sidebar
4. If not visible, check admin permissions

### Problem: Action dropdown is empty

**Solution:**
1. You must select at least one order first ☑
2. Then the actions will appear
3. If still empty, refresh the page

### Problem: Status not changing

**Solution:**
1. Check you clicked "Go" button
2. Look for error message at top
3. Verify you have edit permissions
4. Try refreshing the page

### Problem: Customer not seeing update

**Solution:**
1. Status is updated immediately in database
2. Customer needs to refresh their page
3. Or click the "Refresh" button on Orders page
4. Check customer is logged in

---

## 📋 Quick Reference Card

### Bulk Actions Shortcuts

| What You Want | Action to Use | Result |
|---------------|--------------|---------|
| Start preparing orders | Mark as Processing | Status → Processing |
| Ship orders | Mark as Shipped | Status → Shipped + timestamp |
| Confirm delivery | Mark as Delivered | Status → Delivered + timestamp |
| Cancel orders | Mark as Cancelled | Status → Cancelled |
| Confirm payment | Mark as Paid | Payment → Paid |

### Status Flow

```
Pending → Processing → Shipped → Delivered ✓
           ↓
        Cancelled
           ↓
        Refunded
```

---

## 🎯 Summary

### To Update Order Status:

**QUICK (Bulk):**
1. Admin → Orders → Orders
2. Select order(s) ☑
3. Action → Choose status
4. Click "Go"

**DETAILED (Individual):**
1. Admin → Orders → Orders
2. Click order number
3. Change "Status" dropdown
4. Add tracking (optional)
5. Click "Save"

**RESULT:**
- ✅ Status updated
- ✅ History created
- ✅ Customer can see it
- ✅ Timestamp recorded

---

## 🚀 Ready to Start!

1. **Open admin panel**: `http://localhost:8000/admin/`
2. **Go to Orders**: Click "Orders" → "Orders"
3. **Select an order**: Check the box ☑
4. **Choose action**: Dropdown → Select status
5. **Click Go**: Done! ✅

**Try it now with your first order!** 🎉

---

Need more help? Check:
- `ORDER_STATUS_MANAGEMENT_GUIDE.md` - Complete guide
- `ORDER_STATUS_QUICK_START.md` - Quick start guide

