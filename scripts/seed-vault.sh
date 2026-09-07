#!/bin/sh
set -eu

SEED=/secrets/vault-seed.env     # host's gitignored secrets/, bind-mounted
VAULT_PATH=secret/transcendence  # one document, many keys

# VAULT_ADDR, VAULT_TOKEN, VAULT_CACERT come from the compose environment.

mint_secret_key() {
	# same charset as Django's get_random_secret_key; no ' " \ so the
	# quoted env line and the JSON below are safe by construction.
	# The trailing "-" is deliberate: written mid-set as "(-_" tr reads a RANGE,
	# 0x28-0x5F, which smuggles in backslashes and breaks the JSON below.
	key=$(tr -dc 'a-z0-9!@#$%^&*()_=+-' < /dev/urandom | head -c 50)
	printf "SECRET_KEY='%s'\n" "$key" > "$SEED"
	chown "$(stat -c %u:%g /secrets)" "$SEED" # container is root; match host dir owner
}

write_to_vault() {
	# JSON via stdin, not K=V: a value starting with @ would be read as a filename
	printf '{"SECRET_KEY":"%s"}' "$SECRET_KEY" | vault kv put "$VAULT_PATH" -
}

[ -f "$SEED" ] || mint_secret_key
. "$SEED"
write_to_vault


