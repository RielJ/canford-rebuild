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

# Everything CI runs (demo project: no test suite)
ci: check build

# Fail if a raw colour or a small off-token text size lands in components or pages.
# Use colour tokens (bg-canford-950/78, color-mix(var(--color-…))) and the type steps in
# tokens.css (text-caption, text-meta, text-body-sm, text-lead, text-title-xs/sm, text-title, text-figure).
tokens-guard:
    @for t in $(rg -o '^\s*--(text|leading)-[a-z0-9-]+:' src/styles/tokens.css | tr -d ' :'); do rg -q -- "^\s*$t: var\($t\)" src/styles/global.css || { echo "$t is in tokens.css but not mapped in global.css @theme, so its utility class generates no CSS."; exit 1; }; done
    @! rg -n "#[0-9a-fA-F]{6}\b|rgba?\((11|246|243) |text-\[(10|13|15|17|20|24|26|32)px\]" src/components src/pages src/kit && echo "Tokens only: clean."

# Deploy a preview to Vercel
deploy-preview:
    pnpm dlx vercel deploy

# Deploy production to Vercel
deploy:
    pnpm dlx vercel deploy --prod
