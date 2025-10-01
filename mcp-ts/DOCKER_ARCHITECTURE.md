# Docker Architecture

This document describes the Docker architecture for the ID Lookup MCP Server.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         Docker Host                              │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              id-lookup-network (bridge)                 │    │
│  │                                                          │    │
│  │  ┌──────────────────────────────────────────────────┐  │    │
│  │  │   id-lookup-mcp-server (Production Container)    │  │    │
│  │  │                                                   │  │    │
│  │  │  ┌─────────────────────────────────────────┐    │  │    │
│  │  │  │  Node.js 18 (Alpine Linux)              │    │  │    │
│  │  │  │  User: nodejs (UID 1001)                │    │  │    │
│  │  │  │                                          │    │  │    │
│  │  │  │  ┌────────────────────────────────┐    │    │  │    │
│  │  │  │  │  MCP Server Application        │    │    │  │    │
│  │  │  │  │  - dist/index.js (compiled)    │    │    │  │    │
│  │  │  │  │  - Production dependencies     │    │    │  │    │
│  │  │  │  │  - Health check endpoint       │    │    │  │    │
│  │  │  │  └────────────────────────────────┘    │    │  │    │
│  │  │  │                                          │    │  │    │
│  │  │  │  Environment:                            │    │  │    │
│  │  │  │  - ID_LOOKUP_API_URL                    │    │  │    │
│  │  │  │  - LOG_LEVEL=info                       │    │  │    │
│  │  │  │  - NODE_ENV=production                  │    │  │    │
│  │  │  └─────────────────────────────────────────┘    │  │    │
│  │  │                                                   │  │    │
│  │  │  Resources:                                      │  │    │
│  │  │  - CPU: 1 core (limit)                          │  │    │
│  │  │  - Memory: 512MB (limit)                        │  │    │
│  │  │  - Size: ~170MB                                 │  │    │
│  │  └──────────────────────────────────────────────────┘  │    │
│  │                          │                              │    │
│  │                          │ HTTP                         │    │
│  │                          ▼                              │    │
│  └──────────────────────────────────────────────────────────┘    │
│                             │                                    │
│                             │ host.docker.internal               │
│                             ▼                                    │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │         ID Lookup API (Host or Container)                │   │
│  │         http://host.docker.internal:8080                 │   │
│  └──────────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────────┘
```

## Multi-Stage Build Process

```
┌─────────────────────────────────────────────────────────────────┐
│                    Docker Build Process                          │
│                                                                  │
│  Stage 1: Builder                                               │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  FROM node:18-alpine AS builder                        │    │
│  │                                                          │    │
│  │  1. Copy package*.json                                  │    │
│  │  2. npm ci (install all dependencies)                   │    │
│  │  3. Copy source code                                    │    │
│  │  4. npm run build (compile TypeScript)                  │    │
│  │                                                          │    │
│  │  Output: dist/ directory with compiled JavaScript       │    │
│  └────────────────────────────────────────────────────────┘    │
│                          │                                      │
│                          │ Copy dist/                           │
│                          ▼                                      │
│  Stage 2: Production                                            │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  FROM node:18-alpine AS production                      │    │
│  │                                                          │    │
│  │  1. Copy package*.json                                  │    │
│  │  2. npm ci --only=production                            │    │
│  │  3. Copy dist/ from builder                             │    │
│  │  4. Create non-root user (nodejs:1001)                  │    │
│  │  5. Set ownership and permissions                       │    │
│  │  6. Configure health check                              │    │
│  │                                                          │    │
│  │  Output: Optimized production image (~170MB)            │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

## Development vs Production

### Production Container

```
┌─────────────────────────────────────┐
│   Production Container              │
│                                     │
│   Base: node:18-alpine              │
│   Size: ~170MB                      │
│   User: nodejs (1001)               │
│                                     │
│   Contents:                         │
│   ├── dist/                         │
│   │   └── *.js (compiled)           │
│   ├── node_modules/                 │
│   │   └── (production only)         │
│   └── package.json                  │
│                                     │
│   Features:                         │
│   ✓ Minimal size                    │
│   ✓ Production dependencies         │
│   ✓ Non-root user                   │
│   ✓ Health checks                   │
│   ✓ Resource limits                 │
└─────────────────────────────────────┘
```

### Development Container

```
┌─────────────────────────────────────┐
│   Development Container             │
│                                     │
│   Base: node:18-alpine              │
│   Size: ~200MB                      │
│   User: nodejs (1001)               │
│                                     │
│   Contents:                         │
│   ├── src/ (mounted volume)         │
│   │   └── *.ts (source)             │
│   ├── tests/ (mounted volume)       │
│   │   └── *.test.ts                 │
│   ├── node_modules/                 │
│   │   └── (all dependencies)        │
│   └── package.json                  │
│                                     │
│   Features:                         │
│   ✓ Hot reload                      │
│   ✓ All dependencies                │
│   ✓ Source maps                     │
│   ✓ Debug logging                   │
│   ✓ Volume mounts                   │
└─────────────────────────────────────┘
```

