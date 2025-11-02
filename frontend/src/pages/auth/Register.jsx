import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDispatch, useSelector } from 'react-redux'
import { register } from '../../store/slices/authSlice'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'

const RegisterPage = () => {
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const { isAuthenticated, loading } = useSelector((state) => state.auth)

  const [formData, setFormData] = useState({
    first_name: '',
    last_name: '',
    email: '',
    mobile_phone: '',
    password: '',
    password2: '',
    is_seller: false,
  })

  const [profilePicture, setProfilePicture] = useState(null)
  const [profilePicturePreview, setProfilePicturePreview] = useState(null)
  const [errors, setErrors] = useState({})

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/')
    }
  }, [isAuthenticated, navigate])

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData({
      ...formData,
      [name]: type === 'checkbox' ? checked : value,
    })
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        setErrors({ profile_picture: 'Please select an image file' })
        return
      }
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setErrors({ profile_picture: 'Image size must be less than 5MB' })
        return
      }
      setProfilePicture(file)
      setProfilePicturePreview(URL.createObjectURL(file))
      setErrors({ ...errors, profile_picture: null })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrors({})

    // Validation
    if (formData.password !== formData.password2) {
      setErrors({ password2: 'Passwords do not match' })
      return
    }

    if (formData.password.length < 6) {
      setErrors({ password: 'Password must be at least 6 characters' })
      return
    }

    // Phone validation (basic check for numbers) - only if provided
    if (formData.mobile_phone && formData.mobile_phone.trim() !== '') {
      const phoneRegex = /^[\d\s\+\-\(\)]+$/
      if (!phoneRegex.test(formData.mobile_phone)) {
        setErrors({ mobile_phone: 'Please enter a valid phone number' })
        return
      }
    }

    // Clear any old tokens before registration
    localStorage.removeItem('accessToken')
    localStorage.removeItem('refreshToken')

    // Prepare data for submission
    const submitData = new FormData()
    Object.keys(formData).forEach(key => {
      if (formData[key] !== '' && formData[key] !== null) {
        submitData.append(key, formData[key])
      }
    })
    
    // Add profile picture if selected
    if (profilePicture) {
      submitData.append('profile_picture', profilePicture)
    }

    const result = await dispatch(register(submitData))
    if (result.type === 'auth/register/fulfilled') {
      navigate('/login')
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center py-12 px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Create Account</h1>
          <p className="text-gray-600">Join us today</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-8">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-4">
              <Input
                label="First Name"
                name="first_name"
                value={formData.first_name}
                onChange={handleChange}
                placeholder="John"
                required
              />

              <Input
                label="Last Name"
                name="last_name"
                value={formData.last_name}
                onChange={handleChange}
                placeholder="Doe"
                required
              />
            </div>

            <Input
              label="Email"
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="your@email.com"
              required
            />

            <Input
              label="Phone Number"
              type="tel"
              name="mobile_phone"
              value={formData.mobile_phone}
              onChange={handleChange}
              placeholder="+1 (555) 000-0000"
              error={errors.mobile_phone}
            />

            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Profile Picture (Optional)
              </label>
              <div className="flex items-center space-x-4">
                {profilePicturePreview && (
                  <div className="relative">
                    <img 
                      src={profilePicturePreview} 
                      alt="Profile preview" 
                      className="w-20 h-20 rounded-full object-cover border-2 border-gray-200"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setProfilePicture(null)
                        setProfilePicturePreview(null)
                      }}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                    >
                      ×
                    </button>
                  </div>
                )}
                <label className="cursor-pointer bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg border border-gray-300 transition-colors">
                  <span className="text-sm">Choose Image</span>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>
              {errors.profile_picture && (
                <p className="text-red-500 text-sm mt-1">{errors.profile_picture}</p>
              )}
              <p className="text-xs text-gray-500 mt-1">Max size: 5MB. Supported: JPG, PNG, GIF</p>
            </div>

            <Input
              label="Password"
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="At least 6 characters"
              required
              error={errors.password}
            />

            <Input
              label="Confirm Password"
              type="password"
              name="password2"
              value={formData.password2}
              onChange={handleChange}
              placeholder="Confirm your password"
              required
              error={errors.password2}
            />

            <div className="mb-6">
              <label className="flex items-center">
                <input
                  type="checkbox"
                  name="is_seller"
                  checked={formData.is_seller}
                  onChange={handleChange}
                  className="mr-2"
                />
                <span className="text-sm text-gray-700">
                  I want to sell products on this platform
                </span>
              </label>
            </div>

            <Button type="submit" fullWidth disabled={loading}>
              {loading ? 'Creating Account...' : 'Create Account'}
            </Button>
          </form>

          <div className="mt-6 text-center">
            <p className="text-gray-600">
              Already have an account?{' '}
              <Link to="/login" className="text-primary-600 hover:text-primary-700 font-medium">
                Login
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default RegisterPage

