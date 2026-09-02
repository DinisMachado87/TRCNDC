#!/bin/sh
set -eu

# compose mounts ./nginx/certs here; host path never appears
CERT_DIR=/certs
CRT=$CERT_DIR/localhost.crt
KEY=$CERT_DIR/localhost.key

# a pair already on disk is someone's working state -- never regenerate over it.
if [ -f "$CRT" ] && [ -f "$KEY" ]; then
      echo "certs present, skipping"
      exit 0
fi

openssl req -x509 -newkey rsa:2048 -nodes \
      -keyout "$KEY" -out "$CRT" \
      -days 365 -subj "/CN=localhost"

# openssl writes the key 0600; this image's nginx runs as uid 101 and cannot
# read that through the bind mount. Dev-only key, so 644 is the accepted cost.
chmod 644 "$KEY"

# Container runs as root; match the host dir's owner so the files aren't
# root-owned on the host. Same trick as seed-vault.sh.
chown "$(stat -c %u:%g "$CERT_DIR")" "$CRT" "$KEY"

echo "generated self-signed cert for localhost"

