import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// In development the API, uploads and the game are served by the backend (port 5300).
const backend = 'http://localhost:5300';
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5190,
    proxy: { '/api': backend, '/uploads': backend, '/play': backend },
  },
});
