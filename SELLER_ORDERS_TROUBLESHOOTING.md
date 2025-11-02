# 🔧 Seller Orders Troubleshooting Guide

## ❌ Error: "Failed to fetch orders"

### Most Common Causes

1. **❌ You're not logged in as a seller**
2. **❌ Your account doesn't have seller permissions**
3. **❌ Backend server is not running**
4. **❌ Authentication token expired**

---

## 🔍 Step 1: Check Browser Console

1. **Open browser console** (Press `F12`)
2. **Go to Console tab**
3. **Look for these error messages:**

```
❌ Failed to fetch orders: ...
❌ Error response: {...}
❌ Error status: 403 or 401
```

### What the Status Codes Mean:

| Status Code | Meaning | Solution |
|-------------|---------|----------|
| **403** | Permission Denied - Not a seller | Upgrade to seller account |
| **401** | Unauthorized - Not logged in | Login again |
| **500** | Server Error | Check backend logs |
| **Network Error** | Backend not running | Start backend server |

---

## ✅ Step 2: Verify You're a Seller

### Option A: Check in Browser Console

1. Open Console (F12)
2. Type:
```javascript
localStorage.getItem('accessToken')
```
3. If you see a token, you're logged in
4. Check user data:
```javascript
// This should show user info including is_seller
JSON.parse(localStorage.getItem('user'))
```

Look for `"is_seller": true`

### Option B: Check Backend Response

In the browser console, check the error response:
```
❌ Error response: {detail: "You must be a seller to perform this action."}
```

If you see this message, **you're not a seller yet!**

---

## 🎯 Step 3: Become a Seller

You have **3 options** to become a seller:

### **Option 1: Upgrade Your Existing Account (Easiest)**

**Via API:**
```bash
# Using curl
curl -X POST http://localhost:8000/api/accounts/become_seller/ \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"

# Using Postman/Thunder Client
POST http://localhost:8000/api/accounts/become_seller/
Headers:
  Authorization: Bearer YOUR_ACCESS_TOKEN
```

**Via Django Admin (If you have admin access):**
1. Go to: `http://localhost:8000/admin/`
2. Login as admin
3. Go to "Users"
4. Find your user
5. Check the "Is seller" checkbox
6. Save

**Response (Success):**
```json
{
  "success": true,
  "message": "You are now a seller! You can start adding products.",
  "user": {
    "is_seller": true,
    ...
  }
}
```

### **Option 2: Register New Seller Account**

```bash
POST http://localhost:8000/api/accounts/register_seller/
Content-Type: application/json

{
  "first_name": "Your",
  "last_name": "Name",
  "email": "seller@example.com",
  "mobile_phone": "1234567890",
  "password": "YourPassword123!",
  "password2": "YourPassword123!"
}
```

### **Option 3: Register Normal User with Seller Flag**

```bash
POST http://localhost:8000/api/accounts/register/
Content-Type: application/json

{
  "first_name": "Your",
  "last_name": "Name",
  "email": "user@example.com",
  "mobile_phone": "1234567890",
  "password": "YourPassword123!",
  "password2": "YourPassword123!",
  "is_seller": true
}
```

---

## 🔄 Step 4: Refresh and Retry

After becoming a seller:

1. **Logout and login again** (important!)
2. **Check your profile** to confirm `is_seller: true`
3. **Go to seller dashboard:** `/seller/dashboard`
4. **Go to seller orders:** `/seller/orders`

---

## 🧪 Complete Testing Flow

### Test 1: Verify Backend is Running

```bash
# Test if backend is accessible
curl http://localhost:8000/api/

# Expected: Some response (not connection error)
```

### Test 2: Verify Authentication

```bash
# Test if you're authenticated
curl http://localhost:8000/api/accounts/profile/ \
  -H "Authorization: Bearer YOUR_TOKEN"

# Expected: Your user data with is_seller field
```

### Test 3: Verify Seller Status

```bash
# Test seller dashboard endpoint
curl http://localhost:8000/api/orders/seller/dashboard/ \
  -H "Authorization: Bearer YOUR_TOKEN"

# If 403 error: You're not a seller
# If success: You are a seller!
```

### Test 4: Verify Orders Endpoint

```bash
# Test seller orders endpoint
curl http://localhost:8000/api/orders/seller/orders/ \
  -H "Authorization: Bearer YOUR_TOKEN"

# Expected: List of orders (or empty array if no orders)
```

---

## 🐛 Common Specific Errors

### Error 1: "You must be a seller to perform this action"

**Cause:** User account doesn't have `is_seller = True`

**Solution:**
```bash
# Become a seller
POST /api/accounts/become_seller/
Authorization: Bearer YOUR_TOKEN
```

