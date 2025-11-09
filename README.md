# 🛒 ShopHub - Full-Stack E-Commerce Platform

A modern, fully-featured e-commerce platform built with Django REST Framework and React, featuring user authentication, seller management, shopping cart, checkout, and mobile-responsive design.

![Platform](https://img.shields.io/badge/Platform-Web-blue)
![Backend](https://img.shields.io/badge/Backend-Django-green)
![Frontend](https://img.shields.io/badge/Frontend-React-61dafb)
![Mobile](https://img.shields.io/badge/Mobile-Responsive-orange)
![Status](https://img.shields.io/badge/Status-Production%20Ready-success)

## 🌟 Features

### 👥 User Features
- **Authentication System**
  - User registration with email verification
  - Secure login/logout with JWT tokens
  - Password reset via email
  - Profile management with password change
  - Address management

- **Shopping Experience**
  - Browse products with advanced filtering
  - Search functionality
  - Product detail pages with image galleries
  - Add to cart and wishlist
  - Category browsing
  - Featured and popular products

- **Checkout & Orders**
  - Multi-step checkout process
  - Multiple shipping addresses
  - Multiple payment methods (simulated)
  - Order tracking
  - Order history
  - Order status updates

### 🏪 Seller Features
- **Seller Dashboard**
  - Revenue analytics
  - Order management
  - Product management
  - Sales statistics

- **Product Management**
  - Create/Edit/Delete products
  - Multiple image uploads
  - Inventory management
  - Product approval system
  - Discount and pricing

- **Order Management**
  - View customer orders
  - Update order status
  - Track shipped/delivered orders
  - Order details and customer information

### 🎨 Design & UX
- **Fully Mobile Responsive**
  - Optimized for all screen sizes (320px - 1920px+)
  - Touch-friendly interface
  - Mobile-first design approach
  - Smooth animations and transitions

- **Modern UI**
  - Clean and intuitive interface
  - Tailwind CSS styling
  - Consistent design system
  - Loading states and error handling

## 🛠️ Tech Stack

### Backend
- **Framework:** Django 5.0+ & Django REST Framework
- **Database:** SQLite (Development) / PostgreSQL (Production Ready)
- **Authentication:** JWT (Simple JWT)
- **Email:** SendGrid SMTP
- **Image Handling:** Pillow
- **CORS:** django-cors-headers

### Frontend
- **Framework:** React 18+
- **Routing:** React Router DOM v6
- **State Management:** Redux Toolkit
- **Styling:** Tailwind CSS
- **HTTP Client:** Axios
- **Icons:** React Icons (Feather Icons)
- **Notifications:** React Hot Toast
- **Build Tool:** Vite

## 📦 Installation

### Prerequisites
- Python 3.10+
- Node.js 16+
- pip
- npm or yarn

### Backend Setup

1. **Clone the repository**
   ```bash
   git clone https://github.com/fouad201/ShopHup-proeject.git
   cd ShopHup-proeject
   ```

2. **Set up Python virtual environment**
   ```bash
   cd backend
   python -m venv venv
   
   # Windows
   venv\Scripts\activate
   
   # macOS/Linux
   source venv/bin/activate
   ```

3. **Install dependencies**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure environment variables**
   
   Update `mysite/settings.py` with your settings:
   - `SECRET_KEY`: Your Django secret key
   - `DEBUG`: Set to `False` for production
   - `ALLOWED_HOSTS`: Add your domain
   - SendGrid configuration for email

5. **Run migrations**
   ```bash
   cd mysite
   python manage.py migrate
   ```

6. **Create superuser**
   ```bash
   python manage.py createsuperuser
   ```

7. **Run the development server**
   ```bash
   python manage.py runserver
   ```

   Backend will be available at `http://127.0.0.1:8000`

### Frontend Setup

1. **Navigate to frontend directory**
   ```bash
   cd frontend
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Configure API endpoint**
   
   Update `src/services/api.js` if needed:
   ```javascript
   const API_URL = 'http://127.0.0.1:8000/api';
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

   Frontend will be available at `http://localhost:5173`

## 🚀 Usage

### Creating Your First Product

1. **Register as a seller**
   - Go to `/register` and select "Register as Seller"
   - Verify your email

2. **Access Seller Dashboard**
   - Login and navigate to Seller Dashboard
   - Click "Add New Product"

3. **Fill in product details**
   - Upload images
   - Set price and stock
   - Add description
   - Submit for approval (if enabled)

### Making a Purchase

1. **Browse products**
   - Use filters and search
   - Click on a product for details

2. **Add to cart**
   - Select quantity
   - Click "Add to Cart"

3. **Checkout**
   - Review cart items
   - Add shipping address
   - Select payment method
   - Place order

4. **Track order**
   - View order status in "My Orders"

## 📱 Mobile Responsiveness

The platform is fully optimized for mobile devices:

- ✅ Responsive layouts for all screen sizes
- ✅ Touch-friendly buttons (44x44px minimum)
- ✅ Mobile-optimized navigation
- ✅ Stack layouts on small screens
- ✅ Optimized images for mobile
- ✅ Fast performance on 3G networks

**Tested on:**
- iPhone SE, 12, 13, 14 Pro Max
- Samsung Galaxy S21
- iPad Mini, iPad Pro
- Various Android devices

## 🔐 Security Features

- JWT token-based authentication
- Email verification required
- Password reset with secure tokens
- CSRF protection
- SQL injection prevention
- XSS protection
- Secure password hashing (PBKDF2)
- HTTPS ready (production)

## 📊 API Documentation

### Authentication Endpoints
```
POST   /api/accounts/register/          - Register new user
POST   /api/accounts/login/             - Login user
POST   /api/accounts/logout/            - Logout user
GET    /api/accounts/profile/           - Get user profile
PUT    /api/accounts/profile/           - Update profile
POST   /api/accounts/password_reset/    - Request password reset
POST   /api/accounts/password_reset_confirm/ - Confirm password reset
POST   /api/accounts/change_password/   - Change password
GET    /api/accounts/activate/<token>/  - Activate account
```

### Products Endpoints
```
GET    /api/products/                   - List products
GET    /api/products/<slug>/            - Product detail
POST   /api/products/                   - Create product (seller)
PUT    /api/products/<slug>/            - Update product (seller)
DELETE /api/products/<slug>/            - Delete product (seller)
GET    /api/products/categories/        - List categories
GET    /api/products/featured/          - Featured products
GET    /api/products/popular/           - Popular products
```

### Cart Endpoints
```
GET    /api/cart/                       - Get cart
POST   /api/cart/add/                   - Add to cart
PUT    /api/cart/update/<id>/           - Update cart item
DELETE /api/cart/remove/<id>/           - Remove from cart
DELETE /api/cart/clear/                 - Clear cart
```

### Orders Endpoints
```
GET    /api/orders/                     - List orders
POST   /api/orders/checkout/            - Create order
GET    /api/orders/<order_number>/      - Order detail
GET    /api/orders/seller/              - Seller orders
PUT    /api/orders/seller/<id>/status/  - Update order status
```

## 🎯 Project Structure

```
ShopHup-proeject/
├── backend/
│   └── mysite/
│       ├── accounts/           # User authentication
│       ├── products/           # Product management
│       ├── orders/             # Order processing
│       ├── profiles/           # User profiles
│       ├── mysite/             # Project settings
│       ├── media/              # Uploaded files
│       └── manage.py
├── frontend/
│   └── src/
│       ├── components/         # Reusable components
│       │   ├── common/
│       │   ├── layout/
│       │   └── products/
│       ├── pages/              # Page components
│       │   ├── auth/
│       │   └── seller/
│       ├── services/           # API services
│       ├── store/              # Redux store
│       │   └── slices/
│       └── utils/              # Utility functions
└── README.md
```

## 🧪 Testing

### Backend Testing
```bash
cd backend/mysite
python manage.py test
```

### Frontend Testing
```bash
cd frontend
npm run test
```

## 🌐 Deployment

### Backend (Django)

**Options:**
- Render.com (recommended for beginners)
- Heroku
- AWS EC2
- DigitalOcean
- PythonAnywhere

**Steps for Render.com:**
1. Create a `render.yaml` file (already included)
2. Connect your GitHub repository
3. Set environment variables
4. Deploy

### Frontend (React)

**Options:**
- Vercel (recommended)
- Netlify
- GitHub Pages
- AWS S3 + CloudFront

**Steps for Vercel:**
1. Connect your GitHub repository
2. Set build command: `npm run build`
3. Set output directory: `dist`
4. Deploy

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 👨‍💻 Author

**Fouad**
- GitHub: [@fouad201](https://github.com/fouad201)
- Repository: [ShopHup-proeject](https://github.com/fouad201/ShopHup-proeject)

## 🙏 Acknowledgments

- Django REST Framework team
- React team
- Tailwind CSS team
- All open-source contributors

## 📞 Support

For support, email your-email@example.com or open an issue in the GitHub repository.

---

**⭐ If you find this project useful, please consider giving it a star!**

Made with ❤️ by Fouad

