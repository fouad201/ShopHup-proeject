# E-Commerce Frontend

A modern, full-featured e-commerce frontend built with React, Vite, Redux Toolkit, and Tailwind CSS.

## 🚀 Features

### Customer Features
- **Product Browsing**: Browse products with advanced filtering and search
- **Product Details**: View detailed product information with image gallery
- **Shopping Cart**: Add, update, and remove items from cart
- **Wishlist**: Save favorite products for later
- **Checkout**: Complete purchase with shipping address management
- **Order Tracking**: View order history and track order status
- **User Authentication**: Secure login and registration
- **Profile Management**: Update personal information

### Seller Features
- **Seller Dashboard**: View sales statistics and analytics
- **Product Management**: Create, edit, and delete products
- **Order Management**: View and update order status
- **Inventory Tracking**: Monitor product stock levels

## 🛠️ Tech Stack

- **React 18** - UI library
- **Vite** - Build tool and dev server
- **Redux Toolkit** - State management
- **React Router** - Routing
- **Tailwind CSS** - Styling
- **Axios** - HTTP client
- **React Hot Toast** - Notifications
- **React Icons** - Icon library

## 📦 Installation

1. **Install Dependencies**
```bash
cd frontend
npm install
```

2. **Environment Setup**
Create a `.env` file in the frontend directory:
```env
VITE_API_URL=http://localhost:8000/api
```

3. **Start Development Server**
```bash
npm run dev
```

The app will be available at `http://localhost:3000`

## 🏗️ Project Structure

```
frontend/
├── public/                 # Static assets
├── src/
│   ├── components/        # Reusable components
│   │   ├── common/       # Common UI components
│   │   ├── layout/       # Layout components (Header, Footer)
│   │   └── products/     # Product-specific components
│   ├── pages/            # Page components
│   │   ├── auth/         # Authentication pages
│   │   └── seller/       # Seller dashboard pages
│   ├── services/         # API service layer
│   │   ├── api.js        # Axios configuration
│   │   ├── authService.js
│   │   ├── productService.js
│   │   ├── cartService.js
│   │   ├── orderService.js
│   │   └── profileService.js
│   ├── store/            # Redux store
│   │   ├── slices/       # Redux slices
│   │   └── store.js      # Store configuration
│   ├── App.jsx           # Main app component
│   ├── main.jsx          # Entry point
│   └── index.css         # Global styles
├── index.html
├── package.json
├── vite.config.js
└── tailwind.config.js
```

## 🔑 Key Components

### State Management (Redux)
- **authSlice**: User authentication and profile
- **productSlice**: Product data and operations
- **cartSlice**: Shopping cart management
- **orderSlice**: Order and shipping operations
- **profileSlice**: Wishlist and user preferences

### API Services
All API calls are centralized in service files:
- Automatic token refresh
- Error handling
- Request/response interceptors

### Protected Routes
- `ProtectedRoute`: Requires authentication
- `SellerRoute`: Requires seller account

## 🎨 Design System

### Colors
- **Primary**: Green (#22c55e)
- **Accent**: Custom primary shades
- **Gray Scale**: Tailwind defaults

### Components
- **Button**: Primary, Secondary, Outline, Danger variants
- **Input**: Form input with validation
- **Card**: Container with hover effects
- **Modal**: Accessible modal dialogs
- **Loading**: Spinner component

## 📱 Pages

### Public Pages
- `/` - Home page
- `/products` - Product listing
- `/products/:slug` - Product details
- `/login` - Login page
- `/register` - Registration page

### Customer Pages (Protected)
- `/cart` - Shopping cart
- `/checkout` - Checkout process
- `/orders` - Order history
- `/orders/:orderNumber` - Order details
- `/wishlist` - Saved products
- `/profile` - User profile

### Seller Pages (Seller Only)
- `/seller/dashboard` - Dashboard with stats
- `/seller/products` - Product list
- `/seller/products/create` - Add product
- `/seller/products/edit/:slug` - Edit product
- `/seller/orders` - Order management

## 🔌 API Integration

The frontend connects to the Django backend at `/api/`:

### Authentication Endpoints
- `POST /api/accounts/register/` - Register
- `POST /api/accounts/login/` - Login
- `POST /api/accounts/logout/` - Logout
- `GET /api/accounts/profile/` - Get profile

### Product Endpoints
- `GET /api/products/` - List products
- `GET /api/products/:slug/` - Get product
- `POST /api/products/create/` - Create (seller)
- `PUT /api/products/update/:slug/` - Update (seller)

### Cart Endpoints
- `GET /api/orders/cart/` - Get cart
- `POST /api/orders/cart/add/` - Add to cart
- `PUT /api/orders/cart/update/:id/` - Update item
- `DELETE /api/orders/cart/remove/:id/` - Remove item

### Order Endpoints
- `POST /api/orders/checkout/` - Place order
- `GET /api/orders/orders/` - List orders
- `GET /api/orders/orders/:number/` - Order details

## 🚀 Build for Production

```bash
npm run build
```

The production build will be in the `dist/` directory.

## 🧪 Development Tips

### Hot Module Replacement
Vite provides fast HMR. Changes reflect instantly without full page reload.

### Redux DevTools
Install Redux DevTools extension to inspect state changes.

### Tailwind JIT
Tailwind's JIT mode generates styles on-demand for fast builds.

## 📝 Environment Variables

- `VITE_API_URL` - Backend API URL (default: http://localhost:8000/api)

## 🔧 Configuration Files

- `vite.config.js` - Vite configuration with proxy setup
- `tailwind.config.js` - Tailwind CSS customization
- `postcss.config.js` - PostCSS configuration

## 🎯 Future Enhancements

- [ ] Product reviews and ratings
- [ ] Advanced search with filters
- [ ] Payment gateway integration
- [ ] Real-time order tracking
- [ ] Email notifications
- [ ] Social media sharing
- [ ] Product comparison
- [ ] Multi-currency support

## 📄 License

This project is part of a full-stack e-commerce application.

## 🤝 Contributing

1. Follow the existing code structure
2. Use functional components with hooks
3. Follow Tailwind CSS conventions
4. Keep components small and reusable
5. Use meaningful variable names
6. Add comments for complex logic

## 💡 Support

For issues or questions, please refer to the backend API documentation in the `backend/` directory.




