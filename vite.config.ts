import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'
import { tanstackStart } from '@tanstack/react-start/plugin/vite'
import viteReact from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { nitro } from 'nitro/vite'

export default defineConfig({
  resolve: { tsconfigPaths: true },
  build: { rolldownOptions: { external: ['cloudflare:workers'] } },
  plugins: [
    tailwindcss(),
    tanstackStart(),
    nitro({
      preset: 'cloudflare_module',
      cloudflare: { dev: { persistDir: process.env.WRANGLER_PERSIST_DIR } },
      experimental: { tasks: true },
      tasks: {
        'scheduled-sync': {
          handler: fileURLToPath(new URL('src/sync/scheduled-sync.task.ts', import.meta.url)),
        },
      },
      scheduledTasks: { '0 * * * *': 'scheduled-sync' },
    }),
    viteReact(),
  ],
})
