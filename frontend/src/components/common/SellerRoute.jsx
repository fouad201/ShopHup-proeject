import { Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'

const SellerRoute = ({ children }) => {
  const { isAuthenticated, user, loading } = useSelector((state) => state.auth)

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-12 w-12 border-4 border-gray-300 border-t-primary-600 rounded-full animate-spin"></div>
      </div>
    )
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />
  }

  if (!user?.is_seller) {
    return <Navigate to="/" replace />
  }

  return children
}

export default SellerRoute




