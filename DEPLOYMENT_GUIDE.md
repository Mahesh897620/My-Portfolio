# 🚀 Phase 10: Deployment Guide

## Pre-Deployment Checklist ✅

- [x] All `console.log` statements removed
- [x] `.env` file configured (has API keys template)
- [x] `.env` added to `.gitignore`
- [x] Placeholder content verified (About page shows fallback design)
- [x] `404` page configured in `firebase.json`
- [x] PWA manifest icons present in `/public/icons/`
- [x] Production build successful (`dist/` folder ready)
- [x] Firebase Functions setup (`functions/` directory created)
- [x] `firebase.json` updated with function rewrites
- [x] Sitemap generated at `public/sitemap.xml`

---

## BEFORE YOU DEPLOY: Critical Setup Steps

### 1️⃣ Get EmailJS Credentials
Your application uses **EmailJS** for the contact form. You need:
- **Service ID** — https://dashboard.emailjs.com/ → Services → your service → Service ID
- **Template ID** — https://dashboard.emailjs.com/ → Email Templates → your template → Template ID
- **Public Key** — https://dashboard.emailjs.com/ → Account → API Keys → Public Key

**Update `.env` file:**
```bash
VITE_EMAILJS_SERVICE_ID=your_service_id_here
VITE_EMAILJS_TEMPLATE_ID=your_template_id_here
VITE_EMAILJS_PUBLIC_KEY=your_public_key_here
```

### 2️⃣ Firebase Project Setup

If you haven't already, create a Firebase project:
```bash
# Install Firebase CLI globally
npm install -g firebase-tools

# Login to Firebase
firebase login

# Initialize Firebase in your project (if not done)
firebase init

# Check your current project
firebase projects:list

# Set your project (replace YOUR_PROJECT_ID)
firebase use YOUR_PROJECT_ID
```

### 3️⃣ Set up Firebase Functions Environment Variable

The AI chat feature uses Firebase Functions to proxy Anthropic API calls securely.

```bash
# Set the Anthropic API key in Firebase Functions config
firebase functions:config:set anthropic.api_key="sk-ant-your-api-key-here"

# Verify it was set
firebase functions:config:get
```

---

##  🔧 Deployment Commands

### Step 1: Build for Production
```bash
npm run build
```
This creates optimized bundles in the `dist/` folder.

### Step 2: Deploy to Firebase

**Option A: Deploy Everything (Hosting + Functions)**
```bash
# This runs: build + firebase deploy --only hosting,functions
npm run deploy
```

**Option B: Deploy Only Hosting (if functions are already deployed)
**
```bash
firebase deploy --only hosting
```

**Option C: Deploy Only Functions**
```bash
firebase deploy --only functions
```

**Option D: Manual Deployment Commands**
```bash
# Build first
npm run build

# Deploy Firebase Hosting
firebase deploy --only hosting

# Deploy Firebase Functions separately
cd functions && npm install && cd ..
firebase deploy --only functions
```

---

## ✅ Post-Deployment Testing

### 1. Test Live URL
Your portfolio will be deployed to: **https://mahesh-portfolio.web.app**

After deployment, verify:
- [ ] Homepage loads correctly
- [ ] All navigation links work
- [ ] Theme switcher (cyan/purple/green/pink) works
- [ ] Dark mode toggle works

### 2. Test Features

#### Contact Form
- [ ] Fill out the contact form
- [ ] Click "Send Message"
- [ ] Should receive an email notification

#### AI Chat
- [ ] Click the AI Chat icon
- [ ] Type a message
- [ ] Should get a response from Claude AI (proxied via Firebase Functions)

#### Terminal Easter Egg
- [ ] Press any key to open terminal (or find the easter egg trigger)
- [ ] Type `sudo` and press Enter
- [ ] Should see a fun secret message/mode

#### QR Code
- [ ] Go to Contact section
- [ ] Click "Download QR"
- [ ] QR code should download as PNG
- [ ] Scan QR code to verify it points to your GitHub

