# ID Lookup MCP Server (TypeScript)

A professional, production-ready Model Context Protocol (MCP) server implementation in TypeScript that provides tools for looking up member information via the ID Lookup API.

## Features

- ✅ **Full Type Safety** - Comprehensive TypeScript coverage with strict mode
- ✅ **Modular Architecture** - Clean separation of concerns with well-defined modules
- ✅ **Professional Error Handling** - Custom error classes and comprehensive error management
- ✅ **Structured Logging** - Configurable logging with multiple levels
- ✅ **Latest MCP SDK** - Built with `@modelcontextprotocol/sdk` v1.18.2
- ✅ **Dependency Injection** - Testable and maintainable design patterns
- ✅ **Configuration Management** - Environment-based configuration with validation
- ✅ **Docker Support** - Multi-stage builds with production and development images

## Prerequisites

### Local Development
- Node.js 18 or higher
- npm or yarn
- ID Lookup API running (default: `http://localhost:8080`)

### Docker Deployment
- Docker 20.10 or higher
- Docker Compose 2.0 or higher (optional)

## Installation

### Local Installation

```bash
# Install dependencies
npm install

# Build the TypeScript code
npm run build
```

### Docker Installation

```bash
# Using Docker Compose (recommended)
docker-compose up -d mcp-server

# Using Docker CLI
docker build -t id-lookup-mcp-server:latest .
docker run -d --name id-lookup-mcp-server \
  -e ID_LOOKUP_API_URL=http://host.docker.internal:8080 \
  id-lookup-mcp-server:latest
```

See [DOCKER.md](./DOCKER.md) for comprehensive Docker documentation.

## Usage

### Running the Server

**Local:**
```bash
# Run the compiled server
npm start

# Or run in development mode with ts-node
npm run dev
```

**Docker:**
```bash
# Production mode
docker-compose up -d mcp-server

# Development mode with hot reload
docker-compose up -d mcp-server-dev

# View logs
docker-compose logs -f mcp-server
```

### Using the Startup Script

The recommended way to run the server locally is via the startup script:

```bash
# From the repository root
./scripts/start-mcp-ts.sh

# With custom API URL
./scripts/start-mcp-ts.sh --api http://your-api-host:8080
```

### Configuration

Configure the server using environment variables:

```bash
# API base URL (default: http://localhost:8080)
export ID_LOOKUP_API_URL="http://localhost:8080"

# Log level: info or debug (default: info)
export LOG_LEVEL="debug"

# Server name (default: id-lookup-mcp-server)
export MCP_SERVER_NAME="id-lookup-mcp-server"

# Server version (default: 1.0.0)
export MCP_SERVER_VERSION="1.0.0"
```

## Available Tools

The server provides the following MCP tools:

### 1. **health_db**
Check database connectivity via the health endpoint.

**Parameters:** None

**Example:**
```json
{
  "name": "health_db",
  "arguments": {}
}
```

### 2. **lookup_by_member_id**
Lookup member information by member ID.

**Parameters:**
- `member_id` (integer, required): The member ID to lookup

**Example:**
```json
{
  "name": "lookup_by_member_id",
  "arguments": {
    "member_id": 12345
  }
}
```

### 3. **lookup_by_person_id**
Lookup member information by person ID.

**Parameters:**
- `person_id` (integer, required): The person ID to lookup

**Example:**
```json
{
  "name": "lookup_by_person_id",
  "arguments": {
    "person_id": 67890
  }
}
```

### 4. **lookup_by_cognito_id**
Lookup member information by Cognito ID.

**Parameters:**
- `cognito_id` (string, required): The Cognito ID to lookup

**Example:**
```json
{
  "name": "lookup_by_cognito_id",
  "arguments": {
    "cognito_id": "abc-123-def-456"
  }
}
```

## Architecture

See [ARCHITECTURE.md](./ARCHITECTURE.md) for detailed architecture documentation.

### Project Structure

```
src/
├── index.ts              # Main entry point
├── api/
│   └── client.ts         # HTTP client for ID Lookup API
├── config/
│   └── index.ts          # Configuration management
├── server/
│   └── index.ts          # MCP server wrapper
├── tools/
│   ├── registry.ts       # Tool registration
│   └── definitions.ts    # Tool definitions and handlers
├── types/
│   └── index.ts          # TypeScript type definitions
└── utils/
    ├── logger.ts         # Logging utility
    └── errors.ts         # Error handling
```

## Development

### Building

```bash
npm run build
```

This compiles TypeScript to JavaScript in the `dist/` directory with source maps and declaration files.

### Development Mode

```bash
npm run dev
```

Runs the server directly with `ts-node` for faster iteration.

### Testing

```bash
# Run all tests
npm test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage report
npm run test:coverage
```

**Test Suite:** 83 tests covering all modules with ~95% coverage. See [TESTING_SUMMARY.md](./TESTING_SUMMARY.md) for details.

### Code Quality

The codebase follows these principles:
- **SOLID principles** for maintainable code
- **Dependency injection** for testability
- **Interface-based design** for flexibility
- **Comprehensive error handling** at all levels
- **Structured logging** for debugging

## Logging

All logs are written to **stderr** to avoid interfering with MCP stdio communication.

### Log Levels

- `DEBUG`: Detailed information for debugging
- `INFO`: General informational messages (default)
- `WARN`: Warning messages
- `ERROR`: Error messages with stack traces

Set the log level via the `LOG_LEVEL` environment variable:

```bash
LOG_LEVEL=debug npm start
```

## Error Handling

The server implements comprehensive error handling:

- **API Errors**: HTTP communication failures with status codes
- **Configuration Errors**: Invalid configuration with helpful messages
- **Tool Errors**: Tool execution failures returned as error responses
- **Uncaught Exceptions**: Logged and handled gracefully

Errors are returned to MCP clients in a structured format:

```json
{
  "content": [
    {
      "type": "text",
      "text": "Error: Detailed error message"
    }
  ],
  "isError": true
}
```

## Claude Desktop Integration

### Local Installation
See [CLAUDE_DESKTOP_CONFIG.md](./CLAUDE_DESKTOP_CONFIG.md) for instructions on integrating with Claude Desktop using the local Node.js installation.

### Docker Installation
See [CLAUDE_DESKTOP_DOCKER_CONFIG.md](./CLAUDE_DESKTOP_DOCKER_CONFIG.md) for instructions on integrating with Claude Desktop using the Docker container.

## Troubleshooting

### Server Won't Start

1. Check that Node.js 18+ is installed: `node --version`
2. Ensure dependencies are installed: `npm install`
3. Build the project: `npm run build`
4. Check the logs for error messages

### API Connection Issues

1. Verify the API is running: `curl http://localhost:8080/api/v1/health/db`
2. Check the `ID_LOOKUP_API_URL` environment variable
3. Review logs with debug level: `LOG_LEVEL=debug npm start`

### Build Errors

1. Clean the build directory: `rm -rf dist/`
2. Reinstall dependencies: `rm -rf node_modules/ && npm install`
3. Rebuild: `npm run build`

## Contributing

When adding new features:

1. Follow the existing architecture patterns
2. Add appropriate TypeScript types
3. Include error handling
4. Add logging statements
5. Update documentation

## License

See the repository root for license information.
