import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  base: '/Web_BTVN/',

  server: {
    port: 3000,
    open: true
  }
});