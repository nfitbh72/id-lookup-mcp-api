# Architecture Documentation

## Overview

This is a professional, well-structured TypeScript implementation of an MCP (Model Context Protocol) server for the ID Lookup API. The codebase follows SOLID principles, separation of concerns, and TypeScript best practices.

## Directory Structure

```
src/
├── index.ts              # Main entry point and application bootstrap
├── api/
│   └── client.ts         # HTTP client for ID Lookup API
├── config/
│   └── index.ts          # Configuration management
├── server/
│   └── index.ts          # MCP server wrapper and setup
├── tools/
│   ├── registry.ts       # Tool registration and management
│   └── definitions.ts    # Tool definitions and handlers
├── types/
│   └── index.ts          # TypeScript type definitions
└── utils/
    ├── index.ts          # Utility exports
    ├── logger.ts         # Logging utility
    └── errors.ts         # Error classes and handling
```

## Core Components

### 1. **Configuration (`config/`)**
- **Purpose**: Centralized configuration management
- **Features**:
  - Environment variable support
  - Default values with fallbacks
  - Configuration validation
  - Type-safe configuration object

### 2. **API Client (`api/client.ts`)**
- **Purpose**: HTTP communication with ID Lookup API
- **Features**:
  - Axios-based HTTP client with interceptors
  - Request/response logging
  - Comprehensive error handling
  - Type-safe API methods
  - Timeout configuration
  - Custom User-Agent headers

### 3. **Tool System (`tools/`)**

#### Tool Registry (`tools/registry.ts`)
- **Purpose**: Manage tool registration and retrieval
- **Features**:
  - Type-safe tool storage
  - Duplicate detection
  - Tool lookup by name
  - Bulk operations

#### Tool Definitions (`tools/definitions.ts`)
- **Purpose**: Define MCP tools and their handlers
- **Features**:
  - Separation of tool definitions and handlers
  - Factory pattern for handler creation
  - Consistent error handling
  - Structured logging

### 4. **Server (`server/index.ts`)**
- **Purpose**: MCP server setup and lifecycle management
- **Features**:
  - Request handler registration
  - Tool invocation routing
  - Graceful startup and shutdown
  - Error boundary

### 5. **Type System (`types/index.ts`)**
- **Purpose**: Centralized type definitions
- **Features**:
  - Comprehensive type coverage
  - Interface-based design
  - Type safety throughout the codebase
  - Clear API contracts

### 6. **Utilities (`utils/`)**

#### Logger (`utils/logger.ts`)
- **Purpose**: Structured logging to stderr
- **Features**:
  - Log levels (DEBUG, INFO, WARN, ERROR)
  - Environment-based configuration
  - Stderr output (doesn't interfere with MCP stdio)

#### Error Handling (`utils/errors.ts`)
- **Purpose**: Custom error classes and error utilities
- **Features**:
  - Custom error hierarchy
  - Error response formatting
  - Safe async error handling
  - Context-aware error messages

## Design Patterns

### 1. **Dependency Injection**
Components receive their dependencies through constructors:
```typescript
const apiClient = new IdLookupApiClient(config);
const mcpServer = new McpServer(config, toolRegistry);
```

### 2. **Factory Pattern**
Tool handlers are created via factory functions:
```typescript
createHealthCheckHandler(apiClient)
```

### 3. **Registry Pattern**
Tools are registered and managed centrally:
```typescript
registry.register(TOOL_DEF, handler);
```

### 4. **Singleton Pattern**
Logger instance is shared across the application:
```typescript
export const logger = new Logger();
```

## Data Flow

```
1. Application Start
   ↓
2. Load & Validate Config
   ↓
3. Initialize API Client
   ↓
4. Register Tools
   ↓
5. Create MCP Server
   ↓
6. Setup Error Handlers
   ↓
7. Start Server (stdio transport)
   ↓
8. Handle MCP Requests
   - ListTools → Return tool definitions
   - CallTool → Execute tool handler
```

## Error Handling Strategy

### Levels of Error Handling

1. **API Level**: Axios interceptors catch HTTP errors
2. **Tool Level**: Each handler has try-catch with error responses
3. **Server Level**: Request handlers catch tool execution errors
4. **Application Level**: Global error handlers for uncaught exceptions

### Error Types

- `McpServerError`: Base error class
- `ApiError`: API communication failures
- `ConfigurationError`: Configuration validation failures

## Configuration

### Environment Variables

- `ID_LOOKUP_API_URL`: Base URL for the API (default: `http://localhost:8080`)
- `MCP_SERVER_NAME`: Server name (default: `id-lookup-mcp-server`)
- `MCP_SERVER_VERSION`: Server version (default: `1.0.0`)
- `LOG_LEVEL`: Logging level - `debug` or `info` (default: `info`)

## Testing Strategy

### Unit Testing (Future)
- Test individual components in isolation
- Mock dependencies (API client, logger)
- Test error conditions

### Integration Testing (Future)
- Test tool handlers with mock API
- Test server request handling
- Test configuration validation

## Best Practices Implemented

1. **Type Safety**: Full TypeScript coverage with strict mode
2. **Separation of Concerns**: Each module has a single responsibility
3. **DRY Principle**: Reusable utilities and factories
4. **Error Handling**: Comprehensive error handling at all levels
5. **Logging**: Structured logging for debugging
6. **Documentation**: JSDoc comments on all public APIs
7. **Immutability**: Readonly properties where appropriate
8. **Interface Segregation**: Small, focused interfaces

## Extensibility

### Adding a New Tool

1. Define the tool schema in `tools/definitions.ts`:
```typescript
export const NEW_TOOL: Tool = {
  name: "new_tool",
  description: "Description",
  inputSchema: { /* ... */ }
};
```

2. Create the handler factory:
```typescript
export function createNewToolHandler(apiClient: IApiClient) {
  return async (args: NewToolArgs): Promise<ToolResponse> => {
    // Implementation
  };
}
```

3. Register in `index.ts`:
```typescript
registry.register(NEW_TOOL, createNewToolHandler(apiClient));
```

### Adding a New API Endpoint

1. Add method signature to `IApiClient` interface
2. Implement in `IdLookupApiClient` class
3. Add corresponding types to `types/index.ts`

## Performance Considerations

- **Lazy Initialization**: Components initialized only when needed
- **Connection Pooling**: Axios reuses HTTP connections
- **Timeout Configuration**: Prevents hanging requests
- **Efficient Logging**: Log levels prevent excessive output

## Security Considerations

- **Input Validation**: JSON Schema validation via MCP
- **Error Messages**: Sanitized error messages to clients
- **Timeout Protection**: Request timeouts prevent DoS
- **Type Safety**: Prevents runtime type errors

## Maintenance

### Code Quality
- Use ESLint for linting (future)
- Use Prettier for formatting (future)
- Run TypeScript in strict mode
- Regular dependency updates

### Monitoring
- Structured logging for debugging
- Error tracking with context
- Request/response logging in debug mode
