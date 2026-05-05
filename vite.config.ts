import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  optimizeDeps: {
    exclude: ['lucide-react'],
  },
  server: {
    // Escuchar en todas las interfaces de red (requerido para Docker)
    host: true,
    port: 5173,
    // Permitir acceso desde el host cuando se ejecuta en contenedor
    strictPort: true,
  },
});
