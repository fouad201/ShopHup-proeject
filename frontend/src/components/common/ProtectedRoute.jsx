import { Navigate } from 'react-router-dom'
import { useSelector } from 'react-redux'

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated, loading } = useSelector((state) => state.auth)
  const token = localStorage.getItem('accessToken')

  // If loading, show spinner
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-12 w-12 border-4 border-gray-300 border-t-primary-600 rounded-full animate-spin"></div>
      </div>
    )
  }

  // If we have a token but not authenticated yet, we're still loading user
  if (token && !isAuthenticated && !loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="h-12 w-12 border-4 border-gray-300 border-t-primary-600 rounded-full animate-spin"></div>
      </div>
    )
  }

  // Only redirect if BOTH conditions are false
  // Don't mess with localStorage here - let the auth slice handle it
  if (!token || !isAuthenticated) {
    console.log('🚫 Not authenticated, redirecting to login. Token:', !!token, 'Auth:', isAuthenticated)
    return <Navigate to="/login" replace />
  }

  return children
}

export default ProtectedRoute

