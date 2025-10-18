# Docker Testing Guide

Comprehensive guide to running Playwright BDD tests in Docker containers.

## Why Docker for Testing?

Docker ensures consistent test execution across:
- **Local development** - Same environment as CI/CD
- **CI/CD pipelines** - Identical browser versions
- **Team members** - No "works on my machine" issues
- **Multiple environments** - Same container for local/dev/staging

## Quick Start

```bash
# Build the image
pnpm docker:build

# Run tests locally
pnpm docker:test:local

# Run tests against dev
pnpm docker:test:dev
```

## Docker Image

### `Dockerfile.playwright`

```dockerfile
FROM mcr.microsoft.com/playwright:v1.47.0-jammy

WORKDIR /app

# Install pnpm
RUN npm install -g pnpm@9.0.0

# Install dependencies
COPY package.json pnpm-lock.yaml* ./
RUN pnpm install --frozen-lockfile

# Copy application
COPY . .

# Run tests
CMD ["pnpm", "test"]
```

**Base Image:** Microsoft's official Playwright image with:
- Ubuntu Jammy (22.04)
- Node.js
- All browser dependencies
- Playwright browsers pre-installed

## Building the Image

### Build Command

```bash
docker build -f Dockerfile.playwright -t playwright-bdd .
```

**Flags:**
- `-f Dockerfile.playwright` - Dockerfile to use
- `-t playwright-bdd` - Tag name for the image
- `.` - Build context (current directory)

### Build via pnpm

```bash
pnpm docker:build
```

This runs the same Docker build command.

### Build Optimization

The build uses Docker layer caching:
1. Base image (rarely changes)
2. pnpm installation (rarely changes)
3. Dependencies (changes when package.json updates)
4. Application code (changes frequently)

Only changed layers rebuild, making subsequent builds faster.

## Running Tests in Docker

### Local Testing (with local app)

```bash
docker run --rm \
  -v $(pwd)/playwright-report:/app/playwright-report \
  -v $(pwd)/test-results:/app/test-results \
  -e ENVIRONMENT=local \
  playwright-bdd pnpm test
```

**What this does:**
1. Starts the local dev server (via `webServer` in config)
2. Runs all tests against `http://localhost:3000`
3. Saves reports to mounted volumes

**Volume Mounts:**
- `playwright-report/` - HTML reports
- `test-results/` - Screenshots, videos, traces

**Via pnpm:**
```bash
pnpm docker:test:local
```

### Remote Testing (dev/staging/production)

```bash
docker run --rm \
  -v $(pwd)/playwright-report:/app/playwright-report \
  -e ENVIRONMENT=dev \
  playwright-bdd pnpm test
```

**What this does:**
1. Runs tests against remote environment (e.g., `https://your-app.dev`)
2. No local server needed
3. Saves reports to mounted volume

**Via pnpm:**
```bash
pnpm docker:test:dev
```

### Smoke Tests

```bash
docker run --rm \
  -e ENVIRONMENT=production \
  playwright-bdd pnpm test -- --grep @smoke
```

Runs only scenarios tagged with `@smoke`.

## Environment Variables

Configure tests via environment variables:

```bash
docker run --rm \
  -e ENVIRONMENT=dev \
  -e BASE_URL=https://custom-url.com \
  -e CI=true \
  playwright-bdd pnpm test
```

**Available Variables:**
- `ENVIRONMENT` - Which environment to test (local, dev, staging, production)
- `BASE_URL` - Override base URL
- `CI` - Set to `true` for CI mode (more retries, different reporters)

## Volume Mounts

### Why Volume Mounts?

Without volumes, test artifacts (reports, screenshots) are lost when the container stops. Volumes persist data on the host machine.

### Reports Volume

```bash
-v $(pwd)/playwright-report:/app/playwright-report
```

Maps host's `playwright-report/` to container's `/app/playwright-report/`.

After tests run, view the report:
```bash
pnpm report
```

### Test Results Volume

```bash
-v $(pwd)/test-results:/app/test-results
```

Contains:
- Screenshots on failure
- Videos on failure
- Traces for debugging

## Local vs. Remote Testing

### Local Testing Mode

**Used for:** Pull request testing

**How it works:**
1. Docker container starts
2. Local dev server launches inside container
3. Tests run against `localhost:3000`
4. Server shuts down after tests

**Configuration:**
```typescript
// playwright.config.ts
const webServer = ENV === 'local' ? {
  command: 'pnpm run dev',  // Your dev server
  url: 'http://localhost:3000',
  reuseExistingServer: !process.env.CI,
  timeout: 120000,
} : undefined
```

**Command:**
```bash
pnpm docker:test:local
```

### Remote Testing Mode

**Used for:** Testing deployed environments (dev, staging, production)

**How it works:**
1. Docker container starts
2. Tests run against remote URL (e.g., `https://your-app.dev`)
3. No local server needed

