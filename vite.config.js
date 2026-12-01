import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { fileURLToPath, URL } from 'node:url'

// O navegador não recebe CORS do PVGIS. Durante o desenvolvimento local,
// o Vite encaminha /api/pvgis/* para o endpoint oficial do JRC.
export default defineConfig({
  logLevel: 'error',
  plugins: [react()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url))
    }
  },
  server: {
    proxy: {
      '/api/pvgis': {
        target: 'https://re.jrc.ec.europa.eu',
        changeOrigin: true,
        secure: true,
        rewrite: (path) => path.replace(/^\/api\/pvgis/, '/api/v5_2'),
        headers: {
          Accept: 'application/json',
          'User-Agent': 'ThermoCalc-local/1.0'
        }
      }
    }
  }
})
