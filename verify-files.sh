#!/bin/bash

# Resume Intelligence Platform - File Verification Script
# Run this to ensure all files are present before running the app

echo "🔍 Verifying Resume Intelligence Platform Files..."
echo ""

ERROR_COUNT=0

# Check essential files
check_file() {
    if [ -f "$1" ]; then
        echo "✅ $1"
    else
        echo "❌ MISSING: $1"
        ((ERROR_COUNT++))
    fi
}

check_dir() {
    if [ -d "$1" ]; then
        echo "✅ $1/"
    else
        echo "❌ MISSING: $1/"
        ((ERROR_COUNT++))
    fi
}

echo "📦 Configuration Files:"
check_file "package.json"
check_file "vite.config.js"
check_file "tailwind.config.js"
check_file "postcss.config.js"
check_file "index.html"
check_file ".gitignore"
echo ""

echo "📖 Documentation:"
check_file "README.md"
check_file "SETUP.md"
check_file "DEMO-SCRIPT.md"
check_file "FEATURES.md"
check_file "CHANGELOG-3D.md"
check_file "VISUAL-GUIDE-3D.md"
check_file "TESTING-GUIDE.md"
echo ""

echo "📁 Directories:"
check_dir "src"
check_dir "src/components"
check_dir "src/pages"
check_dir "src/scenes"
check_dir "src/utils"
check_dir "sample-resumes"
echo ""

echo "🎨 Source Files:"
check_file "src/App.jsx"
check_file "src/main.jsx"
check_file "src/index.css"
echo ""

echo "🧩 Components:"
check_file "src/components/FileUpload.jsx"
echo ""

echo "📄 Pages:"
check_file "src/pages/LandingPage.jsx"
check_file "src/pages/Dashboard.jsx"
check_file "src/pages/ResultsPage.jsx"
echo ""

echo "🌌 3D Scenes:"
check_file "src/scenes/LandingScene.js"
check_file "src/scenes/ParticleBackground.js"
check_file "src/scenes/FloatingResumeCard.js"
check_file "src/scenes/ScoreRing.js"
check_file "src/scenes/ScoreVisualization.js"
check_file "src/scenes/SkillTimeline.js"
echo ""

echo "🛠️ Utilities:"
check_file "src/utils/resumeParser.js"
check_file "src/utils/scoringEngine.js"
echo ""

echo "📝 Sample Data:"
check_file "sample-resumes/frontend-developer-sample.txt"
echo ""

echo "═══════════════════════════════════════"
if [ $ERROR_COUNT -eq 0 ]; then
    echo "✅ ALL FILES PRESENT!"
    echo ""
    echo "You're ready to run:"
    echo "  npm install"
    echo "  npm run dev"
else
    echo "❌ FOUND $ERROR_COUNT MISSING FILES"
    echo ""
    echo "Please ensure all files are present before running."
fi
echo "═══════════════════════════════════════"
