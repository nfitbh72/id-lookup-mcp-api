# Claude Desktop Configuration for Docker

This guide shows how to configure Claude Desktop to connect to the Dockerized MCP server.

## Overview

Claude Desktop can connect to the MCP server running in Docker using the startup script that manages the Docker container lifecycle.

## Configuration File Location

- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`
- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`
- **Linux**: `~/.config/Claude/claude_desktop_config.json`

## Recommended Configuration (Using Docker Script)

### Option 1: Using the Docker Startup Script (Recommended)

This approach uses the dedicated Docker startup script that handles container lifecycle:

```json
{
  "mcpServers": {
    "id-lookup-mcp-ts-docker": {
      "command": "/absolute/path/to/id-lookup-api/scripts/start-mcp-ts-docker.sh",
      "args": []
    }
  }
}
```

**Example with actual path:**
```json
{
  "mcpServers": {
    "id-lookup-mcp-ts-docker": {
      "command": "/Users/me/id-lookup-api/scripts/start-mcp-ts-docker.sh",
      "args": []
    }
  }
}
```

### Option 2: With Custom API URL

If your ID Lookup API is running on a different host/port:

```json
{
  "mcpServers": {
    "id-lookup-mcp-ts-docker": {
      "command": "/Users/me/id-lookup-api/scripts/start-mcp-ts-docker.sh",
      "args": ["--api", "http://localhost:8080"]
    }
  }
}
```

### Option 3: Development Mode with Debug Logging

For development with hot reload and debug logging:

```json
{
  "mcpServers": {
    "id-lookup-mcp-ts-docker-dev": {
      "command": "/Users/me/id-lookup-api/scripts/start-mcp-ts-docker.sh",
      "args": ["--dev", "--log-level", "debug"]
    }
  }
}
```

### Option 4: Foreground Mode (See Logs in Claude Desktop)

To see container logs directly in Claude Desktop logs:

```json
{
  "mcpServers": {
    "id-lookup-mcp-ts-docker": {
      "command": "/Users/me/id-lookup-api/scripts/start-mcp-ts-docker.sh",
      "args": ["--foreground"]
    }
  }
}
```

## Alternative Configurations

### Using Docker Compose Directly

```json
{
  "mcpServers": {
    "id-lookup-mcp-ts-docker": {
      "command": "docker",
      "args": [
        "run",
        "--rm",
        "-i",
        "--name", "id-lookup-mcp-server-claude",
        "-e", "ID_LOOKUP_API_URL=http://host.docker.internal:8080",
        "-e", "LOG_LEVEL=info",
        "id-lookup-mcp-server:latest"
      ]
    }
  }
}
```

**Note**: This requires the image to be built first with `docker build -t id-lookup-mcp-server:latest .`

### Using docker-compose exec (If Container is Already Running)

```json
{
  "mcpServers": {
    "id-lookup-mcp-ts-docker": {
      "command": "docker",
      "args": [
        "exec",
        "-i",
        "id-lookup-mcp-server",
        "node",
        "dist/index.js"
      ]
    }
  }
}
```

**Note**: Requires the container to be running: `docker-compose up -d mcp-server`

## Full Configuration Examples

### Single Server (Docker)

```json
{
  "mcpServers": {
    "id-lookup-mcp-ts-docker": {
      "command": "/Users/me/id-lookup-api/scripts/start-mcp-ts-docker.sh",
      "args": ["--api", "http://localhost:8080"]
    }
  }
}
```

### Multiple Servers (Docker + Local)

```json
{
  "mcpServers": {
    "id-lookup-mcp-ts-docker": {
      "command": "/Users/me/id-lookup-api/scripts/start-mcp-ts-docker.sh",
      "args": ["--api", "http://localhost:8080"]
    },
    "id-lookup-mcp-ts-local": {
      "command": "/Users/me/id-lookup-api/scripts/start-mcp-ts.sh",
      "args": ["--api", "http://localhost:8080"]
    }
  }
}
```

### Production + Development Environments

```json
{
  "mcpServers": {
    "id-lookup-prod": {
      "command": "/Users/me/id-lookup-api/scripts/start-mcp-ts-docker.sh",
      "args": ["--api", "http://production-api:8080"]
    },
    "id-lookup-dev": {
      "command": "/Users/me/id-lookup-api/scripts/start-mcp-ts-docker.sh",
      "args": ["--dev", "--api", "http://localhost:8080"]
    }
  }
}
```

## Available Tools

Once configured, Claude Desktop will have access to these tools:

1. **health_db** - Check database connectivity via the health endpoint
2. **lookup_by_member_id** - Lookup member information by member ID
3. **lookup_by_person_id** - Lookup member information by person ID
4. **lookup_by_cognito_id** - Lookup member information by Cognito ID

## Setup Steps

### 1. Build the Docker Image

Before configuring Claude Desktop, build the Docker image:

```bash
cd /Users/me/id-lookup-api/mcp-ts

# Option 1: Using make
make build

# Option 2: Using docker-compose
docker-compose build mcp-server

# Option 3: Using Docker CLI
docker build -t id-lookup-mcp-server:latest .
```

### 2. Test the Docker Container

Verify the container works before connecting Claude Desktop:

```bash
# Start the container
make run

# Check status
make status

# View logs
make logs

# Test health
make health

# Stop
make stop
```

### 3. Make Script Executable

Ensure the startup script is executable:

```bash
chmod +x /Users/me/id-lookup-api/scripts/start-mcp-ts-docker.sh
```

### 4. Update Claude Desktop Config

