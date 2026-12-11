import { defineConfig, devices } from '@playwright/test'
import { persistTo } from './e2e/db'

const baseURL = 'http://localhost:3030'
export const authFile = 'playwright/.auth/user.json'

export default defineConfig({
  testDir: 'e2e',
  use: { baseURL },
  projects: [
    { name: 'setup', testMatch: 'auth.setup.ts' },
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: authFile },
      dependencies: ['setup'],
    },
  ],
  webServer: {
    command: `rm -rf ${persistTo} && wrangler d1 migrations apply nsm --local --persist-to ${persistTo} -c wrangler.jsonc && vite dev --port 3030`,
    url: baseURL,
    env: {
      WRANGLER_PERSIST_DIR: `${persistTo}/v3`,
      BETTER_AUTH_SECRET: 'Xn3vQ8pZr2LkT7wYb5HcJ9mFd4sGa6Ue',
      DISABLE_BREACHED_PASSWORD_CHECK: 'true',
    },
  },
})
