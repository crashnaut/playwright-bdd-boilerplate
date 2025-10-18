# Project Structure

Detailed breakdown of the Playwright BDD boilerplate architecture.

## Directory Overview

```
playwright-bdd-boilerplate/
├── .github/
│   └── workflows/              # CI/CD workflows
│       ├── playwright-pr.yml
│       ├── playwright-dev.yml
│       └── playwright-smoke.yml
├── tests/
│   ├── features/              # Gherkin feature files
│   ├── page-objects/          # Page Object Model
│   ├── steps/                 # Step definitions
│   ├── fixtures/              # Custom Playwright fixtures
│   ├── test-data/            # Test data
│   └── utils/                # Helper utilities
├── playwright-report/         # HTML test reports (gitignored)
├── test-results/             # Test artifacts (gitignored)
├── Dockerfile.playwright     # Docker image for tests
├── playwright.config.ts      # Playwright & BDD config
├── tsconfig.json            # TypeScript config
└── package.json             # Dependencies & scripts
```

## Features (`tests/features/`)

Gherkin feature files organized by domain/feature.

```
features/
├── home/
│   └── homepage.feature
├── login/
│   └── login.feature
└── search/
    └── search.feature
```

**Structure:**
- One feature per file
- Organize in domain-specific folders
- Use descriptive names

**Example:**
```gherkin
Feature: User Login

  @login @smoke
  Scenario: Successful login
    Given the user is on the login page
    When the user enters valid credentials
    Then the user should be logged in
```

## Page Objects (`tests/page-objects/`)

Domain-driven Page Object Model architecture.

```
page-objects/
├── base/
│   └── basePage.ts           # Base class for all pages
├── home/
│   └── homePage.ts
├── login/
│   └── loginPage.ts
├── search/
│   └── searchPage.ts
└── pageFactory.ts            # Combined factory + navigation
```

### `basePage.ts`

Base class with common functionality:
- `waitForPageToLoad()` - Wait for page ready
- `getButton(name)` - Find buttons
- `getInput(name)` - Find input fields
- `fillInput(locator, value)` - Fill inputs
- `urlIncludes(path)` - Check URL

All page objects extend this class.

### Domain Page Objects

Page objects organized by feature domains (`home/`, `login/`, etc.)

**Example:**
```typescript
// tests/page-objects/login/loginPage.ts
export class LoginPage extends BasePage {
  private get emailInput(): Locator {
    return this.page.getByLabel(/email/i)
  }

  async login(email: string, password: string) {
    await this.fillInput(this.emailInput, email)
    // ... login logic
  }
}
```

**Best Practices:**
- ✅ Extend `BasePage`
- ✅ Use private getters for locators
- ✅ Return Locators (not elements)
- ✅ Public methods for actions
- ❌ NO assertions in page objects

### `pageFactory.ts`

Combined factory and navigation helper.

**Key Features:**
- Creates page object instances
- Handles navigation
- Environment-aware routing
- Single entry point for all pages

**Usage:**
```typescript
// Navigate to page and get instance
const homePage = await pageFactory(page).homePage()

// Get instance without navigation (already on page)
const loginPage = pageFactory(page).getPage(LoginPage)
```

**Methods:**
- `homePage()` - Navigate to home, return HomePage
- `loginPage()` - Navigate to login, return LoginPage
- `getPage(PageClass)` - Get page instance without navigation

## Step Definitions (`tests/steps/`)

Step definitions organized by domain, using page objects.

```
steps/
├── common/
│   └── navigation.steps.ts    # Shared navigation steps
├── home/
│   └── homepage.steps.ts
└── login/
    └── login.steps.ts
```

**Structure:**
- Organize by feature domain
- Use page objects (not functional utilities)
- Keep steps reusable

**Example:**
```typescript
// tests/steps/login/login.steps.ts
import { Given, When, Then } from '@cucumber/cucumber'
import { pageFactory } from '../../page-objects/pageFactory'
import { LoginPage } from '../../page-objects/login/loginPage'

Given('the user is on the login page', async ({ page }) => {
  await pageFactory(page).loginPage()
})

When('the user enters email {string}', async ({ page }, email: string) => {
  const loginPage = pageFactory(page).getPage(LoginPage)
  await loginPage.typeEmail(email)
})
```

