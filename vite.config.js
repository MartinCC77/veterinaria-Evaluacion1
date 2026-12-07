import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  server: { host: true, port: 5173 },
  test: {
    environment: 'jsdom',
    globals: true, 
    setupFiles: './src/setupTests.js',
    coverage: {
      provider: 'v8',

      // Lo que se mide: la lógica (utils, DTO, servicios, contextos, hooks) y los componentes.
      // Las páginas no se miden: se prueban a mano en el navegador (capturas del manual).
      include: ['src/utils/**', 'src/dto/**', 'src/services/**', 'src/context/**', 'src/hooks/**', 'src/components/**'],
      exclude: ['src/**/*.test.*'],
    },
  },
})
