import type { Locator } from '@playwright/test'
import { BasePage } from '../base/basePage'

/**
 * Home Page Object
 * Represents the home/landing page of the application
 */
export class HomePage extends BasePage {
  private get heroSection(): Locator {
    return this.page.getByTestId('hero-section')
  }

  private get loginButton(): Locator {
    return this.page.getByRole('button', { name: /login|sign in/i })
  }

  async clickLogin() {
    await this.loginButton.click()
    await this.waitForPageToLoad()
    
    const { LoginPage } = await import('../login/loginPage')
    return new LoginPage(this.page)
  }

  async isHeroVisible(): Promise<boolean> {
    return await this.heroSection.isVisible()
  }

  async getTitle(): Promise<string> {
    return await this.page.title()
  }
}

