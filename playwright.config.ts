/**
 * Playwright BDD configuration
 * Combines Playwright with Cucumber/Gherkin using playwright-bdd
 */

import { defineConfig, devices } from '@playwright/test'
import { defineBddConfig } from 'playwright-bdd'

// Environment configuration
const ENV = process.env.ENVIRONMENT || 'local'

// Base URL based on environment
const getBaseUrl = (env: string) => {
  switch (env) {
    case 'local':
      return 'http://localhost:3000'
    case 'dev':
    case 'development':
      return 'https://your-app.dev'
    case 'staging':
      return 'https://your-app.staging'
    case 'production':
      return 'https://your-app.com'
    default:
      return 'http://localhost:3000'
  }
}

// BDD configuration
const testDir = defineBddConfig({
  paths: ['tests/features/**/*.feature'], // Feature files
  require: ['tests/steps/**/*.ts'],        // Step definitions
  importTestFrom: 'tests/fixtures/fixtures.ts', // Custom fixtures
})

// Web server for local testing
const webServer =
  ENV === 'local'
    ? {
        command: 'pnpm run dev',
        url: 'http://localhost:3000',
        reuseExistingServer: !process.env.CI,
        stdout: 'ignore' as const,
        stderr: 'ignore' as const,
        timeout: 120000,
      }
    : undefined

export default defineConfig({
  testDir,
  outputDir: './test-results',
  
  reporter: [
    ['list'],
    process.env.CI
      ? ['blob', { outputDir: 'blob-report' }]
      : ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'playwright-report/results.json' }],
  ],
  
  retries: process.env.CI ? 2 : 0,
  timeout: 60000,
  
  expect: {
    timeout: 10000,
  },
  
  fullyParallel: true,
  workers: process.env.CI ? 2 : undefined,
  
  use: {
    ...devices['Desktop Chrome'],
    baseURL: getBaseUrl(ENV),
    viewport: { width: 1280, height: 720 },
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: process.env.CI ? 'retain-on-failure' : 'off',
    navigationTimeout: 30000,
    actionTimeout: 10000,
  },

  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
  ],

  webServer,
})

