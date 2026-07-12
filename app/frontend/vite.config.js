import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// El build genera /dist, que el Dockerfile copia a backend/public para que
// Express lo sirva. En desarrollo, /api se redirige al backend local.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: {
      '/api': { target: 'http://localhost:3000', changeOrigin: true },
      '/health': { target: 'http://localhost:3000', changeOrigin: true },
    },
  },
  build: {
    outDir: 'dist',
    chunkSizeWarningLimit: 1000,
  },
});
