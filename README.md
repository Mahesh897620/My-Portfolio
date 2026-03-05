# My Portfolio

A modern, responsive portfolio website built with **React**, **Vite**, and **Tailwind CSS**.

## Tech Stack

| Layer     | Technology            |
|-----------|-----------------------|
| Framework | React 18              |
| Build     | Vite 5                |
| Styling   | Tailwind CSS 3        |
| Routing   | react-router-dom v6   |
| Language  | JavaScript (JSX)      |

## Project Structure

```
src/
├── assets/          # Static assets (images, icons, fonts)
├── components/
│   ├── Navbar.jsx   # Sticky navigation with mobile menu
│   └── Footer.jsx   # Footer with social links
├── hooks/
│   └── useScrollPosition.js  # Scroll-aware custom hook
├── pages/
│   ├── Home.jsx     # Hero / landing section
│   ├── About.jsx    # Bio + skills grid
│   ├── Projects.jsx # Project cards
│   └── Contact.jsx  # Contact form + info
├── App.jsx          # Router setup
├── main.jsx         # React entry point
└── index.css        # Tailwind directives + custom layers
```

## Getting Started

### Prerequisites
- Node.js 18+
- npm 9+

### Development
```bash
npm install
npm run dev
```
Open [http://localhost:5173](http://localhost:5173) in your browser.

### Production Build
```bash
npm run build
npm run preview
```

## Customisation Checklist

- [ ] Update your name / title in `index.html` and `src/pages/Home.jsx`
- [ ] Add social links in `src/components/Footer.jsx` and `src/pages/Contact.jsx`
- [ ] Replace placeholder project entries in `src/pages/Projects.jsx`
- [ ] Add your profile photo to `src/assets/images/profile.jpg`
- [ ] Wire up the contact form to an email service (e.g. Resend, EmailJS, Formspree)
- [ ] Add your resume PDF at `public/resume.pdf`

## License

MIT
