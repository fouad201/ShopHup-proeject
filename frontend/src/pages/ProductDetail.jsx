import { useEffect, useState } from 'react'
import { useParams, useNavigate, Link } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { fetchProduct } from '../store/slices/productSlice'
import { addToCart } from '../store/slices/cartSlice'
import { addToWishlist } from '../store/slices/profileSlice'
import Button from '../components/common/Button'
import ProductCard from '../components/products/ProductCard'
import Loading from '../components/common/Loading'
import { FiHeart, FiShoppingCart, FiTruck, FiShield, FiStar, FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import { getImageUrl } from '../utils/imageHelper'

const ProductDetailPage = () => {
  const { slug } = useParams()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { currentProduct: product, loading } = useSelector((state) => state.products)
  const { isAuthenticated } = useSelector((state) => state.auth)

  const [quantity, setQuantity] = useState(1)
  const [selectedImage, setSelectedImage] = useState(0)

  useEffect(() => {
    dispatch(fetchProduct(slug))
  }, [dispatch, slug])

  const handleAddToCart = () => {
    console.log('🛒 Add to Cart clicked:', { 
      isAuthenticated, 
      productId: product.id, 
      quantity,
      productData: product 
    })
    if (!isAuthenticated) {
      console.log('❌ Not authenticated, redirecting to login')
      navigate('/login')
      return
    }
    console.log('✅ Dispatching addToCart action with:', { product_id: product.id, quantity })
    dispatch(addToCart({ product_id: product.id, quantity }))
  }

  const handleAddToWishlist = () => {
    console.log('❤️ Add to Wishlist clicked:', { 
      isAuthenticated, 
      productId: product.id,
      productData: product 
    })
    if (!isAuthenticated) {
      console.log('❌ Not authenticated, redirecting to login')
      navigate('/login')
      return
    }
    
    // Prepare wishlist data with all required fields
    const wishlistData = {
      product_id: product.id,
      product_name: product.title || product.name,
      product_price: product.final_price || product.price,
      product_image: product.images?.[0]?.image || product.primary_image || ''
    }
    
    console.log('✅ Dispatching addToWishlist action with:', wishlistData)
    dispatch(addToWishlist(wishlistData))
  }

  if (loading || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" />
      </div>
    )
  }

  // Debug: Log the product data
  console.log('🔍 ProductDetail - Full Product Data:', product)
  console.log('🔍 ProductDetail - Product Fields:', {
    title: product.title,
    name: product.name,
    price: product.price,
    final_price: product.final_price,
    description: product.description,
    images: product.images,
    category: product.category,
    stock_quantity: product.stock_quantity,
    stock: product.stock,
    in_stock: product.in_stock
  })

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="bg-white rounded-lg shadow-sm p-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
            {/* Images with Slider */}
            <div>
              <div className="relative aspect-square bg-gray-100 rounded-lg overflow-hidden mb-4 group">
                <img
                  src={getImageUrl(product.images?.[selectedImage]?.image) || '/placeholder-product.jpg'}
                  alt={product.title || product.name}
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.target.onerror = null
                    e.target.src = '/placeholder-product.jpg'
                  }}
                />
                {/* Slider Navigation Arrows - Always Visible */}
                {product.images?.length > 1 && (
                  <>
                    <button
                      onClick={() => setSelectedImage((selectedImage - 1 + product.images.length) % product.images.length)}
                      className="absolute left-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-3 rounded-full shadow-lg transition-all hover:scale-110"
                      title="Previous image"
                    >
                      <FiChevronLeft size={24} className="text-gray-800" />
                    </button>
                    <button
                      onClick={() => setSelectedImage((selectedImage + 1) % product.images.length)}
                      className="absolute right-2 top-1/2 -translate-y-1/2 bg-white/90 hover:bg-white p-3 rounded-full shadow-lg transition-all hover:scale-110"
                      title="Next image"
                    >
                      <FiChevronRight size={24} className="text-gray-800" />
                    </button>
                    {/* Image Counter - Always Visible */}
                    <div className="absolute bottom-4 right-4 bg-black/70 text-white px-3 py-1.5 rounded-full text-sm font-medium">
                      {selectedImage + 1} / {product.images.length}
                    </div>
                  </>
                )}
              </div>
              {/* Thumbnail Gallery */}
              {product.images?.length > 1 && (
                <div className="grid grid-cols-4 gap-2">
                  {product.images.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedImage(index)}
                      className={`aspect-square bg-gray-100 rounded-lg overflow-hidden border-2 transition-all hover:border-primary-400 ${
                        selectedImage === index ? 'border-primary-600 ring-2 ring-primary-200' : 'border-transparent'
                      }`}
                    >
                      <img
                        src={getImageUrl(image.image)}
                        alt={`${product.title || product.name} ${index + 1}`}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          e.target.onerror = null
                          e.target.src = '/placeholder-product.jpg'
                        }}
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Product Info */}
            <div>
              {/* Category */}
              {product.category && (
                <p className="text-sm text-gray-500 uppercase tracking-wide mb-2">
                  {product.category.name}
                </p>
              )}

              {/* Title */}
              <h1 className="text-3xl font-bold text-gray-900 mb-4">{product.title || product.name}</h1>

              {/* Rating */}
              {product.average_rating > 0 && (
                <div className="flex items-center gap-2 mb-4">
                  <div className="flex">
                    {[...Array(5)].map((_, i) => (
                      <span
                        key={i}
                        className={`text-xl ${
                          i < Math.floor(product.average_rating)
                            ? 'text-yellow-400'
                            : 'text-gray-300'
                        }`}
                      >
                        ★
                      </span>
                    ))}
                  </div>
                  <span className="text-gray-600">
                    ({product.review_count || 0} reviews)
                  </span>
                </div>
              )}

              {/* Price */}
              <div className="mb-6">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-4xl font-bold text-gray-900">
                    ${product.price}
                  </span>
                  {product.original_price > product.price && (
                    <>
                      <span className="text-2xl text-gray-500 line-through">
                        ${product.original_price}
                      </span>
                      <span className="bg-red-500 text-white text-sm font-semibold px-2.5 py-1 rounded">
                        -{product.discount_percentage}%
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Description */}
              <div className="mb-6">
                <h3 className="font-semibold text-gray-900 mb-2">Description</h3>
                <p className="text-gray-600">{product.description}</p>
              </div>

              {/* Stock Status */}
              <div className="mb-6">
                {(product.stock_quantity || product.stock) > 0 ? (
                  <p className="text-green-600 font-medium">
                    In Stock ({product.stock_quantity || product.stock} available)
                  </p>
                ) : (
                  <p className="text-red-600 font-medium">Out of Stock</p>
                )}
              </div>

              {/* Quantity Selector */}
              {(product.stock_quantity || product.stock) > 0 && (
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Quantity
                  </label>
                  <div className="flex items-center space-x-3">
                    <button
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-10 h-10 border border-gray-300 rounded-lg hover:bg-gray-100"
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min="1"
                      max={product.stock_quantity || product.stock}
                      value={quantity}
                      onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-20 text-center border border-gray-300 rounded-lg py-2"
                    />
                    <button
                      onClick={() => setQuantity(Math.min(product.stock_quantity || product.stock, quantity + 1))}
                      className="w-10 h-10 border border-gray-300 rounded-lg hover:bg-gray-100"
                    >
                      +
                    </button>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex gap-4 mb-8">
                <Button
                  onClick={handleAddToCart}
                  disabled={(product.stock_quantity || product.stock) <= 0}
                  className="flex-1 flex items-center justify-center"
                >
                  <FiShoppingCart className="mr-2" />
                  Add to Cart
                </Button>
                <Button
                  onClick={handleAddToWishlist}
                  variant="outline"
                  className="px-4"
                >
                  <FiHeart size={20} />
                </Button>
              </div>

              {/* Features */}
              <div className="border-t pt-6 space-y-3">
                <div className="flex items-center text-gray-700">
                  <FiTruck className="mr-3" size={20} />
                  <span>Free shipping on orders over $50</span>
                </div>
                <div className="flex items-center text-gray-700">
                  <FiShield className="mr-3" size={20} />
                  <span>Secure payment guaranteed</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Reviews Section - Always Show */}
        <div className="bg-white rounded-lg shadow-sm p-8 mt-6">
          <h2 className="text-2xl font-bold mb-6">Customer Reviews</h2>
          
          {/* Reviews Summary */}
          {product.average_rating > 0 ? (
            <div className="flex items-center gap-8 mb-8 pb-8 border-b">
              <div className="text-center">
                <div className="text-5xl font-bold text-gray-900 mb-2">
                  {product.average_rating.toFixed(1)}
                </div>
                <div className="flex justify-center mb-2">
                  {[...Array(5)].map((_, i) => (
                    <FiStar
                      key={i}
                      className={`${
                        i < Math.floor(product.average_rating)
                          ? 'text-yellow-400 fill-current'
                          : 'text-gray-300'
                      }`}
                      size={24}
                    />
                  ))}
                </div>
                <div className="text-sm text-gray-600">
                  Based on {product.total_reviews || 0} {product.total_reviews === 1 ? 'review' : 'reviews'}
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 mb-8 pb-8 border-b">
              <div className="text-gray-400 mb-2">
                <FiStar size={48} className="mx-auto" />
              </div>
              <p className="text-gray-600">No reviews yet</p>
              <p className="text-sm text-gray-500 mt-1">Be the first to review this product!</p>
            </div>
          )}

          {/* Individual Reviews */}
          {product.reviews && product.reviews.length > 0 ? (
            <div className="space-y-6">
              {product.reviews.map((review) => (
                <div key={review.id} className="border-b pb-6 last:border-b-0">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold text-gray-900">
                          {review.user_name || 'Anonymous'}
                        </span>
                        {review.is_verified_purchase && (
                          <span className="text-xs bg-green-100 text-green-700 px-2 py-0.5 rounded">
                            Verified Purchase
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="flex">
                          {[...Array(5)].map((_, i) => (
                            <FiStar
                              key={i}
                              className={`${
                                i < review.rating
                                  ? 'text-yellow-400 fill-current'
                                  : 'text-gray-300'
                              }`}
                              size={16}
                            />
                          ))}
                        </div>
                        <span className="text-sm text-gray-500">
                          {new Date(review.created_at).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  {review.title && (
                    <h4 className="font-semibold text-gray-900 mb-2">{review.title}</h4>
                  )}
                  <p className="text-gray-700">{review.comment}</p>
                  {review.helpful_count > 0 && (
                    <div className="mt-3 text-sm text-gray-500">
                      {review.helpful_count} {review.helpful_count === 1 ? 'person' : 'people'} found this helpful
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : product.average_rating === 0 && (
            <div className="text-center py-4 text-gray-500">
              <p>No written reviews yet. Purchase this product and share your thoughts!</p>
            </div>
          )}
        </div>

        {/* Related Products Section - Always Show */}
        <div className="mt-12">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">
              {product.related_products && product.related_products.length > 0 
                ? 'Related Products' 
                : 'You May Also Like'}
            </h2>
            {product.category && (
              <Link
                to={`/products?category=${product.category.slug}`}
                className="text-primary-600 hover:text-primary-700 font-medium"
              >
                View all in {product.category.name} →
              </Link>
            )}
          </div>
          {product.related_products && product.related_products.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {product.related_products.map((relatedProduct) => (
                <ProductCard key={relatedProduct.id} product={relatedProduct} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-sm p-12 text-center">
              <p className="text-gray-500">No related products available at the moment.</p>
              <Link
                to="/products"
                className="inline-block mt-4 text-primary-600 hover:text-primary-700 font-medium"
              >
                Browse All Products →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProductDetailPage




