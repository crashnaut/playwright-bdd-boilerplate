# BDD (Behavior-Driven Development) Guide

Learn how to write effective Gherkin scenarios and maintainable step definitions.

## What is BDD?

Behavior-Driven Development uses human-readable scenarios written in **Gherkin** syntax to describe application behavior. These scenarios serve as:
- Living documentation
- Executable specifications
- Collaboration tool between developers, QA, and stakeholders

## Gherkin Basics

### Structure

```gherkin
Feature: Short description of the feature

  Background:
    Given common preconditions for all scenarios

  @tag1 @tag2
  Scenario: What the test does
    Given initial context
    When user performs action
    Then expected outcome
    And additional verification
```

### Keywords

- **Feature**: High-level description of functionality
- **Background**: Steps that run before each scenario
- **Scenario**: A single test case
- **Given**: Set up initial state
- **When**: User action or event
- **Then**: Expected result
- **And/But**: Continue previous step type

## Writing Good Features

### Feature Files

```gherkin
Feature: User Authentication
  As a user
  I want to log in securely
  So that I can access my account

  @login @smoke
  Scenario: Successful login with valid credentials
    Given the user is on the login page
    When the user enters email "test@example.com"
    And the user enters password "SecurePass123!"
    And the user clicks the submit button
    Then the user should be logged in
    And the dashboard should be displayed
```

**Best Practices:**
- ✅ Write in business language (not technical)
- ✅ One feature per file
- ✅ Organize by domain (`login/`, `search/`, etc.)
- ✅ Use tags for grouping (`@smoke`, `@regression`)
- ❌ Avoid UI-specific language ("click button at x, y")
- ❌ Don't make scenarios too long (5-10 steps max)

### Background Steps

Use for common setup across scenarios:

```gherkin
Feature: Shopping Cart

  Background:
    Given the user is logged in
    And the user has items in their cart

  Scenario: Apply discount code
    When the user enters discount code "SAVE10"
    Then a 10% discount should be applied
```

### Scenario Outlines

For data-driven testing:

```gherkin
Feature: Login Validation

  @login
  Scenario Outline: Login with different user types
    Given the user is on the login page
    When the user logs in as "<userType>"
    Then the user should see the "<expectedPage>" page

    Examples:
      | userType | expectedPage |
      | admin    | Admin Dashboard |
      | user     | User Dashboard  |
      | guest    | Home            |
```

### Tags

Organize and filter tests with tags:

```gherkin
@smoke @critical
Scenario: Critical user flow
  # This will run in smoke tests

@skip
Scenario: Known broken test
  # Skip this test
```

**Common Tags:**
- `@smoke` - Critical happy path tests
- `@regression` - Full regression suite
- `@skip` - Temporarily skip
- `@wip` - Work in progress
- `@slow` - Long-running tests
- Feature-specific: `@login`, `@search`, etc.

**Run specific tags:**
```bash
pnpm test -- --grep @smoke
pnpm test -- --grep "@login and not @skip"
```

## Writing Step Definitions

### Basic Structure

```typescript
import { Given, When, Then } from '@cucumber/cucumber'
import { expect } from '@playwright/test'
import { pageFactory } from '@page-objects/pageFactory'
import { LoginPage } from '@page-objects/login/loginPage'

Given('the user is on the login page', async ({ page }) => {
  await pageFactory(page).loginPage()
})

When('the user enters email {string}', async ({ page }, email: string) => {
  const loginPage = pageFactory(page).getPage(LoginPage)
  await loginPage.typeEmail(email)
})

Then('the user should be logged in', async ({ page }) => {
  expect(page.url()).toContain('/dashboard')
})
```

### Parameter Types

Gherkin supports different parameter types:

```gherkin
# String
When the user enters name "John Doe"

# Number
And the user selects quantity 5

# Multiple parameters
When the user fills in "username" with "john" and "password" with "secret"
```

```typescript
When('the user enters name {string}', async ({ page }, name: string) => {
  // ...
})

When('the user selects quantity {int}', async ({ page }, qty: number) => {
  // ...
})

When(
  'the user fills in {string} with {string} and {string} with {string}',
  async ({ page }, field1: string, value1: string, field2: string, value2: string) => {
    // ...
  }
)
```

### Reusable Steps

Make steps reusable across features:

```typescript
// Reusable navigation step
Given('the user is on the {string} page', async ({ page }, pageName: string) => {
  const route = `/${pageName.toLowerCase().replace(' ', '-')}`
  await page.goto(route)
})

// Usage in features:
Given the user is on the "home" page
Given the user is on the "login" page
Given the user is on the "contact us" page
```

## Using Page Objects in Steps

### Navigate and Get Page

```typescript
// Navigate to page
Given('the user is on the login page', async ({ page }) => {
  await pageFactory(page).loginPage()
})
```

### Get Existing Page

```typescript
// Already on page, just get instance
When('the user enters email {string}', async ({ page }, email: string) => {
  const loginPage = pageFactory(page).getPage(LoginPage)
  await loginPage.typeEmail(email)
})
```

