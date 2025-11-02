import { Link } from 'react-router-dom'
import { FiShoppingCart, FiHeart } from 'react-icons/fi'
import { useDispatch, useSelector } from 'react-redux'
import { addToCart } from '../../store/slices/cartSlice'
import { addToWishlist } from '../../store/slices/profileSlice'
import { getProductImageUrl } from '../../utils/imageHelper'

const ProductCard = ({ product }) => {
  const dispatch = useDispatch()
  const { isAuthenticated } = useSelector((state) => state.auth)

  const handleAddToCart = (e) => {
    e.preventDefault()
    if (isAuthenticated) {
      dispatch(addToCart({ product_id: product.id, quantity: 1 }))
    }
  }

  const handleAddToWishlist = (e) => {
    e.preventDefault()
    if (isAuthenticated) {
      const wishlistData = {
        product_id: product.id,
        product_name: product.title || product.name,
        product_price: product.final_price || product.price,
        product_image: product.primary_image || product.images?.[0]?.image || ''
      }
      dispatch(addToWishlist(wishlistData))
    }
  }

  return (
    <Link to={`/products/${product.slug}`} className="group">
      <div className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-all duration-300">
        {/* Image */}
        <div className="relative overflow-hidden aspect-square bg-gray-100">
          <img
            src={getProductImageUrl(product)}
            alt={product.title || product.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
            onError={(e) => {
              e.target.onerror = null
              e.target.src = '/placeholder-product.jpg'
            }}
          />
          
          {/* Badges */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {product.is_featured && (
              <span className="bg-yellow-400 text-gray-900 text-xs font-semibold px-2.5 py-1 rounded">
                Featured
              </span>
            )}
            {product.discount_percentage > 0 && (
              <span className="bg-red-500 text-white text-xs font-semibold px-2.5 py-1 rounded">
                -{product.discount_percentage}%
              </span>
            )}
          </div>

          {/* Action Buttons */}
          <div className="absolute top-3 right-3 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button
              onClick={handleAddToWishlist}
              className="bg-white p-2 rounded-full shadow-md hover:bg-primary-50 transition-colors"
              title="Add to wishlist"
            >
              <FiHeart size={18} />
            </button>
            <button
              onClick={handleAddToCart}
              className="bg-white p-2 rounded-full shadow-md hover:bg-primary-50 transition-colors"
              title="Add to cart"
            >
              <FiShoppingCart size={18} />
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="p-4">
          {/* Category */}
          {(product.category_name || product.category) && (
            <p className="text-xs text-gray-500 uppercase tracking-wide mb-1">
              {product.category_name || product.category?.name}
            </p>
          )}

          {/* Title */}
          <h3 className="font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-primary-600 transition-colors">
            {product.title || product.name}
          </h3>

          {/* Rating */}
          {product.average_rating > 0 && (
            <div className="flex items-center gap-1 mb-2">
              <div className="flex">
                {[...Array(5)].map((_, i) => (
                  <span
                    key={i}
                    className={`text-sm ${
                      i < Math.floor(product.average_rating)
                        ? 'text-yellow-400'
                        : 'text-gray-300'
                    }`}
                  >
                    ★
                  </span>
                ))}
              </div>
              <span className="text-xs text-gray-500">
                ({product.review_count || 0})
              </span>
            </div>
          )}

          {/* Price */}
          <div className="flex items-center gap-2">
            {product.final_price && product.discount_percentage > 0 ? (
              <>
                <span className="text-lg font-bold text-gray-900">
                  ${product.final_price}
                </span>
                <span className="text-sm text-gray-500 line-through">
                  ${product.price}
                </span>
              </>
            ) : (
              <span className="text-lg font-bold text-gray-900">
                ${product.price}
              </span>
            )}
          </div>

          {/* Stock Status */}
          {(product.stock_quantity <= 0 || product.stock <= 0 || product.in_stock === false) && (
            <p className="text-xs text-red-600 mt-2 font-medium">Out of Stock</p>
          )}
        </div>
      </div>
    </Link>
  )
}

export default ProductCard




