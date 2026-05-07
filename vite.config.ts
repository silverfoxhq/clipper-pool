import { defineConfig } from 'vite'

// Set VITE_BASE_PATH=/your-repo-name/ for GitHub Project Pages; use / for custom domain root.
const base = process.env.VITE_BASE_PATH ?? '/'

export default defineConfig({
  base,
})
