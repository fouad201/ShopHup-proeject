import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, useNavigate } from 'react-router-dom'
import { login } from '../../store/slices/authSlice'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Card from '../../components/common/Card'

const LoginPage = () => {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { isAuthenticated, loading } = useSelector((state) => state.auth)

  const [formData, setFormData] = useState({
    email: '',
    password: '',
  })

  useEffect(() => {
    if (isAuthenticated) {
      console.log('✅ User authenticated, navigating to home')
      navigate('/')
    }
  }, [isAuthenticated, navigate])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    console.log('🔑 LOGIN PAGE: Starting login process...')
    console.log('🔑 LOGIN PAGE: Email:', formData.email)
    
    try {
      const result = await dispatch(login(formData))
      
      console.log('🔑 LOGIN PAGE: Dispatch result:', result)
      console.log('🔑 LOGIN PAGE: Result type:', result.type)
      
      if (result.type === 'auth/login/fulfilled') {
        console.log('✅ LOGIN PAGE: Login fulfilled!')
        
        // Check if token was saved
        const token = localStorage.getItem('accessToken')
        console.log('🔑 LOGIN PAGE: Token in storage after login?', !!token)
        
        if (token) {
          console.log('✅ LOGIN PAGE: Token confirmed, length:', token.length)
        } else {
          console.error('❌ LOGIN PAGE: Token not found after successful login!')
        }
      } else if (result.type === 'auth/login/rejected') {
        console.error('❌ LOGIN PAGE: Login rejected:', result.payload)
      }
    } catch (error) {
      console.error('❌ LOGIN PAGE: Error during login:', error)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Welcome Back</h1>
          <p className="text-gray-600">Sign in to your account to continue</p>
        </div>

        <Card>
          <form onSubmit={handleSubmit} className="space-y-6">
            <Input
              label="Email Address"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="you@example.com"
              required
              autoComplete="email"
            />

            <Input
              label="Password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="••••••••"
              required
              autoComplete="current-password"
            />

            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <input
                  id="remember-me"
                  name="remember-me"
                  type="checkbox"
                  className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
                />
                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700">
                  Remember me
                </label>
              </div>

              <Link
                to="/forgot-password"
                className="text-sm font-medium text-primary-600 hover:text-primary-500"
              >
                Forgot password?
              </Link>
            </div>

            <Button
              type="submit"
              variant="primary"
              fullWidth
              isLoading={loading}
              disabled={loading}
            >
              {loading ? 'Signing in...' : 'Sign in'}
            </Button>

            <div className="text-center text-sm text-gray-600">
              Don't have an account?{' '}
              <Link to="/register" className="font-medium text-primary-600 hover:text-primary-500">
                Sign up
              </Link>
            </div>
          </form>
        </Card>

        {/* Debug Info (remove in production) */}
        <div className="mt-4 p-4 bg-gray-800 text-white text-xs rounded-lg">
          <div className="font-bold mb-2">🔍 Debug Info:</div>
          <div>Is Authenticated: {isAuthenticated ? '✅ Yes' : '❌ No'}</div>
          <div>Loading: {loading ? '⏳ Yes' : '✅ No'}</div>
          <div>Token in Storage: {localStorage.getItem('accessToken') ? '✅ Yes' : '❌ No'}</div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage



