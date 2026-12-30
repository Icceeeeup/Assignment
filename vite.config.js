import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Vite configuration for RetroVerse (JavaScript + React + Tailwind CSS v4)
// Automatically uses '/Assignment/' base path when deploying to GitHub Pages.
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/Assignment/' : '/',
  plugins: [react(), tailwindcss()],
  server: {
    port: 5173,
    open: false,
  },
});
