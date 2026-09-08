#!/bin/sh
set -eu

# Everything CI runs, in the same order, against your own stack.
#
#   sh scripts/run-tests.sh
#
# CI runs the backend job in a clean checkout, so it also proves the stack boots from
# nothing. Here the stack is already yours, so this proves the tests -- run it before
# pushing and a red check costs you no round trip.

[ -f docker-compose.yml ] || { echo "run me from the repo root" >&2; exit 1; }

# --wait blocks until the healthcheck passes. Without it the exec below races
# entrypoint.sh's migrations: two processes, one schema.
docker compose up -d --build --wait backend

# -T: exec allocates a TTY by default, and a script has none.
docker compose exec -T backend python manage.py test

# lint and build catch different things, and build (tsc -b) is the type check.
cd frontend
npm run lint
npm run build
npm test
