import { defineConfig } from 'vite';

// https://vite.dev/config/
export default defineConfig({
  base: './', // Ensures assets load properly on GitHub Pages and custom subpaths
  build: {
    outDir: 'dist',
  },
});
