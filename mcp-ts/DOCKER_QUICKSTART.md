# Docker Quick Start Guide

Get the ID Lookup MCP Server running with Docker in under 5 minutes.

## Prerequisites

- Docker installed and running
- Docker Compose (optional, but recommended)

## Quick Start

### Option 1: Using Docker Compose (Recommended)

```bash
# 1. Build and start the server
docker-compose up -d mcp-server

# 2. View logs
docker-compose logs -f mcp-server

# 3. Stop the server
docker-compose down
```

### Option 2: Using npm Scripts

```bash
# 1. Build the Docker image
npm run docker:build

# 2. Start the server
npm run docker:run

# 3. View logs
npm run docker:logs

# 4. Stop the server
npm run docker:stop
```

### Option 3: Using the Helper Script

```bash
# 1. Build the image
./docker.sh build

# 2. Start the server
./docker.sh start

# 3. View logs
./docker.sh logs-follow

# 4. Stop the server
./docker.sh stop
```

### Option 4: Using Docker CLI

```bash
# 1. Build the image
docker build -t id-lookup-mcp-server:latest .

# 2. Run the container
docker run -d \
  --name id-lookup-mcp-server \
  -e ID_LOOKUP_API_URL=http://host.docker.internal:8080 \
  id-lookup-mcp-server:latest

# 3. View logs
docker logs -f id-lookup-mcp-server

# 4. Stop the container
docker stop id-lookup-mcp-server
docker rm id-lookup-mcp-server
```

## Configuration

### Environment Variables

Create a `.env` file (copy from `env.example`):

```bash
cp env.example .env
```

Edit `.env` with your settings:

```bash
ID_LOOKUP_API_URL=http://host.docker.internal:8080
LOG_LEVEL=info
MCP_SERVER_NAME=id-lookup-mcp-server
MCP_SERVER_VERSION=1.0.0
```

### Connecting to Local API

**On Mac/Windows:**
```bash
ID_LOOKUP_API_URL=http://host.docker.internal:8080
```

**On Linux:**
```bash
ID_LOOKUP_API_URL=http://172.17.0.1:8080
```

## Development Mode

Run with hot reload for development:

```bash
# Using docker-compose
docker-compose up -d mcp-server-dev

# Using npm
npm run docker:run:dev

# Using helper script
./docker.sh start-dev
```

## Common Commands

### View Container Status
```bash
docker ps -f name=id-lookup-mcp-server
```

### View Logs
```bash
# Last 100 lines
docker logs --tail 100 id-lookup-mcp-server

# Follow logs
docker logs -f id-lookup-mcp-server

# With timestamps
docker logs -t id-lookup-mcp-server
```

### Access Container Shell
```bash
docker exec -it id-lookup-mcp-server sh
```

### Check Health
```bash
docker inspect --format='{{.State.Health.Status}}' id-lookup-mcp-server
```

### View Resource Usage
```bash
docker stats id-lookup-mcp-server
```

## Troubleshooting

### Container Won't Start

```bash
# Check logs
docker logs id-lookup-mcp-server

# Check if port is in use
docker ps -a

# Rebuild without cache
docker build --no-cache -t id-lookup-mcp-server:latest .
```

### Can't Connect to API

```bash
# Test connectivity from container
docker exec id-lookup-mcp-server wget -O- http://host.docker.internal:8080/api/v1/health/db

# Check environment variables
docker inspect id-lookup-mcp-server | grep -A 10 Env
```

### Clean Up

```bash
# Remove container and image
./docker.sh clean

# Remove everything (containers, images, volumes)
./docker.sh clean-all

# Or manually
docker stop id-lookup-mcp-server
docker rm id-lookup-mcp-server
docker rmi id-lookup-mcp-server:latest
```

## Next Steps

- Read [DOCKER.md](./DOCKER.md) for comprehensive documentation
- See [README.md](./README.md) for general usage
- Check [ARCHITECTURE.md](./ARCHITECTURE.md) for architecture details

## Support

For issues or questions:
1. Check the logs: `docker logs id-lookup-mcp-server`
2. Review [DOCKER.md](./DOCKER.md) troubleshooting section
3. Verify API connectivity
4. Check Docker and Docker Compose versions
