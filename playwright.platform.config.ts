import { defineConfig } from '@playwright/test'

if (!process.env.SG_TEST_DATABASE_NAME?.startsWith('sg_platform_e2e_')) throw new Error('Use npm run test:platform:e2e; never run this suite against customer data')

export default defineConfig({
  testDir: './tests/platform', fullyParallel: false, workers: 1,
  timeout: 60000, expect: { timeout: 15000 }, retries: 0,
  reporter: 'list', outputDir: 'test-results/platform',
  use: { baseURL: 'http://localhost:3137', browserName: 'chromium', screenshot: 'only-on-failure', trace: 'off', viewport: { width: 1365, height: 1000 } },
  webServer: {
    command: 'node node_modules/next/dist/bin/next dev --webpack --hostname localhost --port 3137',
    url: 'http://localhost:3137/portal/sign-in', reuseExistingServer: false,
    timeout: 90000, stdout: 'ignore', stderr: 'pipe', gracefulShutdown: { signal: 'SIGTERM', timeout: 5000 },
  },
})
