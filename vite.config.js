import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { VitePWA } from 'vite-plugin-pwa'

// https://vitejs.dev/config/
export default defineConfig({
  server: {
    port: 8080,
    proxy: {
      // Proxy Anthropic API calls to avoid CORS restrictions in the browser
      '/api/anthropic': {
        target: 'https://api.anthropic.com',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/anthropic/, ''),
      },
    },
  },
  plugins: [
    react(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: 'auto',

      // Assets to precache (served from /public)
      includeAssets: ['favicon.svg', 'robots.txt', 'icons/*.png', 'icons/*.svg'],

      // Web app manifest
      manifest: {
        name: 'Mahesh Thatiparthi — Portfolio',
        short_name: 'Mahesh.dev',
        description: 'Full-Stack Developer portfolio of Mahesh Thatiparthi — React, Node.js, AI integration.',
        theme_color: '#7c3aed',
        background_color: '#0f172a',
        display: 'standalone',
        orientation: 'portrait-primary',
        scope: '/',
        start_url: '/',
        categories: ['portfolio', 'developer', 'technology'],
        icons: [
          {
            src: 'icons/icon-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icons/icon-maskable-192.png',
            sizes: '192x192',
            type: 'image/png',
            purpose: 'maskable',
          },
          {
            src: 'icons/icon-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'any',
          },
          {
            src: 'icons/icon-512.svg',
            sizes: 'any',
            type: 'image/svg+xml',
            purpose: 'any',
          },
        ],
        shortcuts: [
          {
            name: 'Projects',
            short_name: 'Projects',
            description: 'View my projects',
            url: '/#projects',
            icons: [{ src: 'icons/icon-192.png', sizes: '192x192' }],
          },
          {
            name: 'Contact',
            short_name: 'Contact',
            description: 'Get in touch',
            url: '/#contact',
            icons: [{ src: 'icons/icon-192.png', sizes: '192x192' }],
          },
        ],
      },

      // Workbox service worker config
      workbox: {
        // Offline fallback — served when navigation requests fail while offline
        navigateFallback: '/offline.html',
        navigateFallbackDenylist: [/^\/api/, /^\/icons/],

        // Runtime caching strategies
        runtimeCaching: [
          // HTML pages — Network-first (fresh content preferred)
          {
            urlPattern: ({ request }) => request.mode === 'navigate',
            handler: 'NetworkFirst',
            options: {
              cacheName: 'pages-cache',
              networkTimeoutSeconds: 5,
              expiration: { maxEntries: 20, maxAgeSeconds: 7 * 24 * 60 * 60 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          // JS/CSS/fonts — Stale-while-revalidate (fast + fresh)
          {
            urlPattern: ({ request }) =>
              ['script', 'style', 'font'].includes(request.destination),
            handler: 'StaleWhileRevalidate',
            options: {
              cacheName: 'assets-cache',
              expiration: { maxEntries: 60, maxAgeSeconds: 30 * 24 * 60 * 60 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          // Images — Cache-first (very stable)
          {
            urlPattern: ({ request }) => request.destination === 'image',
            handler: 'CacheFirst',
            options: {
              cacheName: 'images-cache',
              expiration: { maxEntries: 40, maxAgeSeconds: 60 * 24 * 60 * 60 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          // Google Fonts — Stale-while-revalidate
          {
            urlPattern: /^https:\/\/fonts\.googleapis\.com/,
            handler: 'StaleWhileRevalidate',
            options: { cacheName: 'google-fonts-stylesheets' },
          },
          {
            urlPattern: /^https:\/\/fonts\.gstatic\.com/,
            handler: 'CacheFirst',
            options: {
              cacheName: 'google-fonts-webfonts',
              expiration: { maxEntries: 10, maxAgeSeconds: 365 * 24 * 60 * 60 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          // GitHub API — Network-first, 10s timeout
          {
            urlPattern: /^https:\/\/api\.github\.com/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'github-api-cache',
              networkTimeoutSeconds: 10,
              expiration: { maxEntries: 10, maxAgeSeconds: 60 * 60 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
          // Dev.to API — Network-first
          {
            urlPattern: /^https:\/\/dev\.to\/api/,
            handler: 'NetworkFirst',
            options: {
              cacheName: 'devto-api-cache',
              networkTimeoutSeconds: 8,
              expiration: { maxEntries: 10, maxAgeSeconds: 30 * 60 },
              cacheableResponse: { statuses: [0, 200] },
            },
          },
        ],

        // Precache everything the build outputs (vite-plugin-pwa auto-discovers build assets)
        globPatterns: ['**/*.{js,css,html,svg,png,ico,webp,woff,woff2}'],
      },

      devOptions: {
        enabled: false,
        type: 'module',
      },
    }),
  ],

  build: {
    // Target modern browsers — smaller output, no legacy polyfills
    target: 'es2020',

    // Raise threshold — three.js + r3f is large but gets its own chunk
    chunkSizeWarningLimit: 900,

    // Split CSS per async chunk so each lazy-section only loads its styles
    cssCodeSplit: true,

    // Suppress compressed-size reporting for faster CI builds (cosmetic only)
    reportCompressedSize: false,

    rollupOptions: {
      output: {
        // Stable content-hash file names for long-lived CDN caching
        chunkFileNames:  'assets/[name]-[hash].js',
        entryFileNames:  'assets/[name]-[hash].js',
        assetFileNames:  'assets/[name]-[hash][extname]',

        manualChunks(id) {
          // ── React core — very stable, long cache lifetime ──────────────
          if (
            id.includes('node_modules/react/') ||
            id.includes('node_modules/react-dom/') ||
            id.includes('node_modules/react-router-dom/') ||
            id.includes('node_modules/react-helmet-async/')
          ) return 'vendor-react'

          // ── Three.js + React Three Fiber / Drei — heavy 3-D chunk ──────
          if (
            id.includes('node_modules/three/') ||
            id.includes('node_modules/@react-three/')
          ) return 'vendor-three'

          // ── Framer Motion — animation runtime, lazy sections benefit ───
          if (id.includes('node_modules/framer-motion/')) return 'vendor-motion'

          // ── Recharts + D3 helpers ──────────────────────────────────────
          if (
            id.includes('node_modules/recharts/') ||
            id.includes('node_modules/d3-') ||
            id.includes('node_modules/victory')
          ) return 'vendor-charts'

          // ── tsParticles ────────────────────────────────────────────────
          if (
            id.includes('node_modules/@tsparticles/') ||
            id.includes('node_modules/tsparticles')
          ) return 'vendor-particles'

          // ── TanStack Virtual ───────────────────────────────────────────
          if (id.includes('node_modules/@tanstack/')) return 'vendor-tanstack'

          // ── Icon set — tree-shaken, but isolated for long caching ──────
          if (id.includes('node_modules/react-icons/')) return 'vendor-icons'

          // ── Utility libs ───────────────────────────────────────────────
          if (id.includes('node_modules/react-hot-toast/')) return 'vendor-toast'
          if (id.includes('node_modules/@emailjs/'))        return 'vendor-emailjs'
          if (id.includes('node_modules/axios/'))           return 'vendor-axios'
          if (id.includes('node_modules/firebase/'))        return 'vendor-firebase'
          if (id.includes('node_modules/@firebase/'))       return 'vendor-firebase'
          if (id.includes('node_modules/react-simple-maps/') ||
              id.includes('node_modules/d3-geo/') ||
              id.includes('node_modules/topojson'))         return 'vendor-maps'
          if (id.includes('node_modules/qrcode.react/'))    return 'vendor-qrcode'
          if (id.includes('node_modules/lucide-react/'))     return 'vendor-lucide'
        },
      },
    },
  },
})
