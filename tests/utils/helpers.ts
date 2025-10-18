import type { Page } from '@playwright/test'

/**
 * Common test utilities
 */

/**
 * Wait for page to be fully loaded
 */
export async function waitForPageToLoad(page: Page, timeout = 30000) {
  await page.waitForFunction(() => document.readyState === 'complete', {
    timeout,
  })
}

/**
 * Wait for network to be idle
 */
export async function waitForNetworkIdle(page: Page, timeout = 10000) {
  await page.waitForLoadState('networkidle', { timeout })
}

/**
 * Wait for a loader to disappear
 */
export async function waitForLoaderToDisappear(
  page: Page,
  selector = '[role="progressbar"], .loader, [data-testid="loader"]',
  timeout = 30000
) {
  const loader = page.locator(selector)
  try {
    await loader.waitFor({ state: 'hidden', timeout })
  } catch {
    // Loader might not exist, that's okay
  }
}

/**
 * Scroll element into view
 */
export async function scrollIntoView(page: Page, selector: string) {
  await page.locator(selector).scrollIntoViewIfNeeded()
}

/**
 * Get random element from array
 */
export function getRandomElement<T>(array: T[]): T {
  return array[Math.floor(Math.random() * array.length)]
}

/**
 * Generate random string
 */
export function generateRandomString(length = 10): string {
  return Math.random()
    .toString(36)
    .substring(2, length + 2)
}

/**
 * Format date for input fields
 */
export function formatDate(date: Date): string {
  const year = date.getFullYear()
  const month = (date.getMonth() + 1).toString().padStart(2, '0')
  const day = date.getDate().toString().padStart(2, '0')
  return `${year}-${month}-${day}`
}

/**
 * Get future date
 */
export function getFutureDate(days: number): Date {
  const date = new Date()
  date.setDate(date.getDate() + days)
  return date
}

