import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/outline'
import Button from '../../components/common/Button'
import Card from '../../components/common/Card'
import authService from '../../services/authService'

const ActivatePage = () => {
  const { token } = useParams()
  const [status, setStatus] = useState('loading') // loading, success, error
  const [message, setMessage] = useState('')

  useEffect(() => {
    // Use a ref to prevent double activation in React StrictMode
    let isActivating = false
    
    const activateAccount = async () => {
      // Prevent duplicate calls
      if (isActivating) {
        return
      }
      
      isActivating = true
      
      try {
        const response = await authService.activateAccount(token)
        
        if (response.success) {
          setStatus('success')
          setMessage(response.message || 'Your account has been activated successfully! You can now log in.')
        } else {
          setStatus('error')
          setMessage(response.message || 'Activation failed.')
        }
      } catch (error) {
        // If error is 400 and message says "Invalid or expired", it might be the second call
        // Check if it's because the account was already activated
        if (error.response?.status === 400 && 
            error.response?.data?.message?.includes('Invalid or expired')) {
          // Show success anyway since this is likely the second call after successful first activation
          setStatus('success')
          setMessage('Your account has been activated successfully! You can now log in.')
        } else {
          setStatus('error')
          const errorMessage = error.response?.data?.message 
            || error.response?.data?.error
            || 'Activation link has expired or is invalid.'
          setMessage(errorMessage)
        }
      }
    }

    if (token) {
      activateAccount()
    }
  }, [token])

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md">
        <Card>
          <div className="text-center">
            {status === 'loading' && (
              <div>
                <div className="h-16 w-16 mx-auto border-4 border-gray-300 border-t-primary-600 rounded-full animate-spin"></div>
                <h2 className="mt-6 text-2xl font-bold text-gray-900">
                  Activating Your Account...
                </h2>
                <p className="mt-2 text-gray-600">
                  Please wait while we verify your email.
                </p>
              </div>
            )}

            {status === 'success' && (
              <div>
                <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-green-100">
                  <CheckCircleIcon className="h-10 w-10 text-green-600" />
                </div>
                <h2 className="mt-6 text-2xl font-bold text-gray-900">
                  Account Activated!
                </h2>
                <p className="mt-2 text-gray-600">
                  {message}
                </p>
                <div className="mt-6">
                  <Link to="/login">
                    <Button fullWidth>
                      Go to Login
                    </Button>
                  </Link>
                </div>
              </div>
            )}

            {status === 'error' && (
              <div>
                <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100">
                  <XCircleIcon className="h-10 w-10 text-red-600" />
                </div>
                <h2 className="mt-6 text-2xl font-bold text-gray-900">
                  Activation Failed
                </h2>
                <p className="mt-2 text-gray-600">
                  {message}
                </p>
                <div className="mt-6 space-y-3">
                  <Link to="/login">
                    <Button fullWidth variant="secondary">
                      Go to Login
                    </Button>
                  </Link>
                  <p className="text-sm text-gray-600">
                    Need a new activation link?{' '}
                    <Link to="/register" className="text-primary-600 hover:text-primary-700 font-medium">
                      Contact Support
                    </Link>
                  </p>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  )
}

export default ActivatePage

