
#!/bin/bash

set -e

echo "Installing dependencies..."
pnpm install --frozen-lockfile

echo "Building all applications with Turborepo..."
pnpm turbo run build

echo "Build complete."
