import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// La web se compila dentro del backend (Spring Boot la sirve como estática): un solo programa, un solo puerto.
export default defineConfig({
  plugins: [react()],
  build: { outDir: '../backend/src/main/resources/static', emptyOutDir: true },
  server: { port: 5173, proxy: { '/api': 'http://localhost:8080' } },
});
