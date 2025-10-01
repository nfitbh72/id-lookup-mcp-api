# Claude Desktop Configuration

To use this MCP server with Claude Desktop, add the following configuration to your Claude Desktop config file.

## Configuration File Location

- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`

## Configuration

Add this to your `claude_desktop_config.json`:

```json
{
  "mcpServers": {
    "id-lookup-mcp-ts": {
      "command": "/absolute/path/to/id-lookup-api/scripts/start-mcp-ts.sh",
      "args": ["--api", "http://localhost:8080"]
    }
  }
}
```

### With Custom API URL

If your ID Lookup API is running on a different host/port:

```json
{
  "mcpServers": {
    "id-lookup-mcp-ts": {
      "command": "/absolute/path/to/id-lookup-api/scripts/start-mcp-ts.sh",
      "args": ["--api", "http://your-host:port"]
    }
  }
}
```

## Example Full Configuration

Replace `/Users/me/id-lookup-api` with your actual repository path:

```json
{
  "mcpServers": {
    "id-lookup-mcp-ts": {
      "command": "/Users/me/id-lookup-api/scripts/start-mcp-ts.sh",
      "args": []
    }
  }
}
```

## Available Tools

Once configured, Claude Desktop will have access to these tools:

1. **health_db** - Check database connectivity
2. **lookup_by_member_id** - Lookup member information by member ID
3. **lookup_by_person_id** - Lookup member information by person ID
4. **lookup_by_cognito_id** - Lookup member information by Cognito ID

## Testing the Configuration

1. Save the configuration file
2. Restart Claude Desktop
3. In a new conversation, ask Claude to use one of the tools, e.g.:
   - "Can you check the health of the ID lookup database?"
   - "Look up member with member_id 12345"

## Troubleshooting

### Server Not Starting

Check the Claude Desktop logs:
- **macOS**: `~/Library/Logs/Claude/mcp*.log`

### Build Issues

If the server fails to start, manually build it first:

```bash
cd /path/to/id-lookup-api/mcp-ts
npm install
npm run build
```

### API Connection Issues

Ensure the ID Lookup API is running:

```bash
# Check if API is accessible
curl http://localhost:8080/api/v1/health/db
```

If the API is running in Docker, make sure the port is properly exposed.
