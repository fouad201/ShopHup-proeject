# Quick Start Guide

## 🎯 Get Started in 3 Steps

### 1. Install Dependencies
```bash
cd frontend
npm install
```

### 2. Configure Environment
The `.env` file is already set up with:
```
VITE_API_URL=http://localhost:8000/api
```

### 3. Start Development Server
```bash
npm run dev
```

Visit `http://localhost:3000` 🎉

## 🔗 Backend Setup

Make sure your Django backend is running on `http://localhost:8000`:

```bash
cd backend/mysite
python manage.py runserver
```

## 📋 Test Accounts

### Customer Account
Register a new account at `/register`

### Seller Account
1. Register with "I want to sell products" checkbox checked
2. Or upgrade existing account in Profile page

## 🧭 Main Routes

### Customer
- `/` - Home
- `/products` - Browse products
- `/cart` - Shopping cart
- `/checkout` - Complete purchase
- `/orders` - Order history
- `/wishlist` - Saved items
- `/profile` - Account settings

### Seller
- `/seller/dashboard` - Overview & stats
- `/seller/products` - Manage products
- `/seller/products/create` - Add new product
- `/seller/orders` - Manage orders

## 🎨 Design Features

✅ Shopify-inspired clean design
✅ Responsive mobile-first layout
✅ Smooth animations and transitions
✅ Modern Tailwind CSS styling
✅ Intuitive user experience

## 🛠️ Tech Stack

- **React 18** + **Vite** - Lightning fast development
- **Redux Toolkit** - Predictable state management
- **Tailwind CSS** - Utility-first styling
- **React Router** - Client-side routing
- **Axios** - API communication
- **React Icons** - Beautiful icons

## 📦 What's Included

### 50+ Components & Pages
- Reusable UI components
- Product cards and filters
- Shopping cart system
- Checkout flow
- Order management
- Seller dashboard
- Authentication pages

### Complete Redux Store
- Auth state management
- Product catalog
- Cart operations
- Order tracking
- Wishlist management

### Professional Features
- Auto token refresh
- Protected routes
- Error handling
- Loading states
- Toast notifications
- Form validation

## 🚀 Production Build

```bash
npm run build
npm run preview
```

## 💡 Tips

1. **State Persistence**: User auth persists in localStorage
2. **Hot Reload**: Changes update instantly
3. **Redux DevTools**: Install browser extension to debug state
4. **Tailwind IntelliSense**: Install VS Code extension for autocomplete

## 🔥 Key Features Implemented

### Customer Experience
- ✅ Product browsing with filters
- ✅ Advanced search
- ✅ Product details with gallery
- ✅ Add to cart
- ✅ Wishlist
- ✅ Checkout with address
- ✅ Order tracking
- ✅ Profile management

### Seller Experience
- ✅ Dashboard with analytics
- ✅ Product CRUD operations
- ✅ Order management
- ✅ Status updates
- ✅ Inventory tracking

## 📚 Learn More

- See `README.md` for detailed documentation
- Check `src/services/` for API integration
- Explore `src/store/slices/` for state management
- Review `src/components/` for reusable components

## 🐛 Troubleshooting

**Issue**: Can't connect to backend
- Solution: Ensure Django server is running on port 8000

**Issue**: CORS errors
- Solution: Check Django CORS settings include localhost:3000

**Issue**: 401 Unauthorized
- Solution: Clear localStorage and login again

## 🎓 Next Steps

1. Explore the codebase
2. Customize colors in `tailwind.config.js`
3. Add more features
4. Deploy to production

Happy coding! 🚀




