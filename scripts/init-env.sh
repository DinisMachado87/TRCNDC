#!/bin/sh
set -eu

# Bootstraps the .env that compose resolves at parse time -- `env_file:` and ${VAULT_TOKEN}
# are read before any container exists, so nothing inside the stack can write it.
#
#   sh scripts/init-env.sh      first clone on a dev machine (DEBUG on)
#   sh scripts/init-env.sh ci   runner (DEBUG off, closer to the graded build)
#
# Create-if-absent, never overwrite: initdb bakes POSTGRES_PASSWORD into the pgdata volume
# on first boot, so rewriting it later locks you out of your own database until down -v.

MODE=${1:-dev}
ENV_FILE=.env

# Paths are relative to the repo root.
[ -f docker-compose.yml ] || { echo "run me from the repo root" >&2; exit 1; }

# Above the .env check on purpose: a clone that already has a .env still needs this.
# Vault runs as uid 100 and writes its dev TLS material into this bind mount. A fresh
# checkout gives the directory 755, Vault cannot write, and it then segfaults in its own
# cleanup path -- "remove /vault/certs/vault-ca.pem: no such file or directory" followed by
# a nil pointer dereference, which points nowhere near permissions.
chmod 777 vault/certs

if [ -f "$ENV_FILE" ]; then
	echo "$ENV_FILE present, skipping"
	exit 0
fi

# settings.py tests `"DEBUG" in os.environ`, so the line's presence is the whole switch.
case "$MODE" in
	dev) DEBUG_LINE="DEBUG=1" ;;
	ci) DEBUG_LINE="" ;;
	*) echo "usage: $0 [dev|ci]" >&2; exit 1 ;;
esac

# Same charset trick as seed-vault.sh: no quotes or backslashes, so the env lines are
# safe by construction.
mint() { tr -dc 'a-zA-Z0-9' < /dev/urandom | head -c 32; }

# Same keys as .env.example. The localhost forms are the host-venv values; compose
# overrides VAULT_ADDR, VAULT_CACERT and DB_HOST with service names for the container.
cat > "$ENV_FILE" <<EOF
VAULT_ADDR=https://localhost:8200
VAULT_TOKEN=$(mint)
VAULT_CACERT=../vault/certs/vault-ca.pem

$DEBUG_LINE

DB_HOST=localhost
DB_PORT=5432
ALLOWED_HOSTS=*

POSTGRES_USER=transcendence
POSTGRES_DB=transcendence
POSTGRES_PASSWORD=$(mint)
EOF

echo "wrote $ENV_FILE"
