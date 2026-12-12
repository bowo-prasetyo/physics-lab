import { fileURLToPath, URL } from 'node:url'
import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { prerender } from './scripts/prerender.mjs'

export default defineConfig(({ command, isPreview }) => ({
  // Each page has its own address (docs/engineering/ADDRESSES.md), so the
  // build must know where it is published: under /physics-lab/ on GitHub
  // Pages. To publish elsewhere, build with BASE_PATH, such as BASE_PATH=/
  // for a domain root or BASE_PATH=/physics/physica/ for a folder on a school
  // server. The dev server and the tests run at the root; the preview of a
  // build runs where the build was made for.
  base: command === 'build' || isPreview ? (process.env.BASE_PATH ?? '/physics-lab/') : '/',
  // After the build, every page is written in every language.
  plugins: [vue(), prerender()],
  build: {
    // The 3D scene's chunk is mostly Three.js (about 140 kB gzipped). It is
    // loaded only by the page that draws in 3D, so a larger limit is fine.
    chunkSizeWarningLimit: 600,
  },
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
}))
