import { defineConfig } from 'vite';

export default defineConfig({
  // Rutas relativas: GitHub Pages publica el sitio bajo /<repo>/,
  // así que los assets no pueden resolverse desde la raíz del dominio.
  base: './',
  test: {
    environment: 'jsdom',
  },
});
