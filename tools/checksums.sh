#!/bin/sh
# SHA-256 list the installer verifies before it changes a router. Run after ANY change under themes/.
#   tools/checksums.sh           rewrite tools/checksums.sha256
#   tools/checksums.sh --check   fail if it is out of date
set -eu
cd "$(dirname "$0")/.."
list() { { find themes -type f ! -name '.*'; echo tools/js-tiers.txt; } | LC_ALL=C sort | tr '\n' '\0' | xargs -0 sha256sum; }
if [ "${1:-}" = --check ]; then
	[ "$(list)" = "$(cat tools/checksums.sha256 2>/dev/null)" ] || { echo "tools/checksums.sha256 is out of date: run tools/checksums.sh"; exit 1; }
else
	list > tools/checksums.sha256
fi
