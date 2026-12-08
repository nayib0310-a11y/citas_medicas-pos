// Vite sirve el frontend en desarrollo (http://localhost:5173) y lo empaqueta para producción.
// En desarrollo, toda petición a /api se reenvía al servidor Express en el puerto 3000.
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

export default defineConfig({
  // La interfaz del producto es clon/; src/app/web conserva el ejemplo de la plantilla.
  root: 'clon',
  build: {
    outDir: '../dist/web',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        index: resolve(import.meta.dirname, 'clon/index.html'),
        resultados: resolve(import.meta.dirname, 'clon/resultados.html'),
        medico: resolve(import.meta.dirname, 'clon/medico.html'),
      },
    },
  },
  server: {
    port: 5173,
    proxy: {
      '/api': 'http://localhost:3000',
    },
  },
});
