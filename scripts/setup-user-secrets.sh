#!/usr/bin/env bash
set -euo pipefail

# This script sets ConnectionStrings:DefaultConnection using .NET user-secrets
# Run from anywhere; it will locate the IdLookupApi.csproj and run commands there.

# Find project directory relative to this script
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
REPO_ROOT="${SCRIPT_DIR%/scripts}"
PROJECT_DIR="$REPO_ROOT/IdLookupApi"
CSPROJ="$PROJECT_DIR/IdLookupApi.csproj"

if [[ ! -f "$CSPROJ" ]]; then
  echo "Could not find project at $CSPROJ" >&2
  exit 1
fi

if ! command -v dotnet >/dev/null 2>&1; then
  echo "The 'dotnet' CLI is required but was not found in PATH." >&2
  exit 1
fi

read -r -p "SQL Server host (e.g. myserver.example.com): " DB_SERVER
read -r -p "Database name: " DB_NAME
read -r -p "Username: " DB_USER
read -r -s -p "Password: " DB_PASS
echo

# Allow user to choose TrustServerCertificate flag
read -r -p "TrustServerCertificate (true/false) [true]: " TSC
TSC=${TSC:-true}

CONN_STR="Server=${DB_SERVER};Database=${DB_NAME};TrustServerCertificate=${TSC};User Id=${DB_USER};Password=${DB_PASS};"

echo "Initializing user-secrets for project (if not already initialized)..."
( cd "$PROJECT_DIR" && dotnet user-secrets init >/dev/null 2>&1 || true )

echo "Setting ConnectionStrings:DefaultConnection via user-secrets..."
( cd "$PROJECT_DIR" && dotnet user-secrets set "ConnectionStrings:DefaultConnection" "$CONN_STR" )

echo "Done. Current secrets:"
( cd "$PROJECT_DIR" && dotnet user-secrets list )

echo
echo "You can now run the API:"
echo "  cd \"$PROJECT_DIR\" && dotnet run"
