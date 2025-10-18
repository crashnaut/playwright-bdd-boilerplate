import { test as base } from 'playwright-bdd'
import { pageFactory } from '../page-objects/pageFactory'

/**
 * Custom fixtures for BDD tests
 * Extends playwright-bdd test with additional fixtures
 */
export const test = base.extend<{
  factory: ReturnType<typeof pageFactory>
}>({
  factory: async ({ page }, use) => {
    await use(pageFactory(page))
  },
})

export { expect } from '@playwright/test'

