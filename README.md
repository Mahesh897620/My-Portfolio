# Mahesh Thatiparthi — Portfolio

**Live:** https://sample-firebase-ai-app-96285.web.app  
**Repository:** https://github.com/Mahesh897620/portfolio

Built with **React 18** + **Vite** + **Tailwind CSS** + **Three.js** + **Firebase Hosting**

---

## 🎯 Sections

| Section | Features |
|---------|----------|
| **Hero** | Typewriter animation, 3D background (Three.js), CTA buttons |
| **About** | Timeline, profile circle, stats cards (10+ Projects, 3 Hackathons, etc.) |
| **Skills** | Radar chart (React, Python, Node.js, etc.), tech icon grid |
| **Projects** | Live GitHub project feed with "View on GitHub" links |
| **Achievements** | Real verified achievements (OpenEnv, AMD Hackathon, Elder AI, B.Tech) |
| **Contact** | Email form, contact cards (Email/GitHub/LinkedIn), QR code vCard |

---

## ✨ Key Features

- 🌙 **Dark Theme** with 4 color variants (Cyan, Purple, Green, Pink)
- 🎨 **Cyberpunk Aesthetic** with neon accents and glassmorphism
- 🎬 **3D Hero Scene** using Three.js with automatic fallback
- 💬 **AI Chat Assistant** (Claude API, graceful fallback with email)
- 🔗 **Live GitHub Feed** - Real-time project showcase
- 🏆 **Real Verified Achievements** - No fake claims
- 📱 **Fully Responsive** - Desktop, tablet, mobile
- 🔌 **PWA Installable** - Service Worker + offline support
- 🔄 **Anchor-based Navigation** - Smooth scroll between sections
- 🎹 **Easter Egg** - Type `sudo` for a surprise
- 📊 **Analytics Ready** - Google Analytics scaffolded (add your ID)
- 🚀 **Firebase Hosted** - Global CDN with auto-HTTPS

---

## 🛠 Tech Stack

```
Frontend:     React 18 + Vite 5.4.21
Styling:      Tailwind CSS 3 + PostCSS
Animations:   Framer Motion
3D:           Three.js + @react-three/fiber
Charts:       Recharts (Radar chart)
Icons:        lucide-react + react-icons
State:        Context API (Theme)
Hosting:      Firebase Hosting
Functions:    Firebase Functions (for secure API proxies)
Analytics:    Google Analytics 4 (scaffolded)
Forms:        EmailJS (for contact form)
QR Codes:     qrcode.react
PWA:          Workbox (service workers + offline)
```

---

## 🚀 Local Development

### Prerequisites
- **Node.js** 18+ (with npm 9+)
- **Git**

### Setup

1. **Clone the repo:**
   ```bash
   git clone https://github.com/Mahesh897620/portfolio.git
   cd portfolio
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start dev server:**
   ```bash
   npm run dev
   ```
   Opens [http://localhost:8080](http://localhost:8080)

4. **(Optional) Set up AI Chat:**
   - Create `.env.local`:
     ```
     VITE_ANTHROPIC_API_KEY=your_anthropic_key_here
     ```
   - Restart dev server: `npm run dev`

---

## 📦 Build & Deploy

### Production Build
```bash
npm run build
```
Outputs optimized `dist/` folder (~2.2 MB).

### Deploy to Firebase
```bash
npm run deploy
# Or manually:
npm run build && npx firebase-tools deploy --only hosting
```

---

## 📝 Environment Variables

| Variable | Location | Purpose |
|----------|----------|---------|
| `VITE_ANTHROPIC_API_KEY` | `.env.local` | AI Chat (dev only) |
| `ANTHROPIC_API_KEY` | Firebase Functions Secrets | AI Chat API proxy (production) |
| `VITE_EMAILJS_*` | `.env.local` | Contact form service keys |

---

## 🎨 Customization

### Update Personal Info
Edit `src/constants/data.js`:
```javascript
export const personalInfo = {
  name: 'Your Name',
  email: 'your.email@example.com',
  // ... more fields
};
```

### Change Theme Colors
Edit `tailwind.config.js`:
```javascript
theme: {
  colors: {
    'neon-cyan': '#00FFFF',    // Change these
    'neon-purple': '#BF00FF',
    // ...
  }
}
```

### Update Google Analytics
In `index.html`, replace `G-XXXXXXXXXX` with your real measurement ID:
```html
<script async src="https://www.googletagmanager.com/gtag/js?id=G-YOUR_REAL_ID"></script>
```

---

## 📱 Browser Support

- ✅ Chrome/Edge 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Mobile browsers (iOS Safari, Android Chrome)

---

## 🤝 Contributing

Found a bug or have an improvement idea? Issues and PRs welcome!

---

## 📄 License

MIT License — Feel free to use this as a template for your own portfolio!

---

## 👤 About

**Mahesh Thatiparthi**  
Full-Stack Developer | AI/ML Engineer | Co-founder @ Elder AI  
🇮🇳 Based in Rajkot, India

- 🔗 [GitHub](https://github.com/Mahesh897620)
- 💼 [LinkedIn](https://www.linkedin.com/in/mahesh-thatiparthi-8a9428315/)
- 📧 [Email](mailto:thatiparthimahesh31@gmail.com)

---

**Built with ❤️ using React, Vite, and a lot of coffee ☕**
