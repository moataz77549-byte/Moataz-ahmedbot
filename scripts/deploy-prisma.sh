
#!/bin/bash

set -e

echo "Running Prisma migrations..."
pnpm turbo run db:migrate:deploy --filter=api

echo "Prisma migrations applied successfully."
