# Quick Start Guide

Step-by-step guide to get up and running with Playwright BDD.

## 1. Prerequisites

Make sure you have:
- Node.js 20+ (LTS)
- pnpm package manager
- Docker (OrbStack recommended for Mac)

## 2. Initial Setup

```bash
# Clone the repository
git clone <your-repo-url>
cd playwright-bdd-boilerplate

# Install dependencies
pnpm install

# Install Playwright browsers
pnpm install-browsers
```

## 3. Configure Your Application

Update `playwright.config.ts` with your application URLs:

```typescript
const getBaseUrl = (env: string) => {
  switch (env) {
    case 'local':
      return 'http://localhost:3000'  // Your local dev server
    case 'dev':
      return 'https://your-app.dev'   // Your dev environment
    case 'staging':
      return 'https://your-app.staging'
    case 'production':
      return 'https://your-app.com'
    default:
      return 'http://localhost:3000'
  }
}
```

Update the `webServer` command if needed:

```typescript
const webServer = ENV === 'local' ? {
  command: 'pnpm run dev',  // Your dev server start command
  url: 'http://localhost:3000',
  // ...
} : undefined
```

## 4. Generate BDD Tests

playwright-bdd requires generating test files from features:

```bash
pnpm bddgen
```

This creates `.spec.js` files from your `.feature` files.

## 5. Run Your First Test

```bash
# Run all tests
pnpm test

# Run with browser visible
pnpm test:headed

# Run in UI mode (recommended for debugging)
pnpm test:ui
```

## 6. Create Your First Feature

### Write a Feature File

Create `tests/features/myfeature/mytest.feature`:

```gherkin
Feature: My First Test

  @myfeature
  Scenario: Verify homepage loads
    Given the user is on the home page
    Then the page title should be visible
```

### Create a Page Object

Create `tests/page-objects/myfeature/myPage.ts`:

```typescript
import { BasePage } from '../base/basePage'

export class MyPage extends BasePage {
  async getHeading(): Promise<string> {
    return await this.page.locator('h1').textContent() || ''
  }
}
```

### Add to Factory

Update `tests/page-objects/pageFactory.ts`:

```typescript
import { MyPage } from './myfeature/myPage'

// In the class:
async myPage(): Promise<MyPage> {
  await this.navigateTo('/mypage')
  return new MyPage(this.page)
}
```

### Write Step Definitions

Create `tests/steps/myfeature/mytest.steps.ts`:

```typescript
import { Given, When, Then } from '@cucumber/cucumber'
import { expect } from '@playwright/test'
import { pageFactory } from '../../page-objects/pageFactory'
import { MyPage } from '../../page-objects/myfeature/myPage'

Given('the user is on my page', async ({ page }) => {
  await pageFactory(page).myPage()
})

Then('the heading should be {string}', async ({ page }, expectedText: string) => {
  const myPage = pageFactory(page).getPage(MyPage)
  const heading = await myPage.getHeading()
  expect(heading).toBe(expectedText)
})
```

### Generate and Run

```bash
# Generate test files
pnpm bddgen

# Run your test
pnpm test -- --grep @myfeature
```

## 7. Docker Testing

```bash
# Build the Docker image
pnpm docker:build

# Run tests in Docker
pnpm docker:test:local
```

## 8. View Reports

After running tests:

```bash
pnpm report
```

This opens the HTML report in your browser.

## Next Steps

- Read [BDD.md](./BDD.md) for BDD best practices
- Read [STRUCTURE.md](./STRUCTURE.md) to understand the architecture
- Read [DOCKER.md](./DOCKER.md) for Docker testing details
- Check out example features in `tests/features/`

## Common Issues

### "Command not found: bddgen"

Run `pnpm install` to ensure playwright-bdd is installed.

### Tests fail with "Cannot find module"

Run `pnpm bddgen` to regenerate test files from features.

### Docker build fails

Make sure Docker is running and you have sufficient disk space.

### Browsers not found

Run `pnpm install-browsers` to install Playwright browsers.

