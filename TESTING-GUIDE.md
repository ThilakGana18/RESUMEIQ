# 🧪 TESTING & DEPLOYMENT GUIDE

## ✅ Pre-Flight Checklist

Before running the application, verify:

- [x] All source files present (14 files)
- [x] Package.json configured correctly
- [x] Dependencies listed
- [x] Vite config present
- [x] Tailwind config present
- [x] No syntax errors in code
- [x] All imports correct
- [x] Sample resume included

**Status: ✅ ALL CHECKS PASSED**

---

## 🚀 Installation & Run Instructions

### Step 1: Navigate to Project
```bash
cd resume-intelligence-platform
```

### Step 2: Install Dependencies
```bash
npm install
```

**Expected time:** 2-3 minutes  
**Expected size:** ~200MB node_modules

**What gets installed:**
- react (UI framework)
- three (3D graphics)
- pdfjs-dist (PDF parsing)
- mammoth (DOCX parsing)
- tesseract.js (OCR)
- lucide-react (icons)
- tailwindcss (styling)
- vite (build tool)

### Step 3: Start Development Server
```bash
npm run dev
```

**Expected output:**
```
  VITE v5.0.8  ready in 523 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
  ➜  press h to show help
```

### Step 4: Open Browser
The app should auto-open at `http://localhost:5173`

If not, manually navigate to: **http://localhost:5173**

---

## 🧪 Testing Checklist

### Phase 1: Landing Page
- [ ] Page loads without errors
- [ ] Particles visible and moving (desktop only)
- [ ] No particles on mobile (check responsive mode)
- [ ] "Try Live Demo" button works
- [ ] Animations smooth (60 FPS)
- [ ] No console errors

**Expected:**
- 250 particles floating slowly
- Colors: Cyan, Purple, Pink, Green
- Smooth camera movement
- GPU usage < 10%

### Phase 2: Dashboard
- [ ] Job role selection works
- [ ] All 8 roles listed
- [ ] File upload drag-drop works
- [ ] File validation works (try .txt - should fail)
- [ ] PDF upload works
- [ ] DOCX upload works
- [ ] Image upload works (PNG/JPG)
- [ ] Progress bar shows
- [ ] Text extraction displays
- [ ] Paste text mode works
- [ ] **3D Floating Card appears after upload** ✨
- [ ] Card rotates slowly
- [ ] Card floats up/down
- [ ] "Ready to Analyze" text visible
- [ ] Analyze button enables when ready

**Expected 3D Card:**
- Thin rectangular card
- Blue color (default)
- Slow rotation (~0.002 rad/frame)
- Floating motion (sine wave)
- Clean rendering

### Phase 3: Results Page - Overview Tab
- [ ] Score displays correctly
- [ ] **3D Score Ring visible** ✨
- [ ] Ring fills based on score
- [ ] Ring color correct (Red/Yellow/Green)
- [ ] **3D Floating Card visible** ✨
- [ ] Card shows correct score
- [ ] Card color matches score
- [ ] Category scores display
- [ ] Quick stats show
- [ ] No rendering issues

**Expected Score Ring:**
- Torus shape
- Smooth fill animation
- Slow rotation
- Gentle tilt
- Gray background ring

**Expected Floating Card:**
- Same as Dashboard
- Now shows actual score number
- Color changes with score:
  - Green if 70+
  - Orange if 40-69
  - Red if <40

### Phase 4: Results Page - Other Tabs
- [ ] 3D Score Breakdown works
- [ ] Can rotate camera with drag
- [ ] Can zoom with scroll
- [ ] Click orbs for details
- [ ] Skill Timeline renders
- [ ] Timeline interactive
- [ ] Insights tab loads
- [ ] Heatmap tab loads
- [ ] All tabs switch smoothly

### Phase 5: Performance
- [ ] Page loads in < 3 seconds
- [ ] Animations smooth (50-60 FPS)
- [ ] No memory leaks (check DevTools)
- [ ] GPU usage < 10%
- [ ] CPU usage reasonable
- [ ] No console warnings
- [ ] Responsive on mobile

### Phase 6: Error Handling
- [ ] Invalid file type rejected
- [ ] Large file (>10MB) rejected
- [ ] Empty resume text rejected
- [ ] No role selected shows alert
- [ ] 3D scenes clean up on tab switch
- [ ] No errors on page refresh

---

## 🐛 Troubleshooting

### Issue: npm install fails
**Possible causes:**
- No internet connection
- Node.js version too old
- Disk space full

**Solutions:**
```bash
# Check Node version (need 16+)
node --version

# Clear npm cache
npm cache clean --force

# Try again
npm install
```

### Issue: 3D scenes don't appear
**Possible causes:**
- WebGL not supported
- Graphics drivers outdated
- Browser too old

**Solutions:**
- Check WebGL: Visit https://get.webgl.org/
- Update browser to latest version
- Update graphics drivers
- Try different browser (Chrome/Firefox)

**Check in console:**
```javascript
// Open browser console (F12)
// Type:
console.log(window.WebGLRenderingContext ? "WebGL available" : "WebGL NOT available");
```

### Issue: Particles lag on desktop
**Possible causes:**
- Too many particles
- Low-end GPU
- Other apps using GPU

**Solutions:**
Edit `src/scenes/ParticleBackground.js`:
```javascript
// Line ~69: Reduce particle count
this.createParticles(150); // Changed from 250
```

### Issue: Floating card doesn't rotate
**Possible causes:**
- JavaScript error
- React strict mode issue

