#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")/.."          # repo root

PYTHON=backend/.venv/bin/python  # full path: works without activating the venv
SEED_FILE=secrets/vault-seed.env # gitignored, minted once, reused forever
VAULT_PATH=secret/transcendence  # one document, many keys

mint_secret_key() {
	mkdir -p "$(dirname "$SEED_FILE")"
	# shlex.quote: the key may contain # $ &, and this file is read back by "source"
	"$PYTHON" -c 'import shlex; from django.core.management.utils import get_random_secret_key; print("SECRET_KEY=" + shlex.quote(get_random_secret_key()))' > "$SEED_FILE"
}

load_secrets() {
	set -a                       # export every assignment that follows
	source .env                  # VAULT_TOKEN
	source "$SEED_FILE"          # SECRET_KEY
	set +a
}

build_payload() {
	# JSON, not K=V: a value starting with @ would be read as a filename by the CLI
	"$PYTHON" -c 'import json, os; print(json.dumps({"SECRET_KEY": os.environ["SECRET_KEY"]}))'
}

write_to_vault() {
	docker compose exec -T \
	-e VAULT_TOKEN="$VAULT_TOKEN" \
	vault vault kv put "$VAULT_PATH" -
}

[ -f "$SEED_FILE" ] || mint_secret_key
load_secrets
build_payload | write_to_vault

