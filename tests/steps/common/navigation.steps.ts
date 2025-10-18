import { Then } from '@cucumber/cucumber'
import { expect } from '@playwright/test'

/**
 * Common Navigation Step Definitions
 * Shared across features
 */

Then('the user should be on the login page', async ({ page }) => {
  expect(page.url()).toContain('/login')
})

Then('the user should be on the {string} page', async ({ page }, pageName: string) => {
  const path = pageName.toLowerCase().replace(' ', '-')
  expect(page.url()).toContain(`/${path}`)
})

Then('the URL should contain {string}', async ({ page }, urlPart: string) => {
  expect(page.url()).toContain(urlPart)
})

