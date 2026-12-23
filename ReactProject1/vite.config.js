import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// The backend accepts requests from this address only (PUBLIC_APP_ORIGIN). Browsers treat
// http://localhost:5173 as a different origin, so signing in from there fails with 403.
const redirectLocalhost = {
  name: 'redirect-localhost',
  configureServer(server) {
    server.middlewares.use((request, response, next) => {
      if (request.headers.host !== 'localhost:5173') return next()
      response.writeHead(302, { Location: `http://127.0.0.1:5173${request.url}` })
      response.end()
    })
  },
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), redirectLocalhost],
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
  preview: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
    headers: {
      'Content-Security-Policy': "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self' data:; connect-src 'self'; frame-src 'self' blob:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'; form-action 'self'",
    },
  },
})
