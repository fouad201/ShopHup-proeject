# API Connection Test

## Quick Test in Browser Console

Open browser console (F12) and paste this:

```javascript
// Test if backend is running
fetch('http://localhost:8000/api/products/')
  .then(res => res.json())
  .then(data => console.log('✅ Backend is working:', data))
  .catch(err => console.error('❌ Backend error:', err))

// Test registration endpoint
fetch('http://localhost:8000/api/accounts/register/', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    first_name: 'Test',
    last_name: 'User',
    email: 'test@example.com',
    password: 'testpassword123',
    password2: 'testpassword123'
  })
})
  .then(res => res.json())
  .then(data => console.log('Registration response:', data))
  .catch(err => console.error('Registration error:', err))
```

## Common Registration Errors

### 1. "CORS policy" error
**Fix**: Check Django settings
```python
# backend/mysite/mysite/settings.py
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
```

### 2. "Email already exists"
**Fix**: Use a different email or delete the user from Django admin

### 3. "Password too common"
**Fix**: Use a stronger password (8+ characters, mix of letters/numbers)

### 4. "Connection refused"
**Fix**: Start Django backend
```bash
cd backend/mysite
python manage.py runserver
```

### 5. "Invalid format" errors
**Fix**: Check that all required fields are filled




