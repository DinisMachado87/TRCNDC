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
TEMPLATE=.env.example

# Paths are relative to the repo root.
[ -f docker-compose.yml ] || { echo "run me from the repo root" >&2; exit 1; }

# The template is load-bearing, not documentation: .env is generated from it.
[ -f "$TEMPLATE" ] || { echo "$TEMPLATE missing -- .env is generated from it" >&2; exit 1; }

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

case "$MODE" in
	dev | ci) ;;
	*) echo "usage: $0 [dev|ci]" >&2; exit 1 ;;
esac

# Alphanumeric only, like seed-vault.sh's key: no quote, backslash, "|" or "&" can reach
# the sed replacement below or the env line it writes. Safe by charset, not by escaping.
mint() { tr -dc 'a-zA-Z0-9' < /dev/urandom | head -c 32; }

# The template is the single source for keys, values and comments -- only the two secrets
# are replaced. A key added to .env.example reaches every new clone with no change here.
# Matching on ^KEY= rather than on the placeholder text keeps that text free to change.
sed -e "s|^VAULT_TOKEN=.*|VAULT_TOKEN=$(mint)|" \
	-e "s|^POSTGRES_PASSWORD=.*|POSTGRES_PASSWORD=$(mint)|" \
	"$TEMPLATE" > "$ENV_FILE"

# settings.py tests `"DEBUG" in os.environ`, so the key's presence is the whole switch --
# ci comments it out rather than setting it to 0, which would still read as "on".
if [ "$MODE" = ci ]; then
	sed -i 's|^DEBUG=1|#DEBUG=1|' "$ENV_FILE"
fi

echo "wrote $ENV_FILE from $TEMPLATE"
