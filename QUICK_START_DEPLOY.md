# Phase 10: Quick Start - Deploy & Test

## 🚀 One-Command Deployment

```bash
# Make sure you have:
# 1. Firebase CLI installed: npm install -g firebase-tools
# 2. Logged into Firebase: firebase login  
# 3. Your Firebase project set: firebase use YOUR_PROJECT_ID
# 4. EmailJS keys in .env (optional - contact form won't work without)

# Run deployment
bash deploy.sh
```

The script will:
1. ✅ Check Firebase CLI and login
2. ✅ Build for production
3. ✅ Deploy hosting + functions to Firebase
4. ✅ Show you the live URL

---

## 📋 Pre-Deployment Checklist

Before running `bash deploy.sh`:

### 1. EmailJS Setup (For Contact Form)
```bash
# Go to: https://dashboard.emailjs.com/

# Get your:
# - Service ID (Services → your service → copy ID)
# - Template ID (Email Templates → your template → copy ID)  
# - Public Key (Account → API Keys → copy Public Key)

# Update .env file:
VITE_EMAILJS_SERVICE_ID=service_xxxxxxxxxxxxxxxxx
VITE_EMAILJS_TEMPLATE_ID=template_xxxxxxxxxxxxxxxxx
VITE_EMAILJS_PUBLIC_KEY=public_key_xxxxxxxxxxxxxxx
```

### 2. Firebase Project & Login
```bash
# Login to Firebase (if not already)
firebase login

# List your projects to find PROJECT_ID
firebase projects:list

# Set your project
firebase use YOUR_PROJECT_ID

# Verify configuration
firebase projects:list
```

### 3. Set Anthropic Key for AI Chat
```bash
# Store Anthropic API key in Firebase Functions environment
firebase functions:config:set anthropic.api_key="sk-ant-xxxxxxxx"

# Verify it was set
firebase functions:config:get
# Output should show anthropic.api_key value

# Note: This is DIFFERENT from .env VITE_ANTHROPIC_API_KEY
# - VITE_ANTHROPIC_API_KEY: for local dev (dev server proxy)
# - ANTHROPIC_API_KEY: for production (Firebase Functions proxy)
```

---

## ✅ Post-Deployment Testing Checklist

### Step 1: Access Live URL
After deploy completes, visit:
```
https://YOUR_PROJECT_ID.web.app
```

Or check `firebase.json` for the exact URL.

### Step 2: Core Features
- [ ] **Homepage loads** - Should see logo, navigation, hero section
- [ ] **Scroll works** - Smooth scrolling through sections
- [ ] **Navigation links** - Click navbar items (About, Skills, Projects, etc.)
- [ ] **404 handling** - Go to broken URL like `/xyz` → should see 404 page

### Step 3: Theme Controls
- [ ] **Theme buttons** (top-right):
  - Click cyan → changes primary color to cyan
  - Click purple → changes primary color to purple
  - Click green → changes primary color to green
  - Click pink → changes primary color to pink
- [ ] **Dark/Light toggle** - Click sun/moon icon
  - Verify dark mode works properly
  - Verify page persists theme preference on reload

### Step 4: Contact Form Testing
```bash
# Only works if EmailJS keys are properly configured in .env

Steps:
1. Scroll to Contact section
2. Fill in:
   - Name: John Doe
   - Email: test@example.com
   - Subject: Test Inquiry (select from dropdown)
   - Message: Testing the contact form
3. Click "Send Message"
4. Check for success toast notification
5. Check your email inbox for the message
```

**If contact form fails:**
- [ ] Check .env file has correct EmailJS keys
- [ ] Verify email template is configure in EmailJS dashboard
- [ ] Open browser console (F12) → check error messages
- [ ] Verify network request went to EmailJS API

### Step 5: AI Chat Testing
```bash
# Only works if Anthropic key is set in Firebase Functions

Steps:
1. Look for AI Chat icon (usually bottom-right)
2. Click to open chat
3. Type a message: "What is your technical background?"
4. Should receive AI response from Claude
```

**If AI Chat fails:**
- [ ] Check Firebase Functions logs: `firebase functions:log`
- [ ] Verify API key was set: `firebase functions:config:get`
- [ ] Network tab should show request to `/api/anthropic`
- [ ] Check response status code

### Step 6: Easter Egg - Terminal
```bash
# Trigger the terminal easter egg
1. Click the terminal icon or press a key in the terminal
2. Type: sudo
3. Should see matrix/special effect
```

### Step 7: QR Code Download
```bash
# Test QR code generation and download
1. Go to Contact section
2. Click "Download QR"
3. File should download as PNG with your GitHub QR
4. Scan with phone camera to verify it links to GitHub
```