## Network Architecture

### Bridge Network (Default)

```
┌─────────────────────────────────────────────────────────────────┐
│                         Docker Host                              │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              id-lookup-network (bridge)                   │   │
│  │              Subnet: 172.18.0.0/16                        │   │
│  │                                                            │   │
│  │  ┌──────────────────────┐    ┌──────────────────────┐   │   │
│  │  │  MCP Server          │    │  Other Services      │   │   │
│  │  │  172.18.0.2          │◄──►│  172.18.0.3          │   │   │
│  │  └──────────────────────┘    └──────────────────────┘   │   │
│  │            │                                              │   │
│  │            │ host.docker.internal                         │   │
│  │            ▼                                              │   │
│  └──────────────────────────────────────────────────────────┘   │
│               │                                                  │
│               │                                                  │
│  ┌────────────▼──────────────────────────────────────────────┐  │
│  │  Host Network                                             │  │
│  │  - ID Lookup API: localhost:8080                          │  │
│  │  - Other services                                         │  │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

### Host Network (Linux)

```
┌─────────────────────────────────────────────────────────────────┐
│                         Docker Host (Linux)                      │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  MCP Server Container (--network host)                    │   │
│  │  - Shares host network namespace                          │   │
│  │  - Direct access to localhost:8080                        │   │
│  │  - No network isolation                                   │   │
│  └──────────────────────────────────────────────────────────┘   │
│                             │                                    │
│  ┌──────────────────────────▼──────────────────────────────┐   │
│  │  Host Network                                             │   │
│  │  - ID Lookup API: localhost:8080                          │   │
│  │  - MCP Server: direct access                              │   │
│  └───────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

## Data Flow

### Request Flow

```
┌──────────┐     ┌─────────────────┐     ┌──────────────┐
│  Client  │────►│  MCP Server     │────►│  ID Lookup   │
│  (MCP)   │     │  (Container)    │     │  API         │
└──────────┘     └─────────────────┘     └──────────────┘
     │                    │                      │
     │  1. Tool Request   │                      │
     ├───────────────────►│                      │
     │                    │  2. HTTP Request     │
     │                    ├─────────────────────►│
     │                    │                      │
     │                    │  3. JSON Response    │
     │                    │◄─────────────────────┤
     │  4. Tool Response  │                      │
     │◄───────────────────┤                      │
     │                    │                      │
```

### Logging Flow

```
┌─────────────────┐
│  MCP Server     │
│  (Container)    │
└────────┬────────┘
         │
         │ stderr (structured logs)
         ▼
┌─────────────────┐
│  Docker Logging │
│  Driver         │
└────────┬────────┘
         │
         │ json-file (max 10MB × 3)
         ▼
┌─────────────────┐
│  Log Files      │
│  /var/lib/      │
│  docker/        │
│  containers/    │
└─────────────────┘
```

## Security Architecture

### Container Security Layers

```
┌─────────────────────────────────────────────────────────────────┐
│  Security Layer 1: Base Image                                   │
│  ✓ Alpine Linux (minimal attack surface)                        │
│  ✓ Official Node.js image                                       │
│  ✓ Regular security updates                                     │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Security Layer 2: User Isolation                               │
│  ✓ Non-root user (nodejs:1001)                                  │
│  ✓ Limited file system access                                   │
│  ✓ No sudo/su capabilities                                      │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Security Layer 3: Resource Limits                              │
│  ✓ CPU limits (1 core)                                          │
│  ✓ Memory limits (512MB)                                        │
│  ✓ PID limits                                                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Security Layer 4: Network Isolation                            │
│  ✓ Bridge network (isolated)                                    │
│  ✓ No exposed ports                                             │
│  ✓ Controlled external access                                   │
└─────────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────┐
│  Security Layer 5: Secrets Management                           │
│  ✓ Environment variables                                        │
│  ✓ No hardcoded secrets                                         │
│  ✓ Docker secrets support                                       │
└─────────────────────────────────────────────────────────────────┘
```

## Health Check Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│  Docker Engine                                                   │
│                                                                  │
│  Every 30 seconds:                                              │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Health Check Command                                   │    │
│  │  node -e "console.log('healthy')"                       │    │
│  └────────────────┬───────────────────────────────────────┘    │
│                   │                                             │
│                   ▼                                             │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Health Status                                          │    │
│  │  - starting (first 5s)                                  │    │
│  │  - healthy (check passed)                               │    │
│  │  - unhealthy (3 consecutive failures)                   │    │
│  └────────────────────────────────────────────────────────┘    │
│                   │                                             │
│                   ▼                                             │
│  ┌────────────────────────────────────────────────────────┐    │
│  │  Actions                                                │    │
│  │  - Log health status                                    │    │
│  │  - Trigger restart (if configured)                      │    │
│  │  - Alert monitoring systems                             │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

