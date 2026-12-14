import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import path from "node:path"
import tailwindcss from "@tailwindcss/vite"

import { cloudflare } from "@cloudflare/vite-plugin";
import { shadcnRegistryPlugin } from "./vite-registry-plugin.ts";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), cloudflare(), tailwindcss(), shadcnRegistryPlugin()],
  resolve: { alias: { "@": path.resolve(__dirname, "./src") } },
  server: {
    allowedHosts: ['.trycloudflare.com']
  }
})