### Step 8: Mobile & Responsive
```bash
# Test on mobile screen sizes
1. Open DevTools: Ctrl+Shift+I (Windows) or Cmd+Option+I (Mac)
2. Toggle device toolbar: Ctrl+Shift+M or Cmd+Shift+M
3. Select "iPhone 14" from dropdown
4. Test all features:
   - Navigation works on mobile
   - Layouts reflow correctly
   - Touch interactions work
   - No horizontal scrolling
```

### Step 9: PWA Installation
```bash
# Test Progressive Web App installability
1. Go to https://YOUR_PROJECT_ID.web.app
2. Browser should show "Install app" prompt (top-right or bottom)
3. Click install
4. App should install as if it were a native app
5. Open from desktop/home screen
6. Should work offline (cached by service worker)
```

### Step 10: Performance
```bash
# Check build quality
1. Open DevTools → Network tab
2. Reload page
3. Check:
   - Initial load < 5 seconds
   - CSS file: 117.84 kB
   - Main JS: 54.12 kB
   - Largest chunk: vendor-three.js 971.28 kB (but lazy loaded)
4. Open Lighthouse tab → click "Analyze page load"
5. Should see good scores for Performance, Accessibility, etc.
```

---

## 🔍 Debugging Issues

### Issue: Contact Form Not Sending

**Solution:**
```bash
# Check EmailJS configuration
1. Visit https://dashboard.emailjs.com/
2. Verify Service ID matches VITE_EMAILJS_SERVICE_ID
3. Verify Template ID matches VITE_EMAILJS_TEMPLATE_ID
4. Verify Public Key matches VITE_EMAILJS_PUBLIC_KEY
5. Make sure email template includes {message}, {from_name}, {reply_to}

# Check .env file
cat .env | grep EMAILJS

# Clear browser cache and reload
Ctrl+Shift+Delete (open Clear Browsing Data)
Select "All time" and clear
Reload page
```

### Issue: AI Chat Not Working

**Solution:**
```bash
# Check Firebase Functions
firebase functions:log

# You should see recent logs showing requests to /api/anthropic

# Verify Anthropic key is set
firebase functions:config:get

# If not set, configure it:
firebase functions:config:set anthropic.api_key="sk-ant-YOUR_KEY"

# Redeploy functions
firebase deploy --only functions

# Wait 1-2 minutes for functions to update and try again
```

### Issue: Page Not Loading or Shows 404

**Solution:**
```bash
# Check hosting was deployed
firebase hosting:channel:list

# Verify dist folder exists and has content
ls -la dist/
ls -la dist/assets | wc -l  # Should show many files

# Redeploy hosting
firebase deploy --only hosting
```

### Issue: Service Worker / Offline Not Working

**Solution:**
```bash
# Clear service workers
1. Open DevTools → Application tab
2. Find "Service Workers" section
3. Click "Unregister" to unregister all SWs
4. Reload page
5. New SW should install automatically

# Or from command line
firebase hosting:channel:list
firebase deploy --only hosting
```

---

## 📊 Expected Performance

After deployment, you should see:

```
Homepage Load:     ~2-3 seconds (first visit)
After Cache:       ~0.5 seconds (PWA)
Lighthouse Score:  90+ (Performance, 95+ Accessibility)

Bundle Sizes:
- HTML:            6.81 kB
- CSS:             117.84 kB
- JS (main):       54.12 kB
- JS (vendor):     1.7 MB total (lazy loaded as needed)
- Images/Icons:    ~50 kB

Total Initial:     ~180 kB (gzipped)
```

---

## 🎉 Success Indicators

✅ You're done when:
- [ ] Page loads in < 3 seconds
- [ ] All navigation works
- [ ] Theme switching works
- [ ] Contact form sends emails (if EmailJS configured)
- [ ] AI Chat responds (if Anthropic API key set)
- [ ] Mobile responsive
- [ ] PWA installable
- [ ] Terminal easter egg works
- [ ] No console errors

---

## 📚 Learn More

See `DEPLOYMENT_GUIDE.md` for:
- Detailed environment variable setup
- Troubleshooting each feature
- How Firebase Functions work
- Local testing with Firebase Emulator
- Advanced configuration

---

## 🚀 Live URL

**Your portfolio is live at:**
```
https://YOUR_PROJECT_ID.web.app
```

**Share your portfolio:**
- Twitter: `Check out my portfolio: https://YOUR_PROJECT.web.app`
- LinkedIn: Add to profile
- Resume: Add URL to "Portfolio" section

Congratulations! Your AI-powered portfolio is now live! 🎊
