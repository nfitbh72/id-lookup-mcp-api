#!/usr/bin/env bash
set -euo pipefail

# Starts the TypeScript IdLookup MCP server over stdio
#
# Usage:
#   ./scripts/start-mcp-ts.sh [--api http://localhost:8080]
#
# Options:
#   --api URL   Base URL for the Id Lookup API (defaults to http://localhost:8080)
#
# The server communicates via stdio and is compatible with Claude Desktop and other MCP clients.

# Resolve repo root (this script is in repo/scripts)
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
ROOT_DIR="$(cd "$SCRIPT_DIR/.." && pwd)"
MCP_TS_DIR="$ROOT_DIR/mcp-ts"

API_URL="http://localhost:8080"

while [[ ${1:-} ]]; do
  case "$1" in
    --api)
      shift
      API_URL="${1:-}"
      shift
      ;;
    -h|--help)
      grep -E '^#' "$0" | sed -E 's/^# ?//'
      exit 0
      ;;
    *)
      echo "Unknown argument: $1" >&2
      exit 1
      ;;
  esac
done

# Export API URL as environment variable (for future use if needed)
export ID_LOOKUP_API_URL="$API_URL"

# Log to stderr so it doesn't interfere with MCP stdio communication
echo "Starting TypeScript MCP server..." >&2
echo "Project directory: $MCP_TS_DIR" >&2
echo "API URL: $API_URL" >&2

# Change to the mcp-ts directory
cd "$MCP_TS_DIR"

# Check if node_modules exists, if not run npm install
if [ ! -d "node_modules" ]; then
  echo "Installing dependencies..." >&2
  npm install >&2
fi

# Check if dist directory exists, if not build the project
if [ ! -d "dist" ] || [ ! -f "dist/index.js" ]; then
  echo "Building TypeScript project..." >&2
  npm run build >&2
fi

# Run the compiled server
# IMPORTANT: Do NOT redirect stdout - MCP needs it for JSON-RPC communication
echo "Starting MCP server from: $MCP_TS_DIR/dist/index.js" >&2
exec node dist/index.js
