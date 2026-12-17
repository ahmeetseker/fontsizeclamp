import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: 'tests', testMatch: '*.spec.js',
  use: { baseURL: 'http://localhost:4173', browserName: 'chromium' },
  webServer: { command: 'npm run build && npm run preview', url: 'http://localhost:4173', reuseExistingServer: false },
})