## Volume Architecture (Development)

```
┌─────────────────────────────────────────────────────────────────┐
│  Host File System                                               │
│                                                                  │
│  /Users/me/id-lookup-api/mcp-ts/                               │
│  ├── src/                                                       │
│  │   ├── index.ts                                              │
│  │   ├── api/                                                  │
│  │   └── ...                                                   │
│  └── tests/                                                     │
│      └── ...                                                    │
└──────────────────────────┬──────────────────────────────────────┘
                           │
                           │ Volume Mount (read-only)
                           ▼
┌─────────────────────────────────────────────────────────────────┐
│  Container File System                                          │
│                                                                  │
│  /app/                                                          │
│  ├── src/ ──────────────► (mounted from host)                  │
│  ├── tests/ ────────────► (mounted from host)                  │
│  ├── node_modules/                                              │
│  ├── dist/                                                      │
│  └── package.json                                               │
│                                                                  │
│  ts-node watches src/ for changes                              │
│  Auto-recompiles and restarts on changes                       │
└─────────────────────────────────────────────────────────────────┘
```

## Deployment Architectures

### Single Container (Development/Testing)

```
┌──────────────────────┐
│  Docker Host         │
│                      │
│  ┌────────────────┐ │
│  │  MCP Server    │ │
│  │  Container     │ │
│  └────────────────┘ │
└──────────────────────┘
```

### Docker Compose (Local/Staging)

```
┌────────────────────────────────────────┐
│  Docker Compose Stack                  │
│                                        │
│  ┌──────────────┐  ┌──────────────┐  │
│  │  MCP Server  │  │  ID Lookup   │  │
│  │  Container   │──│  API         │  │
│  └──────────────┘  └──────────────┘  │
│                                        │
│  ┌──────────────┐                     │
│  │  Database    │                     │
│  │  (Optional)  │                     │
│  └──────────────┘                     │
└────────────────────────────────────────┘
```

### Docker Swarm (Production)

```
┌─────────────────────────────────────────────────────────────┐
│  Docker Swarm Cluster                                       │
│                                                             │
│  Manager Node                                               │
│  ┌────────────────┐                                        │
│  │  Swarm Manager │                                        │
│  └────────────────┘                                        │
│                                                             │
│  Worker Nodes                                               │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐    │
│  │  MCP Server  │  │  MCP Server  │  │  MCP Server  │    │
│  │  Replica 1   │  │  Replica 2   │  │  Replica 3   │    │
│  └──────────────┘  └──────────────┘  └──────────────┘    │
│                                                             │
│  ┌────────────────────────────────────────────────────┐   │
│  │  Load Balancer (Ingress Network)                   │   │
│  └────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

### Kubernetes (Enterprise)

```
┌─────────────────────────────────────────────────────────────┐
│  Kubernetes Cluster                                         │
│                                                             │
│  Namespace: id-lookup                                       │
│                                                             │
│  ┌────────────────────────────────────────────────────┐   │
│  │  Deployment: mcp-server                            │   │
│  │  Replicas: 3                                       │   │
│  │                                                     │   │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐        │   │
│  │  │  Pod 1   │  │  Pod 2   │  │  Pod 3   │        │   │
│  │  │  MCP     │  │  MCP     │  │  MCP     │        │   │
│  │  │  Server  │  │  Server  │  │  Server  │        │   │
│  │  └──────────┘  └──────────┘  └──────────┘        │   │
│  └────────────────────────────────────────────────────┘   │
│                          │                                 │
│  ┌────────────────────────────────────────────────────┐   │
│  │  Service: mcp-server-service                       │   │
│  │  Type: ClusterIP                                   │   │
│  │  Load balancing across pods                        │   │
│  └────────────────────────────────────────────────────┘   │
│                          │                                 │
│  ┌────────────────────────────────────────────────────┐   │
│  │  ConfigMap: mcp-server-config                      │   │
│  │  - Environment variables                           │   │
│  │  - Configuration files                             │   │
│  └────────────────────────────────────────────────────┘   │
│                          │                                 │
│  ┌────────────────────────────────────────────────────┐   │
│  │  Secret: mcp-server-secrets                        │   │
│  │  - API keys                                        │   │
│  │  - Credentials                                     │   │
│  └────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Summary

The Docker architecture for the ID Lookup MCP Server is designed with:

- **Security**: Multi-layered security with non-root user, resource limits, and network isolation
- **Performance**: Optimized multi-stage builds, minimal base image, and efficient caching
- **Scalability**: Support for single container to Kubernetes deployments
- **Developer Experience**: Hot reload, volume mounts, and easy-to-use helper scripts
- **Production Ready**: Health checks, graceful shutdown, structured logging, and monitoring support
- **Flexibility**: Multiple deployment options from local development to enterprise Kubernetes

This architecture follows Docker and container best practices while maintaining simplicity and ease of use.
