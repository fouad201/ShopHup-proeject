import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import { getImageUrl } from '../../utils/imageHelper'

const ProductSlider = ({ products = [] }) => {
  const [currentSlide, setCurrentSlide] = useState(0)
  const [isAutoPlaying, setIsAutoPlaying] = useState(true)
  const [touchStart, setTouchStart] = useState(0)
  const [touchEnd, setTouchEnd] = useState(0)
  const [isTransitioning, setIsTransitioning] = useState(false)
  const sliderRef = useRef(null)

  // Auto-play slider
  useEffect(() => {
    if (!isAutoPlaying || products.length === 0) return

    const interval = setInterval(() => {
      handleNext()
    }, 6000) // Change slide every 6 seconds

    return () => clearInterval(interval)
  }, [isAutoPlaying, products.length, currentSlide])

  const handleNext = () => {
    if (isTransitioning) return
    setIsTransitioning(true)
    setCurrentSlide((prev) => (prev + 1) % products.length)
    setTimeout(() => setIsTransitioning(false), 600)
  }

  const handlePrev = () => {
    if (isTransitioning) return
    setIsTransitioning(true)
    setCurrentSlide((prev) => (prev - 1 + products.length) % products.length)
    setTimeout(() => setIsTransitioning(false), 600)
  }

  const goToSlide = (index) => {
    if (isTransitioning || index === currentSlide) return
    setIsTransitioning(true)
    setCurrentSlide(index)
    setIsAutoPlaying(false)
    setTimeout(() => setIsTransitioning(false), 600)
  }

  // Touch handlers for swipe
  const handleTouchStart = (e) => {
    setTouchStart(e.targetTouches[0].clientX)
  }

  const handleTouchMove = (e) => {
    setTouchEnd(e.targetTouches[0].clientX)
  }

  const handleTouchEnd = () => {
    if (!touchStart || !touchEnd) return
    
    const distance = touchStart - touchEnd
    const isLeftSwipe = distance > 50
    const isRightSwipe = distance < -50

    if (isLeftSwipe) {
      handleNext()
      setIsAutoPlaying(false)
    }
    if (isRightSwipe) {
      handlePrev()
      setIsAutoPlaying(false)
    }

    setTouchStart(0)
    setTouchEnd(0)
  }

  // Fallback for no products
  if (!products || products.length === 0) {
    return (
      <section className="relative h-[500px] md:h-[600px] lg:h-[650px] bg-gradient-to-r from-neutral-200 to-neutral-300 overflow-hidden">
        <div className="absolute inset-0 flex items-center">
          <div className="max-w-7xl mx-auto px-8 md:px-16 lg:px-20">
            <div className="max-w-xl">
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-serif text-neutral-800 mb-6 leading-tight">
                Discover amazing products at unbeatable prices
              </h1>
              <Link
                to="/products"
                className="inline-block bg-black text-white font-semibold px-10 py-4 tracking-wider hover:bg-neutral-800 transition-colors duration-300"
              >
                SHOP NOW
              </Link>
            </div>
          </div>
        </div>
      </section>
    )
  }

  const currentProduct = products[currentSlide]

  return (
    <section 
      ref={sliderRef}
      className="relative h-[500px] md:h-[600px] lg:h-[650px] overflow-hidden group"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      {/* Slides Container */}
      <div className="relative h-full">
        {products.map((product, index) => {
          const isActive = index === currentSlide
          const isPrev = index === (currentSlide - 1 + products.length) % products.length
          const isNext = index === (currentSlide + 1) % products.length

          let transformClass = 'translate-x-full opacity-0'
          if (isActive) transformClass = 'translate-x-0 opacity-100'
          if (isPrev) transformClass = '-translate-x-full opacity-0'

          return (
            <div
              key={product.id || index}
              className={`absolute inset-0 transition-all duration-700 ease-in-out transform ${transformClass}`}
              style={{ 
                transitionProperty: 'transform, opacity',
                zIndex: isActive ? 10 : 1
              }}
            >
              {/* Background Image */}
              <div className="absolute inset-0 bg-neutral-900">
                {product.primary_image ? (
                  <img
                    src={getImageUrl(product.primary_image)}
                    alt={product.title}
                    className="absolute inset-0 w-full h-full object-contain"
                  />
                ) : (
                  <div className="absolute inset-0 w-full h-full bg-gradient-to-r from-neutral-200 to-neutral-300 flex items-center justify-center">
                    <span className="text-8xl">📦</span>
                  </div>
                )}
                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/40 to-transparent"></div>
              </div>

              {/* Content Overlay */}
              <div className="relative h-full flex items-center justify-start">
                <div className="w-full md:w-1/2 px-8 md:px-12 lg:px-16">
                  <div className="max-w-lg mx-auto">
                    {/* Badge */}
                    {product.discount_percentage > 0 && (
                      <div className="mb-4 animate-fadeIn" style={{ animationDelay: '0.2s' }}>
                        <span className="inline-block bg-white/90 backdrop-blur-sm text-black px-4 py-1.5 text-sm font-medium tracking-wider">
                          {product.discount_percentage}% OFF
                        </span>
                      </div>
                    )}

                    {/* Title */}
                    <h1 
                      className="text-3xl md:text-5xl lg:text-6xl font-serif text-white mb-6 leading-tight animate-fadeIn"
                      style={{ animationDelay: '0.3s' }}
                    >
                      {product.title}
                    </h1>

                    {/* Category */}
                    {product.category_name && (
                      <p 
                        className="text-white/80 text-lg mb-8 animate-fadeIn"
                        style={{ animationDelay: '0.4s' }}
                      >
                        {product.category_name}
                        {product.brand_name && ` • ${product.brand_name}`}
                      </p>
                    )}

                    {/* Price */}
                    <div 
                      className="mb-8 animate-fadeIn"
                      style={{ animationDelay: '0.5s' }}
                    >
                      <div className="flex items-baseline gap-3">
                        <span className="text-3xl md:text-4xl font-bold text-white">
                          ${parseFloat(product.final_price).toFixed(2)}
                        </span>
                        {product.discount_percentage > 0 && (
                          <span className="text-xl text-white/60 line-through">
                            ${parseFloat(product.price).toFixed(2)}
                          </span>
                        )}
                      </div>
                    </div>

                    {/* CTA Button */}
                    <div 
                      className="animate-fadeIn"
                      style={{ animationDelay: '0.6s' }}
                    >
                      <Link
                        to={`/products/${product.slug}`}
                        className="inline-block bg-white text-black font-semibold px-10 py-4 tracking-widest hover:bg-neutral-100 transition-all duration-300 transform hover:scale-105"
                      >
                        SHOP NOW
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
      </div>

      {/* Navigation Arrows */}
      {products.length > 1 && (
        <>
          <button
            onClick={() => {
              handlePrev()
              setIsAutoPlaying(false)
            }}
            className="absolute left-4 md:left-8 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white backdrop-blur-sm text-black p-3 md:p-4 rounded-full transition-all duration-300 opacity-0 group-hover:opacity-100 hover:scale-110 z-20"
            aria-label="Previous slide"
          >
            <FiChevronLeft size={28} />
          </button>
          <button
            onClick={() => {
              handleNext()
              setIsAutoPlaying(false)
            }}
            className="absolute right-4 md:right-8 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white backdrop-blur-sm text-black p-3 md:p-4 rounded-full transition-all duration-300 opacity-0 group-hover:opacity-100 hover:scale-110 z-20"
            aria-label="Next slide"
          >
            <FiChevronRight size={28} />
          </button>
        </>
      )}

      {/* Dots Indicator */}
      {products.length > 1 && (
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2.5 z-20">
          {products.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                index === currentSlide
                  ? 'bg-white w-12'
                  : 'bg-white/50 w-8 hover:bg-white/75'
              }`}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      )}

      {/* Stock Badge (optional) */}
      {currentProduct?.in_stock === false && (
        <div className="absolute top-8 right-8 bg-red-500 text-white px-6 py-2 font-semibold tracking-wider z-20">
          OUT OF STOCK
        </div>
      )}
    </section>
  )
}

export default ProductSlider

