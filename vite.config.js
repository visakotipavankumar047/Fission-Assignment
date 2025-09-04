// vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import tagger from '@dhiwise/component-tagger';

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), tagger()],
  // IMPORTANT: Serve the app under /new/ so built asset URLs point to /new/*
  base: '/new/',         // base: '/new/'  or  '/',
  build: {
    // Keep your original outDir so you can upload /build to the server new folder
    outDir: 'build',
  },
  resolve: {
    alias: {
      '@': path.resolve('./src'),
      '@components': path.resolve('./src/components'),
      '@pages': path.resolve('./src/pages'),
      '@assets': path.resolve('./src/assets'),
      '@constants': path.resolve('./src/constants'),
      '@styles': path.resolve('./src/styles'),
    },
  },
  server: {
    port: '4028',
    host: '0.0.0.0',
    strictPort: true,
    allowedHosts: ['.amazonaws.com', '.builtwithrocket.new'],
  },
});