### Multiple Page Interactions

```typescript
When('the user navigates from home to login', async ({ page }) => {
  // Get home page (already on it)
  const homePage = pageFactory(page).getPage(HomePage)
  
  // Click login button (returns LoginPage)
  const loginPage = await homePage.clickLogin()
  
  // Now on login page
  expect(loginPage.isOnLoginPage()).toBe(true)
})
```

## Assertions in BDD

### Where to Put Assertions

- ✅ In `Then` steps (step definitions)
- ✅ In `And` steps after `Then`
- ❌ In page objects
- ❌ In `Given` or `When` steps (usually)

### Good Assertion Examples

```typescript
Then('the user should be logged in', async ({ page }) => {
  // URL check
  expect(page.url()).toContain('/dashboard')
  
  // Element visibility
  const welcomeMsg = page.getByText(/welcome/i)
  await expect(welcomeMsg).toBeVisible()
})

Then('an error message should be displayed', async ({ page }) => {
  const loginPage = pageFactory(page).getPage(LoginPage)
  
  // Use page object method
  const hasError = await loginPage.hasErrorMessage()
  expect(hasError).toBe(true)
  
  // Check error text
  const errorText = await loginPage.getErrorMessage()
  expect(errorText).toContain('Invalid credentials')
})
```

## Common Patterns

### Login Flow

```gherkin
Feature: User Login

  @login
  Scenario: Successful login
    Given the user is on the login page
    When the user logs in with valid credentials
    Then the user should see the dashboard
```

```typescript
When('the user logs in with valid credentials', async ({ page }) => {
  const loginPage = pageFactory(page).getPage(LoginPage)
  await loginPage.login(validUser.email, validUser.password)
})
```

### Form Submission

```gherkin
Scenario: Submit contact form
  Given the user is on the contact page
  When the user fills in the contact form:
    | field   | value           |
    | name    | John Doe        |
    | email   | john@test.com   |
    | message | Hello there     |
  And the user submits the form
  Then a success message should be displayed
```

```typescript
When('the user fills in the contact form:', async ({ page }, dataTable) => {
  const contactPage = pageFactory(page).getPage(ContactPage)
  const data = dataTable.rowsHash()
  await contactPage.fillForm(data)
})
```

### Navigation

```gherkin
Scenario: Navigate site
  Given the user is on the home page
  When the user clicks "About Us" in the header
  Then the user should be on the "about" page
```

### Search and Results

```gherkin
Scenario: Search for product
  Given the user is on the home page
  When the user searches for "laptop"
  Then search results should contain "laptop"
  And at least 5 results should be displayed
```

## Anti-Patterns to Avoid

### ❌ Too Technical

```gherkin
# BAD
When the user clicks button with id "submit-btn"
And waits for 3 seconds
Then the div with class "success" should have text "Done"
```

```gherkin
# GOOD
When the user submits the form
Then a success message should be displayed
```

### ❌ Too Many Steps

```gherkin
# BAD (too detailed)
Scenario: Login
  Given the user opens the browser
  And the user navigates to "https://example.com"
  And the user waits for page to load
  And the user clicks the login link
  And the user waits for login form
  When the user types "user@test.com" in email field
  # ... 10 more steps
```

```gherkin
# GOOD (right level of abstraction)
Scenario: Login
  Given the user is on the login page
  When the user logs in with valid credentials
  Then the user should see the dashboard
```

### ❌ Assertions in Page Objects

```typescript
// BAD
export class LoginPage extends BasePage {
  async login(email: string, password: string) {
    await this.typeEmail(email)
    await this.typePassword(password)
    await this.clickSubmit()
    
    // ❌ Don't do this
    expect(this.page.url()).toContain('/dashboard')
  }
}
```

```typescript
// GOOD
export class LoginPage extends BasePage {
  async login(email: string, password: string) {
    await this.typeEmail(email)
    await this.typePassword(password)
    await this.clickSubmit()
    // ✅ No assertions here
  }
}

// Put assertions in step definitions
Then('the user should be logged in', async ({ page }) => {
  expect(page.url()).toContain('/dashboard')
})
```

## Best Practices Summary

### Features
- ✅ Write in business language
- ✅ Use descriptive scenario names
- ✅ Keep scenarios focused (one behavior)
- ✅ Use tags for organization
- ✅ Use Scenario Outlines for data variations

### Step Definitions
- ✅ Use page objects
- ✅ Make steps reusable
- ✅ Keep assertions in Then steps
- ✅ Organize by domain/feature
- ❌ Don't use functional utilities
- ❌ Don't duplicate logic across steps

### Organization
- ✅ One feature per file
- ✅ Group by domain (`login/`, `search/`)
- ✅ Match step files to feature structure
- ✅ Use path aliases for imports

## Running BDD Tests

```bash
# Generate test files
pnpm bddgen

# Run all tests
pnpm test

# Run specific tags
pnpm test -- --grep @smoke
pnpm test -- --grep "@login and not @skip"

# Run specific feature
pnpm test -- tests/features/login

# Debug mode
pnpm test:debug -- --grep @login
```

