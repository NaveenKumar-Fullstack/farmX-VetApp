import { fileURLToPath, URL } from 'node:url';

import react from '@vitejs/plugin-react';
import { defineConfig } from 'vite';

export default defineConfig({
  plugins: [react()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
  // 5173 = admin, 5175 = vendor; the vet panel runs beside them.
  server: { port: 5177, strictPort: true },
  build: { target: 'es2022', chunkSizeWarningLimit: 700 },
});