**Best Practices:**
- ✅ Use page objects
- ✅ Keep assertions in steps
- ✅ Make steps reusable
- ❌ Avoid functional utilities

## Fixtures (`tests/fixtures/`)

Custom Playwright fixtures for extending test functionality.

```typescript
// tests/fixtures/fixtures.ts
export const test = base.extend<{
  factory: ReturnType<typeof pageFactory>
}>({
  factory: async ({ page }, use) => {
    await use(pageFactory(page))
  },
})
```

Import this in step definitions to use custom fixtures.

## Test Data (`tests/test-data/`)

Centralized test data organized by entity type.

```
test-data/
├── users.ts
├── products.ts
└── config.ts
```

**Example:**
```typescript
// tests/test-data/users.ts
export interface User {
  email: string
  password: string
  role?: string
}

export const validUser: User = {
  email: 'test@example.com',
  password: 'SecurePassword123!'
}
```

## Utilities (`tests/utils/`)

Helper functions for common operations.

```
utils/
├── helpers.ts
└── dateHelpers.ts
```

**Example helpers:**
- `waitForPageToLoad(page)`
- `waitForLoaderToDisappear(page)`
- `formatDate(date)`
- `generateRandomString(length)`

## Configuration Files

### `playwright.config.ts`

Main configuration combining Playwright and playwright-bdd:

```typescript
const testDir = defineBddConfig({
  paths: ['tests/features/**/*.feature'],
  require: ['tests/steps/**/*.ts'],
  importTestFrom: 'tests/fixtures/fixtures.ts',
})
```

**Key sections:**
- BDD configuration (feature paths, step paths)
- Environment URLs (`getBaseUrl()`)
- Web server for local testing
- Reporter configuration
- Browser projects

### `tsconfig.json`

TypeScript configuration with path aliases:

```json
{
  "paths": {
    "@page-objects/*": ["tests/page-objects/*"],
    "@steps/*": ["tests/steps/*"],
    "@test-data/*": ["tests/test-data/*"],
    "@utils/*": ["tests/utils/*"]
  }
}
```

## Generated Files

After running `pnpm bddgen`, playwright-bdd generates:

```
.features-gen/
└── tests/features/           # Generated .spec.js files
```

These files connect Gherkin scenarios to step definitions. **Don't edit them manually** - regenerate with `pnpm bddgen`.

## Docker Structure

### `Dockerfile.playwright`

Multi-stage Docker build:
1. Base Playwright image
2. Install pnpm
3. Install dependencies
4. Copy application
5. Run tests

### `.dockerignore`

Excludes unnecessary files from Docker context:
- `node_modules` (installed in container)
- `test-results` (generated during tests)
- `playwright-report` (mounted as volume)

## GitHub Actions Workflows

Three workflows for different scenarios:

1. **`playwright-pr.yml`**
   - Triggers: Pull requests
   - Environment: Local (with local app)
   - Uploads: Reports + test results

2. **`playwright-dev.yml`**
   - Triggers: Push to develop
   - Environment: Dev (remote)
   - Uploads: Reports only

3. **`playwright-smoke.yml`**
   - Triggers: Schedule (every 6 hours)
   - Environment: Matrix (dev, staging, production)
   - Runs: @smoke tagged scenarios only

## Adding New Features

### 1. Feature File
Create in `tests/features/<domain>/<feature>.feature`

### 2. Page Object
Create in `tests/page-objects/<domain>/<page>.ts`

### 3. Factory Method
Add to `tests/page-objects/pageFactory.ts`

### 4. Step Definitions
Create in `tests/steps/<domain>/<feature>.steps.ts`

### 5. Generate & Test
```bash
pnpm bddgen
pnpm test
```

## Path Aliases

Use TypeScript path aliases for cleaner imports:

```typescript
// Instead of:
import { HomePage } from '../../../page-objects/home/homePage'

// Use:
import { HomePage } from '@page-objects/home/homePage'
```

Available aliases:
- `@page-objects/*`
- `@steps/*`
- `@test-data/*`
- `@utils/*`
- `@fixtures/*`

