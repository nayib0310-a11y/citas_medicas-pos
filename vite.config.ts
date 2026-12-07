// Vite sirve el frontend en desarrollo (http://localhost:5173) y lo empaqueta para producción.
// En desarrollo, toda petición a /api se reenvía al servidor Express en el puerto 3000.
import { defineConfig } from 'vite';

export default defineConfig({
  // La interfaz del producto es clon/; src/app/web conserva el ejemplo de la plantilla.
  root: 'clon',
  build: {
    outDir: '../dist/web',
    emptyOutDir: true,
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});
