# Canford demo site. Task runner over pnpm.

set dotenv-load := true

default:
    @just --list

# Install dependencies
install:
    pnpm install

# Dev server (http://localhost:4321)
dev *args:
    pnpm astro dev {{args}}

# Production build to dist/
build:
    pnpm astro build

# Serve dist/
preview *args:
    pnpm astro preview {{args}}

# Type-check (astro check) and lint + format check (Biome)
check:
    pnpm astro check
    pnpm biome check .

# Apply Biome fixes and formatting
fix:
    pnpm biome check --write .

# Playwright smoke + axe tests against a production build
test *args:
    pnpm playwright test {{args}}

# Screenshot routes at 1440 and 390 into docs/compare/
shots *args:
    pnpm playwright test --project=shots {{args}}

# Everything CI runs
ci: check build test

# Fail if a raw hex colour lands in a component
tokens-guard:
    @! rg -n "#[0-9a-fA-F]{6}\b" src/components && echo "No raw hex colours in components."

# Deploy a preview to Vercel
deploy-preview:
    pnpm dlx vercel deploy

# Deploy production to Vercel
deploy:
    pnpm dlx vercel deploy --prod