**Configuration:**
```typescript
// playwright.config.ts
const getBaseUrl = (env: string) => {
  switch (env) {
    case 'dev': return 'https://your-app.dev'
    case 'staging': return 'https://your-app.staging'
    case 'production': return 'https://your-app.com'
  }
}
```

**Command:**
```bash
pnpm docker:test:dev
```

## Interactive Mode

Run container interactively for debugging:

```bash
docker run -it --rm playwright-bdd /bin/bash
```

Inside the container:
```bash
# Generate BDD tests
pnpm bddgen

# Run tests
pnpm test

# Run specific test
pnpm test -- --grep @login

# Debug mode
pnpm test:debug
```

## CI/CD Integration

### GitHub Actions Example

```yaml
- name: Build Docker image
  run: docker build -f Dockerfile.playwright -t playwright-bdd .

- name: Run tests in Docker
  run: |
    docker run --rm \
      -v ${{ github.workspace }}/playwright-report:/app/playwright-report \
      -e ENVIRONMENT=local \
      playwright-bdd pnpm test

- name: Upload reports
  uses: actions/upload-artifact@v4
  with:
    name: playwright-report
    path: playwright-report/
```

See [GITHUB_ACTIONS.md](./GITHUB_ACTIONS.md) for complete workflow examples.

## Troubleshooting

### Build Fails

**Problem:** Docker build fails
```
ERROR: failed to solve: process "/bin/sh -c pnpm install" did not complete successfully
```

**Solutions:**
- Ensure Docker is running
- Check disk space: `docker system df`
- Clear Docker cache: `docker builder prune`
- Verify `pnpm-lock.yaml` exists

### Tests Can't Connect to Local Server

**Problem:** Tests fail with connection errors in local mode

**Solutions:**
- Ensure `webServer` config is correct
- Increase `timeout` in `webServer` config
- Check if port 3000 is available
- Verify dev server starts successfully

### Reports Not Generated

**Problem:** No HTML report after tests

**Solutions:**
- Ensure volume mount is correct: `-v $(pwd)/playwright-report:/app/playwright-report`
- Check container logs: `docker logs <container-id>`
- Verify reporter config in `playwright.config.ts`

### Permission Issues with Volumes

**Problem:** Cannot write to mounted volumes

**Solutions:**
- On Linux, ensure correct ownership:
  ```bash
  sudo chown -R $(id -u):$(id -g) playwright-report test-results
  ```
- Run container with user mapping:
  ```bash
  docker run --rm --user $(id -u):$(id -g) ...
  ```

### Out of Memory

**Problem:** Container crashes or tests fail due to memory

**Solutions:**
- Increase Docker memory limit (Docker Desktop settings)
- Run fewer tests in parallel:
  ```bash
  docker run --rm playwright-bdd pnpm test -- --workers=1
  ```
- Disable video recording for non-CI:
  ```typescript
  video: process.env.CI ? 'retain-on-failure' : 'off'
  ```

## Best Practices

### ✅ Do

- Use Docker for CI/CD consistency
- Mount volumes for reports and artifacts
- Use environment variables for configuration
- Tag images with version numbers for production
- Clean up old images: `docker image prune`

### ❌ Don't

- Don't commit `node_modules/` (use `.dockerignore`)
- Don't hardcode URLs in Dockerfile
- Don't run as root in production
- Don't forget to prune old images/containers

## Advanced Usage

### Custom Base URL

```bash
docker run --rm \
  -e BASE_URL=https://custom-url.com \
  playwright-bdd pnpm test
```

### Specific Tags

```bash
docker run --rm \
  playwright-bdd pnpm test -- --grep @smoke
```

### Parallel Execution

```bash
docker run --rm \
  playwright-bdd pnpm test -- --workers=4
```

### Debug Mode

Not recommended in Docker, but possible:

```bash
docker run -it --rm \
  -e PWDEBUG=1 \
  playwright-bdd pnpm test:debug
```

## Container vs. Local Testing

| Aspect | Docker | Local |
|--------|--------|-------|
| **Setup** | `docker build`, then run | `pnpm install`, then run |
| **Consistency** | ✅ Same everywhere | ❌ Depends on local setup |
| **Speed** | Slower (build + startup) | Faster |
| **Isolation** | ✅ Completely isolated | ❌ Uses local environment |
| **CI/CD** | ✅ Recommended | Not recommended |
| **Debugging** | Harder | Easier |
| **Best for** | CI/CD, team consistency | Quick iteration, debugging |

## Recommended Workflow

1. **Local development:** Run tests locally (faster iteration)
   ```bash
   pnpm test:local
   ```

2. **Pre-commit:** Test in Docker (ensure it works in CI)
   ```bash
   pnpm docker:build
   pnpm docker:test:local
   ```

3. **CI/CD:** Always use Docker (consistency)
   - GitHub Actions runs in Docker automatically

## Next Steps

- See [GITHUB_ACTIONS.md](./GITHUB_ACTIONS.md) for CI/CD integration
- See [README.md](./README.md) for general usage
- See [BDD.md](./BDD.md) for writing better tests

