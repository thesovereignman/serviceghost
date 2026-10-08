import { defineConfig } from 'vitest/config'
import path from 'node:path'

export default defineConfig({
  test: {
    environment: 'node',
    env: {
      SKIP_ENV_VALIDATION: '1',
    },
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname),
    },
  },
})
