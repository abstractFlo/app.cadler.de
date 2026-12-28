#!/bin/sh
# Does the server send what the app needs: the kernel as WebAssembly and packed, a new version with the next visit,
# and 404 for what is not there?
#
#   sh check-server.sh http://localhost:8080
set -eu

headers() { curl -sS -o /dev/null -D - -H 'Accept-Encoding: gzip' "$1" | tr -d '\r'; }
expect() {
  if printf '%s\n' "$FOUND" | grep -qi "$2"; then echo "ok    $1: $2"
  else echo "::error::$1 has no \"$2\":"; printf '%s\n' "$FOUND"; exit 1; fi
}

FOUND=$(headers "$1/")
expect "/" '^HTTP/1.1 200'
expect "/" '^cache-control: no-cache'

KERNEL=$(cd app/dist && ls assets/cadler-kernel-*.wasm)
FOUND=$(headers "$1/$KERNEL")
expect "$KERNEL" '^HTTP/1.1 200'
expect "$KERNEL" '^content-type: application/wasm'
expect "$KERNEL" '^content-encoding: gzip'
expect "$KERNEL" '^cache-control: .*immutable'

FOUND=$(headers "$1/assets/missing.js")
expect "/assets/missing.js" '^HTTP/1.1 404'
