import { readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const htmlPages = readdirSync('.')
  .filter((file) => file.endsWith('.html'))
  .sort()
  .reduce((input, file) => {
    const key = file === 'index.html' ? 'home' : file.replace(/\.html$/, '');
    input[key] = resolve(process.cwd(), file);
    return input;
  }, {});

export default defineConfig({
  base: './',
  publicDir: 'public',
  server: {
    port: 3000,
    strictPort: true,
    proxy: {
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
        rewrite: (path) => path.replace(/^\/api/, ''),
      },
    },
  },
  preview: {
    port: 4173,
  },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: htmlPages,
    },
  },
});
