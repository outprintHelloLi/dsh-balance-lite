#!/usr/bin/env bash
# One-command installer for macOS / Linux.
exec node "$(dirname "$0")/install.mjs" "$@"
