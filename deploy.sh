#!/bin/bash

# 🚀 Quick Deployment Script for Mahesh Portfolio
# Usage: bash deploy.sh

set -e  # Exit on error

echo "======================================"
echo "🚀 Mahesh Portfolio - Firebase Deploy"
echo "======================================"
echo ""

# Check if Firebase CLI is installed
if ! command -v firebase &> /dev/null; then
    echo "❌ Firebase CLI not found. Installing..."
    npm install -g firebase-tools
fi

# Check if user is logged in
echo "✅ Checking Firebase login status..."
firebase projects:list > /dev/null 2>&1 || {
    echo "⚠️  Not logged into Firebase. Logging in..."
    firebase login
}

# Get current project
PROJECT=$(firebase projects:list --json | jq -r '.result[0].projectId // empty')
if [ -z "$PROJECT" ]; then
    echo "❌ No Firebase project found. Please run: firebase init"
    exit 1
fi

echo "✅ Using Firebase project: $PROJECT"
echo ""

# 1. Build
echo "📦 Building for production..."
npm run build
echo "✅ Build complete!"
echo ""

# 2. Check dist folder
if [ ! -d "dist" ]; then
    echo "❌ dist/ folder not found after build"
    exit 1
fi
echo "✅ dist/ folder ready with $(ls -1 dist/assets | wc -l) asset files"
echo ""

# 3. Confirm before deploy
echo "⚠️  About to deploy to: https://${PROJECT}.web.app"
echo ""
read -p "Continue? (y/n) " -n 1 -r
echo ""
if [[ ! $REPLY =~ ^[Yy]$ ]]; then
    echo "❌ Deploy cancelled"
    exit 1
fi

# 4. Deploy
echo ""
echo "🚀 Deploying to Firebase..."
firebase deploy

echo ""
echo "======================================"
echo "✅ DEPLOYMENT COMPLETE!"
echo "======================================"
echo ""
echo "🌐 Live URL: https://${PROJECT}.web.app"
echo ""
echo "📋 Next steps:"
echo "   1. Visit the live URL"
echo "   2. Test all features"
echo "   3. Update EmailJS keys if needed"
echo "   4. Check Firebase Functions logs if AI chat not working"
echo ""
echo "📚 For more help: See DEPLOYMENT_GUIDE.md"
