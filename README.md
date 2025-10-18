# Playwright BDD Boilerplate

A production-ready Playwright BDD (Cucumber/Gherkin) testing framework with Page Object Model architecture. Designed for experienced SDETs who need a maintainable, scalable E2E testing solution.

## ✨ What Makes This Different

- **BDD + POM**: Combines Gherkin scenarios with maintainable Page Objects (not functional programming)
- **Domain-Driven**: Page objects organized by feature domains (`home/`, `login/`), not a generic `pages/` folder
- **Combined Factory**: Single `pageFactory` handles both navigation and page instantiation
- **Docker-First**: Consistent test environments across local and CI
- **GitHub Actions**: Ready-to-use workflows for PRs, dev deploys, and smoke tests

## 🛠️ You'll Need

- **Node.js 20+** (LTS)
- **pnpm** - Fast, disk-efficient package manager
- **Docker** - We recommend [OrbStack](https://orbstack.dev/) (fast, lightweight alternative to Docker Desktop on Mac)

### 🚀 Rapid Setup with Nix Flakes

Get everything installed automatically in 5 minutes with Nix:

```bash
# Install Nix
curl --proto '=https' --tlsv1.2 -sSf -L https://install.determinate.systems/nix | sh -s -- install

# Clone nix-flakes repo
git clone https://github.com/crashnaut/nix
cd nix/mac  # or linux/windows

# Edit flake.nix with your username/hostname, then:
nix run nix-darwin -- switch --flake .#your-hostname
```

Includes: Node.js 20+, pnpm, OrbStack, and all dev tools.

**Learn more:**
- 📖 [Complete Nix Flakes guide](https://crashnaut.com/blog/nix-flakes-for-sdet-setup) - Blog post walkthrough
- 📦 [GitHub repository](https://github.com/crashnaut/nix) - Platform-specific configs

## 🚦 Quick Start

```bash
# Install dependencies
pnpm install

# Install Playwright browsers
pnpm install-browsers

# Generate BDD test files from features
pnpm bddgen

# Run tests
pnpm test                  # All tests
pnpm test:headed          # With browser UI
pnpm test:ui              # Playwright UI mode

# Environment-specific
pnpm test:local           # Against localhost:3000
pnpm test:dev             # Against .dev environment
pnpm test:staging         # Against staging
```

## 🐳 Docker Testing

```bash
# Build image
pnpm docker:build

# Run tests
pnpm docker:test:local    # Local environment
pnpm docker:test:dev      # Dev environment
```

**Why Docker?** Ensures consistent browser versions and dependencies across all environments.

See [DOCKER.md](./DOCKER.md) for details on how tests run in containers.

## 📁 Project Structure

See [STRUCTURE.md](./STRUCTURE.md) for detailed breakdown.

```
tests/
├── features/              # Gherkin feature files
│   ├── home/
│   │   └── homepage.feature
│   └── login/
│       └── login.feature
├── page-objects/         # POM - domain-driven
│   ├── base/
│   │   └── basePage.ts
│   ├── home/
│   │   └── homePage.ts
│   ├── login/
│   │   └── loginPage.ts
│   └── pageFactory.ts    # Combined factory + navigation
├── steps/                # Step definitions by domain
│   ├── common/
│   ├── home/
│   └── login/
├── test-data/           # Centralized test data
├── utils/               # Helper functions
└── fixtures/            # Playwright fixtures
```

## 📝 Writing Tests

### 1. Write Feature File

```gherkin
# tests/features/search/search.feature
Feature: Product Search

  @search @smoke
  Scenario: User searches for a product
    Given the user is on the home page
    When the user searches for "laptop"
    Then search results should be displayed
```

### 2. Create Page Object

```typescript
// tests/page-objects/search/searchPage.ts
import { BasePage } from '../base/basePage'

export class SearchPage extends BasePage {
  async search(term: string) {
    await this.fillInput(this.page.getByPlaceholder('Search'), term)
    await this.page.keyboard.press('Enter')
  }

  async hasResults(): Promise<boolean> {
    return await this.page.locator('.search-result').first().isVisible()
  }
}
```

### 3. Add to Factory

```typescript
// tests/page-objects/pageFactory.ts
async searchPage(): Promise<SearchPage> {
  await this.navigateTo('/search')
  return new SearchPage(this.page)
}
```

### 4. Write Step Definitions

```typescript
// tests/steps/search/search.steps.ts
import { When, Then } from '@cucumber/cucumber'
import { pageFactory } from '../../page-objects/pageFactory'

When('the user searches for {string}', async ({ page }, term: string) => {
  const searchPage = pageFactory(page).getPage(SearchPage)
  await searchPage.search(term)
})
```

## 🎯 Best Practices

### Page Objects
- ✅ Extend from `BasePage`
- ✅ Keep assertions OUT of page objects
- ✅ Use `data-testid` or semantic selectors
- ✅ Return Locators, not elements
- ❌ No `expect()` in page objects

### Step Definitions
- ✅ Use page objects (not functional utilities)
- ✅ Keep steps reusable across features
- ✅ Put assertions in step definitions
- ✅ Organize by domain/feature

### Feature Files
- ✅ Write in business language
- ✅ Use tags for grouping (`@smoke`, `@login`)
- ✅ One feature per file
- ✅ Use Scenario Outlines for data-driven tests

## 🔄 CI/CD Integration

Three GitHub Actions workflows included:

1. **`playwright-pr.yml`** - Runs on every PR against local app
2. **`playwright-dev.yml`** - Runs after dev deployments
3. **`playwright-smoke.yml`** - Periodic smoke tests (every 6 hours)

See [GITHUB_ACTIONS.md](./GITHUB_ACTIONS.md) for workflow details.

## 📚 Learn More

- [QUICKSTART.md](./QUICKSTART.md) - Step-by-step setup guide
- [STRUCTURE.md](./STRUCTURE.md) - Detailed project structure
- [DOCKER.md](./DOCKER.md) - Docker testing guide
- [BDD.md](./BDD.md) - BDD patterns and examples
- [GITHUB_ACTIONS.md](./GITHUB_ACTIONS.md) - CI/CD workflows

## 🤝 Contributing

1. Write feature in Gherkin
2. Create page objects
3. Write step definitions
4. Generate tests with `pnpm bddgen`
5. Run tests with `pnpm test`

## 📄 License

MIT