Then **logout and login again** to refresh your session.

---

### Error 2: "Failed to fetch orders" with status 401

**Cause:** Not logged in or token expired

**Solution:**
1. Check if token exists:
```javascript
localStorage.getItem('accessToken')
```

2. If no token, login again:
```bash
POST /api/accounts/login/
{
  "email": "your@email.com",
  "password": "yourpassword"
}
```

3. If token exists but still 401, token might be expired. Login again.

---

### Error 3: "Network Error" or "Failed to fetch"

**Cause:** Backend server not running

**Solution:**
1. Start the backend server:
```bash
cd backend/mysite
python manage.py runserver
```

2. Verify it's running:
```bash
curl http://localhost:8000/admin/
```

---

### Error 4: CORS Error

**Cause:** Frontend and backend on different origins without CORS configured

**Solution:**
Check `backend/mysite/mysite/settings.py`:
```python
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
```

---

## 📝 Quick Checklist

Use this checklist to debug "Failed to fetch orders":

- [ ] Backend server is running (`python manage.py runserver`)
- [ ] Frontend is running (`npm run dev`)
- [ ] You're logged in (check `localStorage.getItem('accessToken')`)
- [ ] Your account is a seller (check `is_seller` in user data)
- [ ] Token is not expired (try logout/login)
- [ ] No CORS errors in console
- [ ] Network tab shows request was made
- [ ] Check response status code (403 = not seller, 401 = not authenticated)

---

## 🎓 How to Check Everything is Working

### Method 1: Using Browser

1. **Open Developer Tools** (F12)
2. **Go to Network tab**
3. **Refresh seller orders page**
4. **Look for request to** `/api/orders/seller/orders/`
5. **Check the response:**
   - Status 200 ✅ = Success
   - Status 403 ❌ = Not a seller
   - Status 401 ❌ = Not authenticated
   - Status 500 ❌ = Server error

### Method 2: Using API Testing Tool (Postman/Thunder Client)

**Step 1: Login**
```
POST http://localhost:8000/api/accounts/login/
Body:
{
  "email": "your@email.com",
  "password": "password"
}

Save the "access" token from response
```

**Step 2: Check Profile**
```
GET http://localhost:8000/api/accounts/profile/
Headers:
  Authorization: Bearer {access_token}

Check: is_seller should be true
```

**Step 3: Become Seller (if needed)**
```
POST http://localhost:8000/api/accounts/become_seller/
Headers:
  Authorization: Bearer {access_token}
```

**Step 4: Get Orders**
```
GET http://localhost:8000/api/orders/seller/orders/
Headers:
  Authorization: Bearer {access_token}

Expected: List of orders
```

---

## 🚀 Quick Fix Commands

If you just want to quickly become a seller and test:

### Using Django Shell:
```bash
cd backend/mysite
python manage.py shell
```

```python
from accounts.models import CustomUser

# Find your user
user = CustomUser.objects.get(email='your@email.com')

# Make them a seller
user.is_seller = True
user.save()

print(f"✅ {user.email} is now a seller!")
```

### Using Django Admin:
1. Go to `http://localhost:8000/admin/`
2. Login
3. Go to Users
4. Find your user
5. Check "Is seller"
6. Save

### Using API:
```bash
# Get your token first (from localStorage or login)
TOKEN="your_access_token_here"

# Become seller
curl -X POST http://localhost:8000/api/accounts/become_seller/ \
  -H "Authorization: Bearer $TOKEN"
```

---

## 💡 After Fixing

Once you've become a seller:

1. **Logout from the app**
2. **Login again** (important - refreshes your user data)
3. **Go to:** `/seller/dashboard`
4. **Should see:** Your dashboard with stats
5. **Go to:** `/seller/orders`
6. **Should see:** Your orders (or "No orders yet" if none)

---

## 📞 Still Not Working?

Check these:

1. **Browser Console Errors:**
   - F12 → Console tab
   - Look for red error messages
   - Copy and check the error

2. **Backend Logs:**
   - Check terminal running Django
   - Look for Python errors
   - Check for 403, 401, 500 errors

3. **Database:**
   - Verify user exists: `python manage.py shell`
   - Check `is_seller` field in database

4. **Permissions:**
   - Check `products/permissions.py` has `IsSeller` class
   - Check views use `@permission_classes([IsSeller])`

---

## ✅ Success Indicators

You'll know it's working when:

✅ Seller dashboard loads without errors
✅ Seller orders page shows orders (or "No orders yet")
✅ No 403 errors in console
✅ Can update order status
✅ Can view order details

---

**Remember:** After becoming a seller, always logout and login again to refresh your session!

