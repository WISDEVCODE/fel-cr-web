import { resolve } from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'electron-vite'

// Tres paquetes: proceso principal (ESM), preload (CommonJS: con `sandbox: true` no puede ser un modulo ES)
// y renderer (Chromium). Todo va incluido en el paquete: el instalador no lleva node_modules.
const compartido = resolve(import.meta.dirname, 'src/shared')

export default defineConfig({
  main: {
    resolve: { alias: { '@shared': compartido } },
  },
  preload: {
    resolve: { alias: { '@shared': compartido } },
    build: { rollupOptions: { output: { format: 'cjs' } } },
  },
  renderer: {
    resolve: {
      alias: { '@': resolve(import.meta.dirname, 'src/renderer'), '@shared': compartido },
    },
    plugins: [react(), tailwindcss()],
    build: { assetsInlineLimit: 0 },
  },
})
