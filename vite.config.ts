import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig({
  // relative base so the built assets resolve correctly whether the app is
  // served from a GitHub Pages project subpath (e.g. /PMO_tool/) or from
  // the repo root / a custom domain.
  base: './',
  plugins: [react(), tailwindcss()],
})
