# Docker Deployment Guide

This guide explains how to build, run, and deploy the ID Lookup MCP Server using Docker.

## Quick Start

### Using Docker Compose (Recommended)

```bash
# Build and run in production mode
docker-compose up -d mcp-server

# Build and run in development mode with hot reload
docker-compose up -d mcp-server-dev

# View logs
docker-compose logs -f mcp-server

# Stop the service
docker-compose down
```

### Using Docker CLI

```bash
# Build the image
docker build -t id-lookup-mcp-server:latest .

# Run the container
docker run -d \
  --name id-lookup-mcp-server \
  -e ID_LOOKUP_API_URL=http://host.docker.internal:8080 \
  -e LOG_LEVEL=info \
  id-lookup-mcp-server:latest

# View logs
docker logs -f id-lookup-mcp-server

# Stop the container
docker stop id-lookup-mcp-server
docker rm id-lookup-mcp-server
```

## Docker Images

The Dockerfile uses a multi-stage build to create optimized images:

### Production Image
- **Base**: `node:18-alpine`
- **Size**: ~150MB
- **Features**:
  - Production dependencies only
  - Compiled TypeScript (no source files)
  - Non-root user for security
  - Health checks enabled

### Development Image
- **Base**: `node:18-alpine`
- **Features**:
  - All dependencies (including dev)
  - Source code mounted as volumes
  - Hot reload with ts-node
  - Debug logging enabled

## Configuration

### Environment Variables

Configure the server using environment variables:

| Variable | Default | Description |
|----------|---------|-------------|
| `ID_LOOKUP_API_URL` | `http://localhost:8080` | Base URL for the ID Lookup API |
| `LOG_LEVEL` | `info` | Logging level (debug, info, warn, error) |
| `MCP_SERVER_NAME` | `id-lookup-mcp-server` | Server name for MCP |
| `MCP_SERVER_VERSION` | `1.0.0` | Server version |
| `NODE_ENV` | `production` | Node environment |

### Using .env File

Create a `.env` file in the `mcp-ts` directory:

```bash
ID_LOOKUP_API_URL=http://host.docker.internal:8080
LOG_LEVEL=debug
MCP_SERVER_NAME=id-lookup-mcp-server
MCP_SERVER_VERSION=1.0.0
```

Then run with docker-compose:

```bash
docker-compose up -d
```

## Networking

### Connecting to Host Services

To connect to services running on your host machine (e.g., the ID Lookup API):

**On Mac/Windows:**
```bash
ID_LOOKUP_API_URL=http://host.docker.internal:8080
```

**On Linux:**
```bash
ID_LOOKUP_API_URL=http://172.17.0.1:8080
# Or use --network host
docker run --network host ...
```

### Custom Networks

The docker-compose.yml creates a bridge network named `id-lookup-network`. To connect other containers:

```bash
docker run --network id-lookup-network ...
```

## Building Images

### Production Build

```bash
# Build production image
docker build -t id-lookup-mcp-server:latest .

# Build with specific tag
docker build -t id-lookup-mcp-server:1.0.0 .

# Build with build arguments
docker build \
  --build-arg NODE_VERSION=18 \
  -t id-lookup-mcp-server:latest .
```

### Development Build

```bash
# Build development image
docker build --target builder -t id-lookup-mcp-server:dev .
```

### Multi-platform Builds

```bash
# Build for multiple platforms
docker buildx build \
  --platform linux/amd64,linux/arm64 \
  -t id-lookup-mcp-server:latest \
  --push .
```

## Running Containers

### Production Mode

```bash
docker run -d \
  --name id-lookup-mcp-server \
  --restart unless-stopped \
  -e ID_LOOKUP_API_URL=http://host.docker.internal:8080 \
  -e LOG_LEVEL=info \
  --memory="512m" \
  --cpus="1" \
  id-lookup-mcp-server:latest
```

### Development Mode

```bash
docker run -it \
  --name id-lookup-mcp-server-dev \
  -e ID_LOOKUP_API_URL=http://host.docker.internal:8080 \
  -e LOG_LEVEL=debug \
  -v $(pwd)/src:/app/src:ro \
  -v $(pwd)/tests:/app/tests:ro \
  id-lookup-mcp-server:dev \
  npm run dev
```

### Interactive Shell

```bash
# Access running container
docker exec -it id-lookup-mcp-server sh

# Run a new container with shell
docker run -it --rm id-lookup-mcp-server:latest sh
```

## Health Checks

The container includes a health check that runs every 30 seconds:

```bash
# Check container health
docker inspect --format='{{.State.Health.Status}}' id-lookup-mcp-server

# View health check logs
docker inspect --format='{{json .State.Health}}' id-lookup-mcp-server | jq
```

## Logging

### View Logs

```bash
# Follow logs
docker logs -f id-lookup-mcp-server

# View last 100 lines
docker logs --tail 100 id-lookup-mcp-server

# View logs with timestamps
docker logs -t id-lookup-mcp-server
```

