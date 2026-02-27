# 🚀 QUICK SETUP GUIDE

## ⚡ Start in 2 Minutes

### Step 1: Install Dependencies
```bash
npm install
```

### Step 2: Run the App
```bash
npm run dev
```

### Step 3: Open Browser
The app will automatically open at: **http://localhost:5173**

---

## 📦 What Gets Installed

- **react** - UI framework
- **three** - 3D graphics
- **pdfjs-dist** - PDF parsing
- **mammoth** - DOCX parsing
- **tesseract.js** - OCR for images
- **lucide-react** - Icons
- **chart.js** - Charts
- **tailwindcss** - Styling
- **vite** - Build tool

Total install size: ~200MB (includes all dependencies)

---

## 🎯 First Test

1. **Landing Page**: See 3D animation with floating resumes
2. Click **"Try Live Demo"**
3. Select **"Frontend Developer"**
4. Click **"Paste Text"** tab
5. Copy content from `sample-resumes/frontend-developer-sample.txt`
6. Paste into textarea
7. Click **"Analyze Resume"**
8. Explore all tabs!

---

## 🔧 Build for Production

```bash
npm run build
```

Output will be in `dist/` folder - ready to deploy!

---

## 🌐 Deployment Options

### Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

### Netlify
```bash
npm install -g netlify-cli
netlify deploy
```

### GitHub Pages
```bash
npm run build
# Upload dist/ folder
```

---

## 💡 Tips

- **First load might be slow** due to Three.js initialization
- **Use Chrome or Firefox** for best performance
- **Sample resume** is provided for testing
- **3D scenes work best** on devices with GPU

---

## 🐛 Common Issues

### "Cannot find module"
```bash
rm -rf node_modules package-lock.json
npm install
```

### Port 5173 already in use
```bash
# Kill existing process or change port in vite.config.js
```

### 3D scene not showing
- Check browser console for WebGL errors
- Try different browser
- Update graphics drivers

---

## 📱 Mobile Testing

The app is responsive but 3D interactions work best on desktop/laptop with mouse.

---

**Need help? Check README.md for full documentation!**