**Solutions:**
- Check browser console for errors
- Verify Three.js loaded correctly
- Check that `floatingCardSceneRef.current` exists

### Issue: Score ring not filling
**Possible causes:**
- Score value not passed correctly
- Geometry creation issue

**Solutions:**
- Check `results.finalScore` exists
- Verify score is a number (0-100)
- Check console for errors

### Issue: Build fails
**Run:**
```bash
npm run build
```

**If it fails:**
```bash
# Clear cache
rm -rf node_modules
rm package-lock.json

# Reinstall
npm install

# Try build again
npm run build
```

---

## 📊 Performance Benchmarks

### Expected Metrics

| Metric | Target | Acceptable | Poor |
|--------|--------|------------|------|
| Initial Load | < 3s | < 5s | > 5s |
| FPS (Desktop) | 60 | 50-60 | < 50 |
| FPS (Mobile) | 50+ | 40-50 | < 40 |
| GPU Usage | < 10% | < 15% | > 15% |
| Memory | < 150MB | < 200MB | > 200MB |

### How to Measure

**FPS:**
1. Open DevTools (F12)
2. Performance tab
3. Click record
4. Interact with app for 10 seconds
5. Stop recording
6. Check FPS graph

**GPU Usage:**
- Chrome: chrome://gpu
- Firefox: about:support
- Task Manager: GPU column

**Memory:**
1. DevTools → Memory tab
2. Take heap snapshot
3. Check total size

---

## 🚢 Production Deployment

### Build for Production
```bash
npm run build
```

**Output:** `dist/` folder with optimized files

### Deploy to Vercel
```bash
# Install Vercel CLI
npm install -g vercel

# Deploy
vercel

# Follow prompts
```

### Deploy to Netlify
```bash
# Install Netlify CLI
npm install -g netlify-cli

# Build first
npm run build

# Deploy
netlify deploy --prod --dir=dist
```

### Deploy to GitHub Pages

1. Update `vite.config.js`:
```javascript
export default defineConfig({
  base: '/resume-intelligence-platform/',
  // ... rest of config
});
```

2. Build:
```bash
npm run build
```

3. Push to GitHub

4. Enable GitHub Pages in repo settings

### Deploy to Static Host

Upload `dist/` folder contents to:
- AWS S3 + CloudFront
- Google Cloud Storage
- Azure Static Web Apps
- Any CDN

**That's it!** Static files, no server needed.

---

## 🔍 Code Quality Checks

### Lint Check (if eslint configured)
```bash
npm run lint
```

### Format Check (if prettier configured)
```bash
npm run format
```

### Type Check (if TypeScript)
```bash
npm run type-check
```

---

## 📱 Mobile Testing

### Responsive Breakpoints
- Desktop: 1920x1080
- Laptop: 1366x768
- Tablet: 768x1024
- Mobile: 375x667

### Test in DevTools
1. F12 → Toggle device toolbar
2. Try all breakpoints
3. Verify:
   - Particles disabled on mobile
   - Layout responsive
   - Touch works
   - No horizontal scroll

### Real Device Testing
Test on:
- iPhone (Safari)
- Android (Chrome)
- iPad (Safari)

---

## 🎯 Demo Day Preparation

### 1 Week Before
- [ ] Test on demo laptop
- [ ] Check internet connection speed
- [ ] Prepare backup (screenshots)
- [ ] Practice demo script
- [ ] Test with sample resumes

### 1 Day Before
- [ ] Full system test
- [ ] Clear browser cache
- [ ] Update dependencies
- [ ] Test build process
- [ ] Backup project files

### Demo Day Morning
- [ ] Arrive early
- [ ] Test on venue WiFi
- [ ] Have mobile hotspot ready
- [ ] Charge laptop fully
- [ ] Keep power adapter handy

### During Demo
- [ ] Close unnecessary apps
- [ ] Disable notifications
- [ ] Use incognito window (fresh state)
- [ ] Have sample resume ready
- [ ] Keep DevTools closed (unless showcasing)

---

## 🎓 Success Criteria

### Minimum Viable Demo
✅ Landing page loads with particles  
✅ Can upload resume  
✅ 3D floating card appears  
✅ Analysis completes  
✅ Results show with 3D enhancements  
✅ No console errors

### Perfect Demo
✅ All of above PLUS  
✅ Smooth 60 FPS  
✅ Interactive orbs work  
✅ Timeline visualization works  
✅ All tabs functional  
✅ Impressive visual impact

### Judge Wow Moments
1. Landing particles (first impression)
2. File upload → 3D card appears
3. Drag to rotate 3D score orbs
4. Skill timeline evolution
5. Real-time suggestions

---

## 📞 Support

If you encounter issues:

1. **Check console** (F12) for errors
2. **Check network tab** for failed requests
3. **Clear cache** and refresh
4. **Try different browser**
5. **Check documentation** (README.md, CHANGELOG-3D.md)

---

## ✅ Final Pre-Demo Checklist

Day of demo:
- [ ] `npm install` completed successfully
- [ ] `npm run dev` starts without errors
- [ ] Landing page loads with particles
- [ ] Dashboard file upload works
- [ ] 3D floating card appears after upload
- [ ] Results page shows 3D score ring
- [ ] All 3D effects smooth (50-60 FPS)
- [ ] No console errors
- [ ] Sample resume ready to use
- [ ] Laptop fully charged
- [ ] Demo script memorized
- [ ] Confident and ready!

---

**You're ready to win! 🏆**

Good luck at the hackathon! 🚀
