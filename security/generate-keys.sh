#!/usr/bin/env bash
set -euo pipefail

DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
mkdir -p "$DIR/keys"

openssl genpkey -algorithm RSA -pkeyopt rsa_keygen_bits:2048 -out "$DIR/keys/private.pem"
openssl rsa -pubout -in "$DIR/keys/private.pem" -out "$DIR/keys/public.pem"
chmod 600 "$DIR/keys/private.pem"
chmod 644 "$DIR/keys/public.pem"

echo "Claves generadas en $DIR/keys:"
ls -l "$DIR/keys"
echo ""
echo "Uso (desarrollo local):"
echo "  export JWT_PRIVATE_KEY_PATH=$DIR/keys/private.pem"
echo "  export JWT_PUBLIC_KEY_PATH=$DIR/keys/public.pem"
echo ""
echo "En Docker el volumen jwt_keys se genera solo (servicio jwt-keys-init)."
