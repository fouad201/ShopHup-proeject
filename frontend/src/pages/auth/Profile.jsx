import { useState, useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { updateProfile, becomeSeller, loadUser } from '../../store/slices/authSlice'
import authService from '../../services/authService'
import Button from '../../components/common/Button'
import Input from '../../components/common/Input'
import Card from '../../components/common/Card'
import Loading from '../../components/common/Loading'
import { FiUser, FiMail, FiPackage, FiLock } from 'react-icons/fi'
import toast from 'react-hot-toast'

const ProfilePage = () => {
  const dispatch = useDispatch()
  const { user, loading } = useSelector((state) => state.auth)

  const [formData, setFormData] = useState({
    first_name: user?.first_name || '',
    last_name: user?.last_name || '',
    email: user?.email || '',
    mobile_phone: user?.mobile_phone || '',
    address: user?.address || '',
    city: user?.city || '',
    country: user?.country || '',
    birthdate: user?.birthdate || '',
  })

  const [profilePicture, setProfilePicture] = useState(null)
  const [profilePicturePreview, setProfilePicturePreview] = useState(null)
  const [isEditing, setIsEditing] = useState(false)
  
  // Password change state
  const [showPasswordChange, setShowPasswordChange] = useState(false)
  const [passwordData, setPasswordData] = useState({
    current_password: '',
    new_password: '',
    confirm_password: ''
  })
  const [passwordLoading, setPasswordLoading] = useState(false)

  // Load user data on mount ONLY ONCE if not already loaded
  useEffect(() => {
    if (!user) {
      dispatch(loadUser())
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []) // Empty array = run only once on mount

  // Update form data when user data changes
  useEffect(() => {
    if (user) {
      setFormData({
        first_name: user.first_name || '',
        last_name: user.last_name || '',
        email: user.email || '',
        mobile_phone: user.mobile_phone || '',
        address: user.address || '',
        city: user.city || '',
        country: user.country || '',
        birthdate: user.birthdate || '',
      })
      // Set profile picture preview from existing user data
      if (user.profile_picture_url) {
        setProfilePicturePreview(user.profile_picture_url)
      }
    }
  }, [user])

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value })
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file')
        return
      }
      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert('Image size must be less than 5MB')
        return
      }
      setProfilePicture(file)
      setProfilePicturePreview(URL.createObjectURL(file))
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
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
    
    const result = await dispatch(updateProfile(submitData))
    
    if (result.type === 'auth/updateProfile/fulfilled') {
      setIsEditing(false)
      setProfilePicture(null) // Clear file input
      // Form will auto-update via useEffect when Redux state changes
    }
  }

  const handleBecomeSeller = async () => {
    if (window.confirm('Do you want to become a seller? This will allow you to list and sell products.')) {
      const result = await dispatch(becomeSeller())
      if (result.type === 'auth/becomeSeller/fulfilled') {
        // Navigate to seller dashboard after becoming a seller
        window.location.href = '/seller/dashboard'
      }
    }
  }

  const handlePasswordChange = (e) => {
    setPasswordData({ ...passwordData, [e.target.name]: e.target.value })
  }

  const handlePasswordSubmit = async (e) => {
    e.preventDefault()
    
    // Validation
    if (passwordData.new_password.length < 8) {
      toast.error('New password must be at least 8 characters long')
      return
    }
    
    if (passwordData.new_password !== passwordData.confirm_password) {
      toast.error('New passwords do not match')
      return
    }
    
    if (passwordData.current_password === passwordData.new_password) {
      toast.error('New password must be different from current password')
      return
    }
    
    setPasswordLoading(true)
    
    try {
      const response = await authService.changePassword(passwordData)
      
      if (response.success) {
        toast.success('Password changed successfully!')
        setPasswordData({
          current_password: '',
          new_password: '',
          confirm_password: ''
        })
        setShowPasswordChange(false)
      } else {
        toast.error(response.message || 'Failed to change password')
      }
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to change password')
    } finally {
      setPasswordLoading(false)
    }
  }

  // Show loading spinner while user data is loading
  if (loading && !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Loading size="lg" />
        <p className="ml-4 text-gray-600">Loading your profile...</p>
      </div>
    )
  }

  // Show message if no user data after loading
  if (!user && !loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600 mb-4">No user data found.</p>
          <Button onClick={() => window.location.href = '/login'}>
            Go to Login
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-bold mb-8">My Profile</h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Profile Overview */}
          <Card className="md:col-span-1">
            <div className="text-center">
              <div className="relative w-24 h-24 mx-auto mb-4">
                {user?.profile_picture_url ? (
                  <img 
                    src={user.profile_picture_url} 
                    alt={`${user.first_name} ${user.last_name}`}
                    className="w-24 h-24 rounded-full object-cover border-4 border-primary-100"
                  />
                ) : (
                  <div className="w-24 h-24 bg-primary-100 rounded-full flex items-center justify-center">
                    <FiUser size={40} className="text-primary-600" />
                  </div>
                )}
              </div>
              <h2 className="text-xl font-semibold">
                {user?.first_name} {user?.last_name}
              </h2>
              <p className="text-gray-600 text-sm mt-1">{user?.email}</p>
              {user?.is_seller && (
                <span className="inline-block mt-3 px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm font-medium">
                  Seller Account
                </span>
              )}
            </div>

            {!user?.is_seller && (
              <div className="mt-6 pt-6 border-t">
                <Button
                  fullWidth
                  variant="outline"
                  onClick={handleBecomeSeller}
                  className="flex items-center justify-center"
                >
                  <FiPackage className="mr-2" />
                  Become a Seller
                </Button>
              </div>
            )}
          </Card>

          {/* Profile Details */}
          <Card className="md:col-span-2">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold">Account Information</h3>
              {!isEditing && (
                <Button variant="outline" onClick={() => setIsEditing(true)}>
                  Edit Profile
                </Button>
              )}
            </div>

            {isEditing ? (
              <form onSubmit={handleSubmit}>
                {/* Profile Picture Upload */}
                <div className="mb-6">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Profile Picture
                  </label>
                  <div className="flex items-center space-x-4">
                    {profilePicturePreview ? (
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
                            setProfilePicturePreview(user?.profile_picture_url || null)
                          }}
                          className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs hover:bg-red-600"
                        >
                          ×
                        </button>
                      </div>
                    ) : (
                      <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center">
                        <FiUser size={32} className="text-gray-400" />
                      </div>
                    )}
                    <label className="cursor-pointer bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg border border-gray-300 transition-colors">
                      <span className="text-sm">Choose New Picture</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">Max size: 5MB. Supported: JPG, PNG, GIF</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="First Name"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleChange}
                    required
                  />
                  <Input
                    label="Last Name"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleChange}
                    required
                  />
                </div>

                <Input
                  label="Email"
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  disabled
                  className="bg-gray-50"
                />

                <Input
                  label="Phone Number"
                  type="tel"
                  name="mobile_phone"
                  value={formData.mobile_phone}
                  onChange={handleChange}
                  placeholder="+1 (555) 000-0000"
                />

                <Input
                  label="Address"
                  name="address"
                  value={formData.address}
                  onChange={handleChange}
                  placeholder="123 Main Street"
                />

                <div className="grid grid-cols-2 gap-4">
                  <Input
                    label="City"
                    name="city"
                    value={formData.city}
                    onChange={handleChange}
                    placeholder="New York"
                  />
                  <Input
                    label="Country"
                    name="country"
                    value={formData.country}
                    onChange={handleChange}
                    placeholder="United States"
                  />
                </div>

                <Input
                  label="Birthdate"
                  type="date"
                  name="birthdate"
                  value={formData.birthdate}
                  onChange={handleChange}
                />

                <div className="flex gap-3">
                  <Button type="submit" disabled={loading}>
                    {loading ? 'Saving...' : 'Save Changes'}
                  </Button>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => {
                      setIsEditing(false)
                      setFormData({
                        first_name: user?.first_name || '',
                        last_name: user?.last_name || '',
                        email: user?.email || '',
                        mobile_phone: user?.mobile_phone || '',
                        address: user?.address || '',
                        city: user?.city || '',
                        country: user?.country || '',
                        birthdate: user?.birthdate || '',
                      })
                      setProfilePicture(null)
                      setProfilePicturePreview(user?.profile_picture_url || null)
                    }}
                  >
                    Cancel
                  </Button>
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-gray-600">First Name</label>
                  <p className="font-medium text-lg">{user?.first_name}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-600">Last Name</label>
                  <p className="font-medium text-lg">{user?.last_name}</p>
                </div>
                <div>
                  <label className="text-sm text-gray-600">Email</label>
                  <p className="font-medium text-lg flex items-center">
                    <FiMail className="mr-2" />
                    {user?.email}
                  </p>
                </div>
                <div>
                  <label className="text-sm text-gray-600">Phone Number</label>
                  <p className="font-medium text-lg">
                    {user?.mobile_phone || 'Not provided'}
                  </p>
                </div>
                <div>
                  <label className="text-sm text-gray-600">Address</label>
                  <p className="font-medium text-lg">
                    {user?.address || 'Not provided'}
                  </p>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm text-gray-600">City</label>
                    <p className="font-medium text-lg">
                      {user?.city || 'Not provided'}
                    </p>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Country</label>
                    <p className="font-medium text-lg">
                      {user?.country || 'Not provided'}
                    </p>
                  </div>
                </div>
                <div>
                  <label className="text-sm text-gray-600">Birthdate</label>
                  <p className="font-medium text-lg">
                    {user?.birthdate ? new Date(user.birthdate).toLocaleDateString() : 'Not provided'}
                  </p>
                </div>
                <div>
                  <label className="text-sm text-gray-600">Account Type</label>
                  <p className="font-medium text-lg">
                    {user?.is_seller ? 'Seller & Customer' : 'Customer'}
                  </p>
                </div>
              </div>
            )}
          </Card>
        </div>

        {/* Security Section - Change Password */}
        <div className="mt-6">
          <Card>
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center">
                <FiLock className="mr-2 text-gray-600" />
                <h3 className="text-xl font-semibold">Security</h3>
              </div>
              {!showPasswordChange && (
                <Button variant="outline" onClick={() => setShowPasswordChange(true)}>
                  Change Password
                </Button>
              )}
            </div>

            {showPasswordChange ? (
              <form onSubmit={handlePasswordSubmit} className="max-w-md">
                <div className="space-y-4">
                  <Input
                    label="Current Password"
                    type="password"
                    name="current_password"
                    value={passwordData.current_password}
                    onChange={handlePasswordChange}
                    placeholder="Enter current password"
                    required
                  />

                  <Input
                    label="New Password"
                    type="password"
                    name="new_password"
                    value={passwordData.new_password}
                    onChange={handlePasswordChange}
                    placeholder="Enter new password (min 8 characters)"
                    required
                  />

                  <Input
                    label="Confirm New Password"
                    type="password"
                    name="confirm_password"
                    value={passwordData.confirm_password}
                    onChange={handlePasswordChange}
                    placeholder="Confirm new password"
                    required
                  />

                  <div className="flex gap-3 pt-2">
                    <Button type="submit" disabled={passwordLoading}>
                      {passwordLoading ? 'Changing...' : 'Change Password'}
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => {
                        setShowPasswordChange(false)
                        setPasswordData({
                          current_password: '',
                          new_password: '',
                          confirm_password: ''
                        })
                      }}
                    >
                      Cancel
                    </Button>
                  </div>
                </div>
              </form>
            ) : (
              <div>
                <p className="text-gray-600">Keep your account secure by changing your password regularly.</p>
              </div>
            )}
          </Card>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6">
          <Card>
            <h3 className="font-semibold mb-2">My Orders</h3>
            <p className="text-sm text-gray-600 mb-4">Track and manage your orders</p>
            <a href="/orders" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
              View Orders →
            </a>
          </Card>

          <Card>
            <h3 className="font-semibold mb-2">Wishlist</h3>
            <p className="text-sm text-gray-600 mb-4">View your saved items</p>
            <a href="/wishlist" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
              View Wishlist →
            </a>
          </Card>

          {user?.is_seller && (
            <Card>
              <h3 className="font-semibold mb-2">Seller Dashboard</h3>
              <p className="text-sm text-gray-600 mb-4">Manage your products and sales</p>
              <a href="/seller/dashboard" className="text-primary-600 hover:text-primary-700 text-sm font-medium">
                Go to Dashboard →
              </a>
            </Card>
          )}
        </div>
      </div>
    </div>
  )
}

export default ProfilePage

