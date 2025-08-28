import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tsconfigPaths from 'vite-tsconfig-paths'
import { VitePWA } from 'vite-plugin-pwa'

const base = '/dist/'

function forbidTestImports(): Plugin {
  // marche Windows/Linux
  const re = /[\\/]src[\\/](tests|__tests__)[\\/]/
  return {
    name: 'forbid-test-imports',
    enforce: 'pre',
    apply: 'build', // seulement pendant vite build
    transform(_code, id) {
      if (re.test(id)) {
        this.error(`Forbidden: ${id} vient de src/test — non autorisé en build.`)
      }
      return null
    },
  }
}

export default defineConfig(() => ({
  base,
  plugins: [
    react(),
    tsconfigPaths(),
    VitePWA({
      registerType: 'autoUpdate',
      manifest: {
        name: 'Mon App Offline',
        short_name: 'AppOffline',
        start_url: '/',
        display: 'standalone',
        background_color: '#ffffff',
        theme_color: '#0ea5e9',
        icons: [
          { src: '/pwa-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/pwa-512.png', sizes: '512x512', type: 'image/png' }
        ]
      },
      workbox: {
        globPatterns: ['**/*.{js,css,html,ico,png,svg}'],
        navigateFallback: 'index.html',
        runtimeCaching: [
          {
            urlPattern: /^https:\/\/api\.example\.com\//,
            handler: 'NetworkFirst',
            options: { cacheName: 'api-cache', networkTimeoutSeconds: 3 }
          }
        ]
      }
    }),
    forbidTestImports(), 
  ],
}))
