import { Given, When, Then } from '@cucumber/cucumber'
import { expect } from '@playwright/test'
import { pageFactory } from '../../page-objects/pageFactory'
import { LoginPage } from '../../page-objects/login/loginPage'

/**
 * Login Step Definitions
 * Uses Page Objects for maintainability
 */

Given('the user is on the login page', async ({ page }) => {
  await pageFactory(page).loginPage()
})

When('the user enters email {string}', async ({ page }, email: string) => {
  const loginPage = pageFactory(page).getPage(LoginPage)
  await loginPage.typeEmail(email)
})

When('the user enters password {string}', async ({ page }, password: string) => {
  const loginPage = pageFactory(page).getPage(LoginPage)
  await loginPage.typePassword(password)
})

When('the user clicks the submit button', async ({ page }) => {
  const loginPage = pageFactory(page).getPage(LoginPage)
  await loginPage.clickSubmit()
})

When(
  'the user logs in with email {string} and password {string}',
  async ({ page }, email: string, password: string) => {
    const loginPage = pageFactory(page).getPage(LoginPage)
    await loginPage.login(email, password)
  }
)

Then('the user should be logged in', async ({ page }) => {
  const loginPage = pageFactory(page).getPage(LoginPage)
  // Add your success verification logic here
  const hasError = await loginPage.hasErrorMessage()
  expect(hasError).toBe(false)
})

Then('an error message should be displayed', async ({ page }) => {
  const loginPage = pageFactory(page).getPage(LoginPage)
  const hasError = await loginPage.hasErrorMessage()
  expect(hasError).toBe(true)
})

Then('the login should {string}', async ({ page }, result: string) => {
  const loginPage = pageFactory(page).getPage(LoginPage)
  const hasError = await loginPage.hasErrorMessage()
  
  if (result === 'succeed') {
    expect(hasError).toBe(false)
  } else if (result === 'fail') {
    expect(hasError).toBe(true)
  }
})

