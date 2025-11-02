# 📦 Installation Guide

## Prerequisites

- **Node.js**: Version 16.0 or higher
- **npm**: Version 7.0 or higher (comes with Node.js)
- **Backend API**: Django backend running on port 8000

## Step-by-Step Installation

### 1. Navigate to Frontend Directory
```bash
cd frontend
```

### 2. Install Dependencies
```bash
npm install
```

This will install all required packages:
```
✓ React 18.2.0
✓ React DOM 18.2.0
✓ Redux Toolkit 2.0.1
✓ React Redux 9.0.4
✓ React Router DOM 6.21.1
✓ Axios 1.6.5
✓ React Hot Toast 2.4.1
✓ React Icons 5.0.1
✓ Vite 5.0.11
✓ Tailwind CSS 3.4.1
✓ PostCSS 8.4.33
✓ Autoprefixer 10.4.16
```

### 3. Environment Configuration

The `.env` file should already exist with:
```env
VITE_API_URL=http://localhost:8000/api
```

If not, create it manually in the `frontend/` directory.

### 4. Verify Backend Connection

Make sure your Django backend is running:
```bash
# In a separate terminal, navigate to backend
cd backend/mysite
python manage.py runserver
```

You should see:
```
Starting development server at http://127.0.0.1:8000/
```

### 5. Start Development Server
```bash
npm run dev
```

You should see:
```
  VITE v5.0.11  ready in XXX ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
  ➜  press h to show help
```

### 6. Open in Browser

Visit `http://localhost:3000` in your browser.

## 🎉 Success!

You should now see the e-commerce homepage with:
- Navigation header
- Hero section
- Featured products
- Categories
- Footer

## Common Issues & Solutions

### Issue: `npm install` fails

**Solution 1**: Clear npm cache
```bash
npm cache clean --force
npm install
```

**Solution 2**: Delete `node_modules` and reinstall
```bash
rm -rf node_modules package-lock.json
npm install
```

**Solution 3**: Try using yarn
```bash
npm install -g yarn
yarn install
```

### Issue: Port 3000 already in use

**Solution**: Change port in `vite.config.js`
```js
export default defineConfig({
  plugins: [react()],
  server: {
    port: 3001, // Change to any available port
    // ...
  }
})
```

### Issue: Cannot connect to backend

**Error**: Network Error or 404

**Solution 1**: Verify backend is running
```bash
curl http://localhost:8000/api/products/
```

**Solution 2**: Check CORS settings in Django
```python
# backend/mysite/mysite/settings.py
CORS_ALLOWED_ORIGINS = [
    "http://localhost:3000",
    "http://127.0.0.1:3000",
]
```

**Solution 3**: Check proxy in `vite.config.js`
```js
server: {
  proxy: {
    '/api': {
      target: 'http://localhost:8000',
      changeOrigin: true,
    }
  }
}
```

### Issue: Tailwind styles not working

**Solution**: Restart dev server
```bash
# Press Ctrl+C to stop
npm run dev
```

### Issue: React Router not working

**Solution**: Clear browser cache and localStorage
```javascript
// In browser console
localStorage.clear()
location.reload()
```

### Issue: 401 Unauthorized errors

**Solution**: Login again
1. Go to `/login`
2. Enter credentials
3. Token will be refreshed automatically

## Development Workflow

### 1. Make Changes
Edit any file in `src/` directory

### 2. Hot Reload
Changes appear instantly without refresh

### 3. Build for Testing
```bash
npm run build
```

### 4. Preview Production Build
```bash
npm run preview
```

## IDE Setup (Optional but Recommended)

### Visual Studio Code Extensions

Install these for better development experience:

1. **ES7+ React/Redux/React-Native snippets**
   - Shortcut: `rafce` → Creates functional component

2. **Tailwind CSS IntelliSense**
   - Auto-complete for Tailwind classes

3. **ESLint**
   - Code quality and error detection

4. **Prettier**
   - Code formatting

5. **Auto Rename Tag**
   - Rename paired HTML/JSX tags

### VS Code Settings

Create `.vscode/settings.json`:
```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "tailwindCSS.experimental.classRegex": [
    ["class(?:Name)?\\s*=\\s*['\"`]([^'\"`]*)['\"`]"]
  ]
}
```

## Browser DevTools

### Redux DevTools
1. Install extension for your browser
2. Open DevTools → Redux tab
3. Inspect state changes in real-time

### React DevTools
1. Install extension for your browser
2. Open DevTools → React tab
3. Inspect component tree

## Project Commands

```bash
# Install dependencies
npm install

# Start development server (port 3000)
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Clear cache and reinstall
npm cache clean --force
rm -rf node_modules package-lock.json
npm install
```

## Environment Variables

Available variables:

| Variable | Default | Description |
|----------|---------|-------------|
| `VITE_API_URL` | `http://localhost:8000/api` | Backend API base URL |

To add more variables, prefix with `VITE_`:
```env
VITE_APP_NAME=ShopHub
VITE_ANALYTICS_ID=UA-XXXXXXX
```

Access in code:
```javascript
const apiUrl = import.meta.env.VITE_API_URL
```

## Folder Permissions (Linux/Mac)

If you encounter permission errors:
```bash
sudo chown -R $USER:$USER .
chmod -R 755 .
```

## Windows-Specific Issues

### Issue: Long path names

**Solution**: Enable long paths
```bash
# Run as Administrator
git config --system core.longpaths true
```

### Issue: ENOENT errors

**Solution**: Use PowerShell or Git Bash instead of CMD

## Next Steps

1. ✅ Frontend is running
2. ✅ Backend is connected
3. 📝 Create a test account at `/register`
4. 🛍️ Browse products at `/products`
5. 🏪 Become a seller in profile settings
6. 📦 Add your first product

## Need Help?

- Check `README.md` for detailed documentation
- Review `QUICK_START.md` for usage guide
- Inspect `PROJECT_SUMMARY.md` for architecture overview

## Production Deployment

For production deployment:
1. Build the project: `npm run build`
2. Deploy `dist/` folder to your hosting service
3. Update `VITE_API_URL` to production backend URL
4. Configure CORS on backend for production domain

Popular hosting options:
- **Vercel**: `npx vercel`
- **Netlify**: Drag & drop `dist/` folder
- **AWS S3 + CloudFront**: Upload to S3 bucket
- **GitHub Pages**: Use `gh-pages` package

---

**Installation Complete!** 🎉

Your development environment is ready. Happy coding!