Edit your Claude Desktop configuration file:

```bash
# macOS
code ~/Library/Application\ Support/Claude/claude_desktop_config.json

# Or use any text editor
vim ~/Library/Application\ Support/Claude/claude_desktop_config.json
```

Add the configuration (see examples above).

### 5. Restart Claude Desktop

1. Quit Claude Desktop completely
2. Start Claude Desktop again
3. Wait for the MCP server to initialize

### 6. Test the Connection

In a new Claude Desktop conversation, try:

```
Can you check the health of the ID lookup database?
```

or

```
Look up member with member_id 12345
```

## Environment Variables

The Docker container uses these environment variables (configured in the startup script):

| Variable | Default | Description |
|----------|---------|-------------|
| `ID_LOOKUP_API_URL` | `http://host.docker.internal:8080` | API base URL |
| `LOG_LEVEL` | `info` | Log level (debug, info, warn, error) |
| `MCP_SERVER_NAME` | `id-lookup-mcp-server` | Server name |
| `MCP_SERVER_VERSION` | `1.0.0` | Server version |
| `NODE_ENV` | `production` | Node environment |

## Troubleshooting

### Server Not Starting

**Check Claude Desktop logs:**
```bash
# macOS
tail -f ~/Library/Logs/Claude/mcp*.log

# Look for error messages related to id-lookup-mcp-ts-docker
```

**Check if Docker is running:**
```bash
docker info
```

**Check if image exists:**
```bash
docker images id-lookup-mcp-server
```

**Build image if missing:**
```bash
cd /Users/me/id-lookup-api/mcp-ts
make build
```

### Container Won't Start

**Check container logs:**
```bash
docker logs id-lookup-mcp-server
```

**Check if port is available:**
```bash
docker ps -a | grep id-lookup-mcp-server
```

**Remove old containers:**
```bash
docker rm -f id-lookup-mcp-server
```

### API Connection Issues

**Test API connectivity from container:**
```bash
docker exec id-lookup-mcp-server wget -O- http://host.docker.internal:8080/api/v1/health/db
```

**On Linux, use different host:**
```json
{
  "mcpServers": {
    "id-lookup-mcp-ts-docker": {
      "command": "/home/user/id-lookup-api/scripts/start-mcp-ts-docker.sh",
      "args": ["--api", "http://172.17.0.1:8080"]
    }
  }
}
```

### Permission Issues

**Make script executable:**
```bash
chmod +x /Users/me/id-lookup-api/scripts/start-mcp-ts-docker.sh
```

**Check script path:**
```bash
ls -la /Users/me/id-lookup-api/scripts/start-mcp-ts-docker.sh
```

### View Real-time Logs

**In a separate terminal:**
```bash
# Follow container logs
docker logs -f id-lookup-mcp-server

# Or using make
cd /Users/me/id-lookup-api/mcp-ts
make logs
```

### Debug Mode

**Enable debug logging:**
```json
{
  "mcpServers": {
    "id-lookup-mcp-ts-docker": {
      "command": "/Users/me/id-lookup-api/scripts/start-mcp-ts-docker.sh",
      "args": ["--log-level", "debug", "--foreground"]
    }
  }
}
```

### Clean Start

**Remove everything and start fresh:**
```bash
cd /Users/me/id-lookup-api/mcp-ts

# Stop and remove containers
make clean

# Rebuild
make build

# Test manually
make run
make logs
make stop
```

## Advanced Configuration

### Using Environment File

Create a `.env` file in `mcp-ts/`:

```bash
ID_LOOKUP_API_URL=http://host.docker.internal:8080
LOG_LEVEL=info
MCP_SERVER_NAME=id-lookup-mcp-server
MCP_SERVER_VERSION=1.0.0
```

The Docker setup will automatically load this file.

### Custom Network

If your API is in a Docker network:

```bash
# Create network
docker network create id-lookup-network

# Start API in network
docker run -d --name id-lookup-api --network id-lookup-network your-api-image

# Update docker-compose.yml to use same network
```

### Resource Limits

The Docker container has resource limits configured in `docker-compose.yml`:
- CPU: 1 core (limit)
- Memory: 512MB (limit)

Adjust these in `docker-compose.yml` if needed.

## Comparison: Docker vs Local

| Aspect | Docker | Local |
|--------|--------|-------|
| **Setup** | Build image once | npm install + build |
| **Isolation** | Fully isolated | Uses host Node.js |
| **Updates** | Rebuild image | npm install |
| **Debugging** | View container logs | Direct stdout |
| **Resources** | Controlled limits | Uses host resources |
| **Portability** | Highly portable | Requires Node.js 18+ |

## Recommended Setup

For most users, use the **Docker startup script** approach:

```json
{
  "mcpServers": {
    "id-lookup-mcp-ts": {
      "command": "/Users/me/id-lookup-api/scripts/start-mcp-ts-docker.sh",
      "args": []
    }
  }
}
```

This provides:
- ✅ Automatic container management
- ✅ Proper cleanup on exit
- ✅ Easy configuration via args
- ✅ Consistent environment
- ✅ Resource isolation

## Next Steps

1. ✅ Build Docker image: `make build`
2. ✅ Test container: `make run && make logs`
3. ✅ Update Claude Desktop config
4. ✅ Restart Claude Desktop
5. ✅ Test tools in conversation

For more information:
- [Docker Quick Start](./DOCKER_QUICKSTART.md)
- [Docker Documentation](./DOCKER.md)
- [Docker Testing](./DOCKER_TESTING.md)
