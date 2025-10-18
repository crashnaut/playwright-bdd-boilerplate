# GitHub Actions Workflows

CI/CD workflows for automated Playwright BDD testing.

## Overview

Three workflows for different testing scenarios:

1. **`playwright-pr.yml`** - Pull request testing (local mode)
2. **`playwright-dev.yml`** - Post-deployment testing (remote mode)
3. **`playwright-smoke.yml`** - Scheduled smoke tests (remote mode)

## Workflow 1: Pull Request Testing

**File:** `.github/workflows/playwright-pr.yml`

### When It Runs

- On every pull request to `main` or `develop` branches
- Automatically on PR creation and updates

### What It Does

1. Checks out the code
2. Builds Docker image with your changes
3. Runs tests against local application (inside container)
4. Uploads test reports and artifacts

### Full Workflow

```yaml
name: Playwright BDD - Pull Request

on:
  pull_request:
    branches: [main, develop]

jobs:
  test:
    name: Run BDD Tests
    runs-on: ubuntu-latest
    timeout-minutes: 30

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Build Playwright BDD Docker image
        run: docker build -f Dockerfile.playwright -t playwright-bdd .

      - name: Run Playwright BDD tests in Docker
        run: |
          docker run --rm \
            -v ${{ github.workspace }}/playwright-report:/app/playwright-report \
            -v ${{ github.workspace }}/test-results:/app/test-results \
            -e ENVIRONMENT=local \
            playwright-bdd pnpm test

      - name: Upload Playwright Report
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 7

      - name: Upload Test Results
        if: failure()
        uses: actions/upload-artifact@v4
        with:
          name: test-results
          path: test-results/
          retention-days: 7
```

### Key Points

**Local Mode:**
- `ENVIRONMENT=local` tells Playwright to start the local dev server
- Tests run against `http://localhost:3000` inside the container
- Perfect for testing changes before merge

**Volume Mounts:**
- Reports and test results are mounted to host filesystem
- Artifacts are uploaded for viewing even if tests fail

**Artifacts:**
- `playwright-report/` - HTML report (uploaded always)
- `test-results/` - Screenshots, videos, traces (uploaded on failure)
- Retained for 7 days

### Viewing Results

After the workflow runs:
1. Go to the GitHub Actions tab
2. Click on the workflow run
3. Download artifacts under "Artifacts" section
4. Extract and open `playwright-report/index.html`

## Workflow 2: Development Environment Testing

**File:** `.github/workflows/playwright-dev.yml`

### When It Runs

- After push to `develop` branch (after deployment)
- Manual trigger via `workflow_dispatch`

### What It Does

1. Checks out the code
2. Builds Docker image
3. Runs tests against deployed dev environment (remote)
4. Uploads test report

### Full Workflow

```yaml
name: Playwright BDD - Development

on:
  workflow_dispatch:
  push:
    branches: [develop]

jobs:
  test:
    name: Run BDD Tests on Dev
    runs-on: ubuntu-latest
    timeout-minutes: 30

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Build Playwright BDD Docker image
        run: docker build -f Dockerfile.playwright -t playwright-bdd .

      - name: Run Playwright BDD tests against dev
        run: |
          docker run --rm \
            -v ${{ github.workspace }}/playwright-report:/app/playwright-report \
            -e ENVIRONMENT=dev \
            playwright-bdd pnpm test

      - name: Upload Playwright Report
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-report-dev
          path: playwright-report/
          retention-days: 14
```

### Key Points

**Remote Mode:**
- `ENVIRONMENT=dev` tells Playwright to test against `https://your-app.dev`
- No local server needed
- Tests the actual deployed application

**Manual Trigger:**
- Can be triggered manually from GitHub Actions UI
- Useful for on-demand testing after deployments

**Longer Retention:**
- Reports retained for 14 days (vs. 7 for PRs)
- Helps track environment stability over time

## Workflow 3: Scheduled Smoke Tests

**File:** `.github/workflows/playwright-smoke.yml`

### When It Runs

- Every 6 hours via cron schedule
- Manual trigger via `workflow_dispatch`

### What It Does

1. Runs smoke tests (`@smoke` tag) against multiple environments
2. Tests dev, staging, and production in parallel (matrix)
3. Notifies on failure

### Full Workflow

```yaml
name: Playwright BDD - Smoke Tests

on:
  schedule:
    # Run every 6 hours
    - cron: '0 */6 * * *'
  workflow_dispatch:

jobs:
  smoke-test:
    name: Run Smoke Tests
    runs-on: ubuntu-latest
    timeout-minutes: 15
    strategy:
      matrix:
        environment: [dev, staging, production]

    steps:
      - name: Checkout code
        uses: actions/checkout@v4

      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v3

      - name: Build Playwright BDD Docker image
        run: docker build -f Dockerfile.playwright -t playwright-bdd .

      - name: Run smoke tests against ${{ matrix.environment }}
        run: |
          docker run --rm \
            -e ENVIRONMENT=${{ matrix.environment }} \
            playwright-bdd pnpm test -- --grep @smoke

      - name: Notify on failure
        if: failure()
        run: echo "Smoke tests failed on ${{ matrix.environment }}"
```

