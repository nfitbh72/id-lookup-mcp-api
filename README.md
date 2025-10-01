# ID Lookup Monorepo

This repository contains a small set of services and helpers around an ID Lookup API and MCP (Model Context Protocol) servers.

## Subdirectories

- **IdLookupApi/**
  ASP.NET Core Web API that exposes ID Lookup endpoints such as `GET /api/v1/id-lookup?member_id=` and `GET /api/v1/health/db`.

- **IdLookupDotnetMcpServer/**
  Minimal .NET MCP server (stdio, JSON-RPC 2.0) that wraps the ID Lookup API as MCP tools (`id_lookup`, `db_health`). Configure with `ID_LOOKUP_API_URL`.

- **IdLookupNodeMcpServer/**
  Node-based MCP server implementation for the same tools, useful as an alternative runtime to the .NET server.

- **mcp-ts/**
  TypeScript MCP server implementation with full type safety and modern SDK (v1.18.2). Provides tools for health checks and ID lookups.

- **scripts/**
  Handy shell scripts to run local servers, including:
  - `start-api-docker.sh` — starts the API in a Docker container
  - `start-id-lookup-mcp-dotnet.sh` — starts the .NET MCP server
  - `start-id-lookup-mcp-node.sh` — starts the Node MCP server
  - `start-mcp-ts.sh` — starts the TypeScript MCP server


## Quick Start

- Start the TypeScript MCP server (recommended):
  ```bash
  ./scripts/start-mcp-ts.sh --api http://localhost:8080
  ```
- Start the .NET MCP server:
  ```bash
  ./scripts/start-id-lookup-mcp-dotnet.sh --api http://localhost:8080
  ```
- Start the Node MCP server:
  ```bash
  ./scripts/start-id-lookup-mcp-node.sh --api http://localhost:8080
  ```

## Claude Desktop Integration

To use any MCP server with Claude Desktop, see the configuration guide in `mcp-ts/CLAUDE_DESKTOP_CONFIG.md`.
