#!/usr/bin/env bash
# Sign a CI-produced, zipaligned preview APK on a trusted signing machine.
# Never commit either the keystore or its password.
set -euo pipefail

if [ "$#" -ne 3 ]; then
  echo "Usage: $0 apksigner.jar unsigned.apk output.apk" >&2
  exit 2
fi
: "${SKILL_RPG_PREVIEW_KEYSTORE:?Set path to the permanent preview PKCS12 keystore}"
: "${SKILL_RPG_PREVIEW_PASSWORD_FILE:?Set path to the restricted password file}"
expected='9e239944a0cb0baa99934fe9b0b34d583a97a5d302ce0932fcaced87fba3bc86'
actual="$(keytool -exportcert -alias skill-rpg-preview \
  -keystore "$SKILL_RPG_PREVIEW_KEYSTORE" \
  -storepass:file "$SKILL_RPG_PREVIEW_PASSWORD_FILE" | sha256sum | cut -d' ' -f1)"
if [ "$actual" != "$expected" ]; then
  echo "Wrong preview signing key; refusing to create an incompatible update." >&2
  exit 1
fi
java -jar "$1" sign \
  --ks "$SKILL_RPG_PREVIEW_KEYSTORE" \
  --ks-key-alias skill-rpg-preview \
  --ks-pass "file:$SKILL_RPG_PREVIEW_PASSWORD_FILE" \
  --v2-signing-enabled true --v3-signing-enabled true \
  --out "$3" "$2"
verification="$(java -jar "$1" verify --verbose --print-certs "$3")"
printf '%s\n' "$verification"
grep -Fq "Signer #1 certificate SHA-256 digest: $expected" <<< "$verification"
grep -Fq "Verified using v2 scheme (APK Signature Scheme v2): true" <<< "$verification"
