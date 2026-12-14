import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import path from "node:path"
import tailwindcss from "@tailwindcss/vite"

import { cloudflare } from "@cloudflare/vite-plugin";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), cloudflare(), tailwindcss()],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  server: {
    allowedHosts: ['.trycloudflare.com']
  }
})
