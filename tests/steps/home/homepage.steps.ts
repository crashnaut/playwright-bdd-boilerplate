import { Given, When, Then } from '@cucumber/cucumber'
import { expect } from '@playwright/test'
import { pageFactory } from '../../page-objects/pageFactory'

/**
 * Home Page Step Definitions
 * Uses Page Objects instead of functional utilities
 */

Given('the user is on the home page', async ({ page }) => {
  await pageFactory(page).homePage()
})

Then('the page title should be visible', async ({ page }) => {
  const homePage = pageFactory(page).getPage(
    (await import('../../page-objects/home/homePage')).HomePage
  )
  const title = await homePage.getTitle()
  expect(title).toBeTruthy()
})

Then('the hero section should be displayed', async ({ page }) => {
  const homePage = pageFactory(page).getPage(
    (await import('../../page-objects/home/homePage')).HomePage
  )
  const isVisible = await homePage.isHeroVisible()
  expect(isVisible).toBe(true)
})

When('the user clicks the login button', async ({ page }) => {
  const homePage = pageFactory(page).getPage(
    (await import('../../page-objects/home/homePage')).HomePage
  )
  await homePage.clickLogin()
})