#### Mobile Responsiveness
- [ ] Open DevTools (F12)
- [ ] Toggle device toolbar (Ctrl+Shift+M on Windows, Cmd+Shift+M on Mac)
- [ ] Test on iPhone 14
- [ ] All components should be responsive

---

## 🔍 Debugging

### View Logs
```bash
# View Hosting logs
firebase hosting:channel:list
firebase functions:log

# View Function-specific logs
firebase functions:log --lines 50
```

### Test Functions Locally
```bash
# Start Firebase Emulator Suite (includes Functions emulator)
firebase emulators:start

# Your local app will run on http://localhost:5000
# Functions will be available at http://localhost:5001
```

---

## 🛠️ Firebase Functions Setup Details

The `functions/index.js` file provides an Express proxy for Anthropic API:

- **Endpoint:** `POST /api/anthropic`
- **Purpose:** Securely forwards requests to Anthropic API without exposing the API key
- **Config:** `ANTHROPIC_API_KEY` stored in Firebase Functions environment

When the frontend calls `/api/anthropic`, the function:
1. Receives the request (containing `messages`, `model`, etc.)
2. Adds the secure `ANTHROPIC_API_KEY` header
3. Forwards to `https://api.anthropic.com/v1/messages`
4. Returns response to frontend

---

## 📊 Sitemap for SEO

**Sitemap location:** `public/sitemap.xml`

Includes all main routes:
- `/` (homepage)
- `/#about`
- `/#skills`
- `/#projects`
- `/#github`
- `/#experience`
- `/#contact`

**Submit to Google Search Console:**
1. Go to https://search.google.com/search-console
2. Add your domain: `mahesh-portfolio.web.app`
3. Add sitemap: https://mahesh-portfolio.web.app/sitemap.xml
4. Google will start indexing your portfolio

---

## ❌ Troubleshooting

### "Firebase CLI not found"
```bash
npm install -g firebase-tools
firebase login
```

### "Permission denied" during deploy
```bash
# Make sure you're logged in as the correct Firebase user
firebase logout
firebase login

# Set the correct project
firebase use YOUR_PROJECT_ID
```

### "Functions deploy failed"
```bash
# Make sure functions exist
ls functions/

# Install dependencies
cd functions && npm install && cd ..

# Deploy again
firebase deploy --only functions
```

### "AI Chat not working in production"
- [ ] Verify `ANTHROPIC_API_KEY` is set in Firebase Functions
- [ ] Check Firebase Functions logs: `firebase functions:log`
- [ ] Verify `/api/anthropic` is responding: `curl https://mahesh-portfolio.web.app/api/anthropic`

### "Contact form not sending emails"
- [ ] Verify EmailJS credentials in `.env` are correct
- [ ] Check EmailJS dashboard for service/template configuration
- [ ] Verify contact form is calling `emailjs.send()` with correct IDs

---

## 📝 Environment Variables Summary

| Variable | Location | Purpose | Status |
|----------|----------|---------|--------|
| `VITE_EMAILJS_SERVICE_ID` | `.env` | Contact form email service | ⏳ TO DO |
| `VITE_EMAILJS_TEMPLATE_ID` | `.env` | Contact form email template | ⏳ TO DO |
| `VITE_EMAILJS_PUBLIC_KEY` | `.env` | EmailJS authentication | ⏳ TO DO |
| `VITE_ANTHROPIC_API_KEY` | `.env` | AI chat (dev only) | ✅ SET |
| `ANTHROPIC_API_KEY` | Firebase Functions | AI chat (production proxy) | ⏳ TO DO |

---

## 🎉 Success!

Once everything is deployed and tested, your portfolio will be **live at:**

**🌐 https://mahesh-portfolio.web.app**

Congratulations! Your full-stack portfolio with AI features, Firebase hosting, PWA support, and Firebase Functions is now live! 🚀
