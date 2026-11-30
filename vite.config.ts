import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// GitHub Pages serves the app from /cellular-automata-2/. Builds and
// `vite preview` use that base; the dev server stays at the root.
const PAGES_BASE = '/cellular-automata-2/'

// https://vite.dev/config/
export default defineConfig(({ command, isPreview }) => ({
  base: command === 'build' || isPreview ? PAGES_BASE : '/',
  plugins: [react()],
}))