### Key Points

**Matrix Strategy:**
- Runs 3 jobs in parallel (dev, staging, production)
- Each environment tested independently
- Fast feedback across all environments

**Smoke Tests Only:**
- `--grep @smoke` runs only critical scenarios
- Faster execution (15 min timeout)
- Catches major issues quickly

**Cron Schedule:**
```yaml
cron: '0 */6 * * *'
```
- Runs every 6 hours
- Adjust as needed: `'0 0 * * *'` = daily at midnight

**Notifications:**
- Add Slack/email notifications in the "Notify on failure" step
- Example with Slack:
  ```yaml
  - name: Notify Slack
    if: failure()
    uses: slackapi/slack-github-action@v1
    with:
      webhook-url: ${{ secrets.SLACK_WEBHOOK }}
      payload: |
        {
          "text": "Smoke tests failed on ${{ matrix.environment }}"
        }
  ```

## Customization

### Change Trigger Branches

```yaml
on:
  pull_request:
    branches: [main, develop, staging]  # Add more branches
```

### Add Environment Secrets

```yaml
- name: Run tests with secrets
  run: |
    docker run --rm \
      -e ENVIRONMENT=dev \
      -e API_KEY=${{ secrets.API_KEY }} \
      playwright-bdd pnpm test
```

Add secrets in: Repository Settings → Secrets and variables → Actions

### Run Specific Tests

```yaml
# Only login tests
playwright-bdd pnpm test -- --grep @login

# Everything except slow tests
playwright-bdd pnpm test -- --grep "not @slow"

# Multiple tags
playwright-bdd pnpm test -- --grep "@login and @smoke"
```

### Change Parallel Workers

```yaml
playwright-bdd pnpm test -- --workers=2
```

### Add Slack Notifications

1. Create Slack incoming webhook
2. Add webhook URL to GitHub secrets as `SLACK_WEBHOOK`
3. Add notification step:

```yaml
- name: Notify Slack on failure
  if: failure()
  uses: slackapi/slack-github-action@v1
  with:
    webhook-url: ${{ secrets.SLACK_WEBHOOK }}
    payload: |
      {
        "text": "❌ E2E tests failed on PR #${{ github.event.pull_request.number }}",
        "blocks": [
          {
            "type": "section",
            "text": {
              "type": "mrkdwn",
              "text": "E2E Tests Failed!\n*PR:* <${{ github.event.pull_request.html_url }}|#${{ github.event.pull_request.number }}>\n*Author:* ${{ github.actor }}"
            }
          }
        ]
      }
```

## Troubleshooting

### Tests Timeout

**Problem:** Workflow times out

**Solutions:**
- Increase `timeout-minutes` in workflow
- Increase `timeout` in `playwright.config.ts`
- Run fewer tests in parallel
- Optimize slow tests

### Docker Build Fails

**Problem:** "No space left on device"

**Solutions:**
- GitHub Actions has limited disk space
- Clean up before build:
  ```yaml
  - name: Clean up disk space
    run: |
      docker system prune -af
      df -h
  ```

### Artifacts Not Uploaded

**Problem:** Cannot download reports

**Solutions:**
- Ensure paths are correct in workflow
- Check volume mounts match upload paths
- Verify `playwright-report/` is created in container

### Tests Fail in CI but Pass Locally

**Problem:** Inconsistent results

**Solutions:**
- Ensure `CI=true` is set (changes retries)
- Check for race conditions (timing issues)
- Review screenshots/videos from failed runs
- Add more explicit waits
- Test locally with Docker: `pnpm docker:test:local`

## Best Practices

### ✅ Do

- Use Docker for consistency
- Set appropriate timeouts
- Upload artifacts on failure
- Use matrix for multiple environments
- Add notifications for critical failures
- Tag smoke tests with `@smoke`
- Keep smoke tests fast (<15 min)

### ❌ Don't

- Don't run all tests on every PR (use tags)
- Don't hardcode URLs (use environment variables)
- Don't commit secrets (use GitHub secrets)
- Don't ignore flaky tests (fix or skip them)
- Don't make smoke tests too comprehensive

## Workflow Comparison

| Aspect | PR Workflow | Dev Workflow | Smoke Workflow |
|--------|-------------|--------------|----------------|
| **Trigger** | PR to main/develop | Push to develop | Every 6 hours |
| **Environment** | Local (container) | Dev (remote) | All (matrix) |
| **Test Scope** | All tests | All tests | @smoke only |
| **Duration** | ~10-20 min | ~10-20 min | ~5-10 min |
| **Artifacts** | 7 days | 14 days | None |
| **Purpose** | Pre-merge validation | Post-deploy validation | Continuous monitoring |

## Next Steps

- Customize workflows for your needs
- Add Slack/email notifications
- Integrate with your deployment pipeline
- Set up test result dashboards (e.g., with GitHub Pages)
- Monitor workflow metrics and optimize

## Resources

- [GitHub Actions Documentation](https://docs.github.com/en/actions)
- [Docker Actions](https://github.com/docker/build-push-action)
- [Playwright CI Guide](https://playwright.dev/docs/ci)

