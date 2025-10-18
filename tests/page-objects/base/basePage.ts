import type { Locator, Page } from '@playwright/test'

/**
 * Base Page Object class
 * Contains common functionality shared across all page objects
 */
export class BasePage {
  protected readonly page: Page

  constructor(page: Page) {
    this.page = page
  }

  /**
   * Wait for the page to be fully loaded
   */
  async waitForPageToLoad() {
    await this.page.waitForFunction(() => document.readyState === 'complete', {
      timeout: 30000,
    })
  }

  /**
   * Get a button by its accessible name or text
   */
  async getButton(buttonName: string): Promise<Locator> {
    const button = this.page.getByRole('button', { name: new RegExp(buttonName, 'i') })
    await button.waitFor({ state: 'visible' })
    return button
  }

  /**
   * Get a link by its accessible name or text
   */
  getLink(linkName: string): Locator {
    return this.page.getByRole('link', { name: new RegExp(linkName, 'i') })
  }

  /**
   * Get an input field by label or placeholder
   */
  getInput(inputName: string): Locator {
    return this.page
      .getByLabel(new RegExp(inputName, 'i'))
      .or(this.page.getByPlaceholder(new RegExp(inputName, 'i')))
  }

  /**
   * Fill input and wait
   */
  async fillInput(locator: Locator, value: string) {
    await locator.waitFor({ state: 'visible' })
    await locator.clear()
    await locator.fill(value)
  }

  /**
   * Get current URL
   */
  getCurrentUrl(): string {
    return this.page.url()
  }

  /**
   * Check if current URL includes a specific path
   */
  urlIncludes(path: string): boolean {
    return this.page.url().includes(path)
  }
}

