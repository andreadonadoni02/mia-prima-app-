import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    proxy: {
      // Proxy PVGIS per aggirare CORS in sviluppo
      '/api/pvgis': {
        target: 'https://re.jrc.ec.europa.eu',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api\/pvgis/, '/api/v5_3'),
      },
      // Proxy debug session (aggira CORS cross-port)
      '/debug-ingest': {
        target: 'http://127.0.0.1:7528',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/debug-ingest/, '/ingest/5d967c07-aeee-4124-9623-f6803f96a07c'),
      },
    },
  },
})
