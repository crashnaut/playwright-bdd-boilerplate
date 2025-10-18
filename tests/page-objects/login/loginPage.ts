import type { Locator } from '@playwright/test'
import { BasePage } from '../base/basePage'

/**
 * Login Page Object
 * Represents the login page of the application
 */
export class LoginPage extends BasePage {
  private get emailInput(): Locator {
    return this.page
      .getByLabel(/email|username/i)
      .or(this.page.getByPlaceholder(/email|username/i))
      .or(this.page.locator('input[name="email"], input[name="username"]'))
  }

  private get passwordInput(): Locator {
    return this.page
      .getByLabel(/password/i)
      .or(this.page.getByPlaceholder(/password/i))
      .or(this.page.locator('input[name="password"], input[type="password"]'))
  }

  private get submitButton(): Locator {
    return this.page.getByRole('button', { name: /login|sign in|submit/i })
  }

  private get errorMessage(): Locator {
    return this.page.locator('[role="alert"], .error-message, [data-testid="error"]')
  }

  async typeEmail(email: string) {
    await this.fillInput(this.emailInput, email)
  }

  async typePassword(password: string) {
    await this.fillInput(this.passwordInput, password)
  }

  async clickSubmit() {
    await this.submitButton.waitFor({ state: 'visible' })
    await this.submitButton.click()
  }

  async login(email: string, password: string) {
    await this.typeEmail(email)
    await this.typePassword(password)
    await this.clickSubmit()
    await this.waitForPageToLoad()
  }

  async hasErrorMessage(): Promise<boolean> {
    try {
      return await this.errorMessage.isVisible({ timeout: 5000 })
    } catch {
      return false
    }
  }

  async getErrorMessage(): Promise<string> {
    return await this.errorMessage.textContent() || ''
  }

  isOnLoginPage(): boolean {
    return this.urlIncludes('/login')
  }
}

