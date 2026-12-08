import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// `npm run build` gera dist/index.html único, com JS, CSS, fontes e imagens embutidos
// (data URI), para abrir via file:// sem servidor.
export default defineConfig({
  base: './',
  plugins: [viteSingleFile()],
  build: {
    target: 'es2022', // permite top-level await no main.js (carregar assets)
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
    chunkSizeWarningLimit: 100_000,
  },
});