### Log Configuration

Logs are configured in docker-compose.yml:
- **Driver**: json-file
- **Max size**: 10MB per file
- **Max files**: 3 files

## Resource Management

### Resource Limits

Set resource limits to prevent container from consuming too many resources:

```bash
docker run -d \
  --name id-lookup-mcp-server \
  --memory="512m" \
  --memory-swap="1g" \
  --cpus="1" \
  --pids-limit=100 \
  id-lookup-mcp-server:latest
```

### Monitoring Resources

```bash
# View resource usage
docker stats id-lookup-mcp-server

# View detailed container info
docker inspect id-lookup-mcp-server
```

## Troubleshooting

### Container Won't Start

```bash
# Check logs
docker logs id-lookup-mcp-server

# Check container status
docker ps -a | grep id-lookup-mcp-server

# Inspect container
docker inspect id-lookup-mcp-server
```

### Connection Issues

```bash
# Test network connectivity from container
docker exec id-lookup-mcp-server wget -O- http://host.docker.internal:8080/api/v1/health/db

# Check container network
docker inspect id-lookup-mcp-server | jq '.[0].NetworkSettings'
```

### Build Issues

```bash
# Clean build cache
docker builder prune

# Build without cache
docker build --no-cache -t id-lookup-mcp-server:latest .

# Check build logs
docker build -t id-lookup-mcp-server:latest . 2>&1 | tee build.log
```

### Permission Issues

The container runs as a non-root user (nodejs:1001). If you encounter permission issues:

```bash
# Run as root (not recommended for production)
docker run --user root ...

# Check file permissions
docker exec id-lookup-mcp-server ls -la /app
```

## Security Best Practices

1. **Non-root User**: Container runs as `nodejs` user (UID 1001)
2. **Minimal Base Image**: Uses Alpine Linux for smaller attack surface
3. **Production Dependencies**: Only production dependencies in final image
4. **No Secrets in Image**: Use environment variables or secrets management
5. **Regular Updates**: Keep base image and dependencies updated

### Scanning for Vulnerabilities

```bash
# Scan image with Docker Scout
docker scout cves id-lookup-mcp-server:latest

# Scan with Trivy
trivy image id-lookup-mcp-server:latest

# Scan with Snyk
snyk container test id-lookup-mcp-server:latest
```

## CI/CD Integration

### GitHub Actions Example

```yaml
name: Build and Push Docker Image

on:
  push:
    branches: [main]
    tags: ['v*']

jobs:
  build:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Set up Docker Buildx
        uses: docker/setup-buildx-action@v2
      
      - name: Login to Docker Hub
        uses: docker/login-action@v2
        with:
          username: ${{ secrets.DOCKER_USERNAME }}
          password: ${{ secrets.DOCKER_PASSWORD }}
      
      - name: Build and push
        uses: docker/build-push-action@v4
        with:
          context: ./mcp-ts
          push: true
          tags: |
            myorg/id-lookup-mcp-server:latest
            myorg/id-lookup-mcp-server:${{ github.sha }}
```

## Production Deployment

### Docker Swarm

```bash
# Initialize swarm
docker swarm init

# Deploy stack
docker stack deploy -c docker-compose.yml id-lookup

# Scale service
docker service scale id-lookup_mcp-server=3

# View services
docker service ls
```

### Kubernetes

Create a deployment:

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: id-lookup-mcp-server
spec:
  replicas: 3
  selector:
    matchLabels:
      app: id-lookup-mcp-server
  template:
    metadata:
      labels:
        app: id-lookup-mcp-server
    spec:
      containers:
      - name: mcp-server
        image: id-lookup-mcp-server:latest
        env:
        - name: ID_LOOKUP_API_URL
          value: "http://id-lookup-api:8080"
        - name: LOG_LEVEL
          value: "info"
        resources:
          limits:
            memory: "512Mi"
            cpu: "1000m"
          requests:
            memory: "256Mi"
            cpu: "500m"
```

## Maintenance

### Updating the Container

```bash
# Pull latest changes
git pull

# Rebuild image
docker-compose build mcp-server

# Restart with new image
docker-compose up -d mcp-server
```

### Cleaning Up

```bash
# Remove stopped containers
docker container prune

# Remove unused images
docker image prune

# Remove all unused resources
docker system prune -a

# Remove specific image
docker rmi id-lookup-mcp-server:latest
```

## Additional Resources

- [Docker Documentation](https://docs.docker.com/)
- [Docker Compose Documentation](https://docs.docker.com/compose/)
- [Best Practices for Writing Dockerfiles](https://docs.docker.com/develop/develop-images/dockerfile_best-practices/)
- [Node.js Docker Best Practices](https://github.com/nodejs/docker-node/blob/main/docs/BestPractices.md)
