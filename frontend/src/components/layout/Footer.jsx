import { Link } from 'react-router-dom'
import { FiFacebook, FiTwitter, FiInstagram, FiMail } from 'react-icons/fi'

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-gray-300 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div>
            <h3 className="text-white text-xl font-bold mb-4">ShopHub</h3>
            <p className="text-sm text-gray-400">
              Your one-stop destination for quality products at great prices.
            </p>
            <div className="flex space-x-4 mt-4">
              <a href="#" className="hover:text-primary-500 transition-colors">
                <FiFacebook size={20} />
              </a>
              <a href="#" className="hover:text-primary-500 transition-colors">
                <FiTwitter size={20} />
              </a>
              <a href="#" className="hover:text-primary-500 transition-colors">
                <FiInstagram size={20} />
              </a>
              <a href="#" className="hover:text-primary-500 transition-colors">
                <FiMail size={20} />
              </a>
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-white font-semibold mb-4">Shop</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/products" className="text-sm hover:text-primary-500 transition-colors">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/products?featured=true" className="text-sm hover:text-primary-500 transition-colors">
                  Featured
                </Link>
              </li>
              <li>
                <Link to="/products?sort=top-rated" className="text-sm hover:text-primary-500 transition-colors">
                  Top Rated
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="text-white font-semibold mb-4">Customer Service</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/orders" className="text-sm hover:text-primary-500 transition-colors">
                  Track Order
                </Link>
              </li>
              <li>
                <a href="#" className="text-sm hover:text-primary-500 transition-colors">
                  Returns
                </a>
              </li>
              <li>
                <a href="#" className="text-sm hover:text-primary-500 transition-colors">
                  Shipping Info
                </a>
              </li>
              <li>
                <a href="#" className="text-sm hover:text-primary-500 transition-colors">
                  Contact Us
                </a>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="text-white font-semibold mb-4">Account</h4>
            <ul className="space-y-2">
              <li>
                <Link to="/profile" className="text-sm hover:text-primary-500 transition-colors">
                  My Account
                </Link>
              </li>
              <li>
                <Link to="/orders" className="text-sm hover:text-primary-500 transition-colors">
                  Order History
                </Link>
              </li>
              <li>
                <Link to="/wishlist" className="text-sm hover:text-primary-500 transition-colors">
                  Wishlist
                </Link>
              </li>
              <li>
                <Link to="/seller/dashboard" className="text-sm hover:text-primary-500 transition-colors">
                  Become a Seller
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="border-t border-gray-800 mt-8 pt-8 text-center">
          <p className="text-sm text-gray-400">
            © {new Date().getFullYear()} ShopHub. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  )
}

export default Footer




