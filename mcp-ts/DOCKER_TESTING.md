# Docker Testing Guide

This guide covers testing the Dockerized ID Lookup MCP Server.

## Quick Test

```bash
# Build and run
make quick-start

# Check status
make status

# View logs
make logs

# Stop
make stop
```

## Comprehensive Testing

### 1. Build Tests

#### Test Production Build
```bash
# Clean build
make build-no-cache

# Verify image exists
docker images id-lookup-mcp-server:latest

# Check image size (should be ~170MB)
docker images id-lookup-mcp-server:latest --format "{{.Size}}"

# Inspect image layers
docker history id-lookup-mcp-server:latest
```

#### Test Development Build
```bash
# Build dev image
make build-dev

# Verify dev image
docker images id-lookup-mcp-server:dev

# Check size difference
docker images id-lookup-mcp-server --format "table {{.Repository}}\t{{.Tag}}\t{{.Size}}"
```

### 2. Container Runtime Tests

#### Test Production Container
```bash
# Start container
make run

# Wait for startup
sleep 5

# Check if running
docker ps -f name=id-lookup-mcp-server

# Check health status
make health

# Expected: "healthy"
```

#### Test Development Container
```bash
# Start dev container
make run-dev

# Check logs for hot reload message
make logs-dev

# Verify volume mounts
docker inspect id-lookup-mcp-server-dev | grep -A 10 Mounts
```

### 3. Configuration Tests

#### Test Environment Variables
```bash
# Start with custom config
API_URL=http://localhost:8080 LOG_LEVEL=debug make run

# Verify environment
docker exec id-lookup-mcp-server env | grep -E "(ID_LOOKUP|LOG_LEVEL)"

# Expected output:
# ID_LOOKUP_API_URL=http://localhost:8080
# LOG_LEVEL=debug
```

#### Test .env File
```bash
# Create .env file
cat > .env << EOF
ID_LOOKUP_API_URL=http://test-api:8080
LOG_LEVEL=debug
MCP_SERVER_NAME=test-server
EOF

# Start with .env
docker-compose up -d mcp-server

# Verify
docker exec id-lookup-mcp-server env | grep ID_LOOKUP_API_URL
```

### 4. Networking Tests

#### Test Host Connectivity (Mac/Windows)
```bash
# Start container
make run

# Test connectivity to host
docker exec id-lookup-mcp-server wget -O- http://host.docker.internal:8080/api/v1/health/db

# Expected: JSON response from API
```

#### Test Host Connectivity (Linux)
```bash
# Start with host network
docker run --network host \
  -e ID_LOOKUP_API_URL=http://localhost:8080 \
  id-lookup-mcp-server:latest

# Or use bridge with host IP
docker run \
  -e ID_LOOKUP_API_URL=http://172.17.0.1:8080 \
  id-lookup-mcp-server:latest
```

#### Test Container-to-Container
```bash
# Start API container (example)
docker run -d --name id-lookup-api \
  --network id-lookup-network \
  your-api-image

# Start MCP server
docker run -d --name id-lookup-mcp-server \
  --network id-lookup-network \
  -e ID_LOOKUP_API_URL=http://id-lookup-api:8080 \
  id-lookup-mcp-server:latest

# Test connectivity
docker exec id-lookup-mcp-server wget -O- http://id-lookup-api:8080/api/v1/health/db
```

### 5. Resource Tests

#### Test Resource Limits
```bash
# Start with limits
docker run -d \
  --name test-mcp \
  --memory="256m" \
  --cpus="0.5" \
  id-lookup-mcp-server:latest

# Monitor resources
docker stats test-mcp --no-stream

# Verify limits are enforced
docker inspect test-mcp | grep -A 5 Memory
```

#### Test Under Load
```bash
# Start container
make run

# Generate load (example)
for i in {1..100}; do
  docker exec id-lookup-mcp-server node -e "console.log('test')" &
done

# Monitor
docker stats id-lookup-mcp-server

# Check if container remains healthy
make health
```

### 6. Security Tests

#### Test Non-Root User
```bash
# Check user
docker exec id-lookup-mcp-server whoami
# Expected: nodejs

docker exec id-lookup-mcp-server id
# Expected: uid=1001(nodejs) gid=1001(nodejs)
```

#### Test File Permissions
```bash
# Check ownership
docker exec id-lookup-mcp-server ls -la /app

# Try to write as nodejs user (should fail in read-only areas)
docker exec id-lookup-mcp-server touch /app/test.txt
# Expected: Permission denied (if configured correctly)
```

#### Test Vulnerability Scanning
```bash
# Scan with Trivy
trivy image id-lookup-mcp-server:latest

# Scan with Docker Scout
docker scout cves id-lookup-mcp-server:latest

# Scan with Snyk
snyk container test id-lookup-mcp-server:latest
```

### 7. Logging Tests

#### Test Log Output
```bash
# Start container
make run

# Generate logs
docker exec id-lookup-mcp-server node -e "console.error('Test log')"

# View logs
make logs-tail

# Verify JSON format (if configured)
docker logs id-lookup-mcp-server 2>&1 | tail -1 | jq .
```

#### Test Log Rotation
```bash
# Check log configuration
docker inspect id-lookup-mcp-server | grep -A 10 LogConfig

# Verify max size and max files
# Expected: max-size: 10m, max-file: 3
```

### 8. Health Check Tests

#### Test Health Check Endpoint
```bash
# Start container
make run

# Wait for health check
sleep 35

# Check health status
docker inspect --format='{{json .State.Health}}' id-lookup-mcp-server | jq

# Expected: Status: "healthy"
```

#### Test Health Check Failure
```bash
# Start container
make run

# Simulate failure (kill main process)
docker exec id-lookup-mcp-server pkill node

# Wait for health check
sleep 35

# Check status
docker inspect --format='{{.State.Health.Status}}' id-lookup-mcp-server
# Expected: "unhealthy" (after 3 failures)
```

### 9. Persistence Tests

#### Test Container Restart
```bash
# Start container
make run

# Get container ID
CONTAINER_ID=$(docker ps -q -f name=id-lookup-mcp-server)

# Restart container
docker restart $CONTAINER_ID

# Verify it comes back up
sleep 5
docker ps -f name=id-lookup-mcp-server

# Check logs for clean restart
make logs-tail
```

#### Test Data Persistence (if using volumes)
```bash
# Create test data
docker exec id-lookup-mcp-server sh -c "echo 'test' > /app/test.txt"

# Stop container
make stop

# Start again
make run

# Check if data persists (depends on volume configuration)
docker exec id-lookup-mcp-server cat /app/test.txt
```

### 10. Integration Tests

#### Test Full Workflow
```bash
# 1. Clean environment
make clean-all

# 2. Build fresh image
make build

# 3. Start container
make run

# 4. Wait for startup
sleep 5

# 5. Check health
make health

# 6. Test API connectivity (if API is running)
docker exec id-lookup-mcp-server wget -O- http://host.docker.internal:8080/api/v1/health/db

# 7. Check logs for errors
make logs-tail

# 8. Verify resource usage
make status

# 9. Clean up
make stop
```

#### Test Development Workflow
```bash
# 1. Start dev container
make run-dev

# 2. Make a code change
echo "// test change" >> src/index.ts

# 3. Watch logs for reload
make logs-dev
# Expected: See reload message

# 4. Verify change is reflected
# (depends on hot reload implementation)

# 5. Stop
make stop
```

### 11. Performance Tests

#### Test Startup Time
```bash
# Measure startup time
time docker run --rm id-lookup-mcp-server:latest node -e "console.log('started')"

# Expected: < 2 seconds
```

#### Test Image Build Time
```bash
# Clean build with timing
time make build-no-cache

# Expected: < 2 minutes (depends on network)
```

#### Test Memory Usage
```bash
# Start container
make run

# Wait for stabilization
sleep 30

# Check memory
docker stats id-lookup-mcp-server --no-stream --format "table {{.Name}}\t{{.MemUsage}}"

# Expected: < 100MB under normal load
```

### 12. Failure Recovery Tests

#### Test Crash Recovery
```bash
# Start with restart policy
docker run -d \
  --name test-mcp \
  --restart unless-stopped \
  id-lookup-mcp-server:latest

# Kill process
docker exec test-mcp pkill -9 node

# Wait for restart
sleep 5

# Verify it restarted
docker ps -f name=test-mcp

# Check restart count
docker inspect test-mcp | grep RestartCount
```

#### Test Network Failure
```bash
# Start container
make run

# Disconnect network
docker network disconnect id-lookup-network id-lookup-mcp-server

# Check logs for errors
make logs-tail

# Reconnect
docker network connect id-lookup-network id-lookup-mcp-server

# Verify recovery
make health
```

## Automated Test Script

Create a test script `test-docker.sh`:

```bash
#!/bin/bash
set -e

echo "=== Docker Testing Suite ==="

# Test 1: Build
echo "Test 1: Building image..."
make build-no-cache
echo "✓ Build successful"

# Test 2: Run
echo "Test 2: Starting container..."
make run
sleep 5
echo "✓ Container started"

# Test 3: Health
echo "Test 3: Checking health..."
HEALTH=$(docker inspect --format='{{.State.Health.Status}}' id-lookup-mcp-server 2>/dev/null || echo "no-healthcheck")
if [ "$HEALTH" = "healthy" ] || [ "$HEALTH" = "starting" ]; then
    echo "✓ Health check passed"
else
    echo "✗ Health check failed: $HEALTH"
    exit 1
fi

# Test 4: Logs
echo "Test 4: Checking logs..."
docker logs id-lookup-mcp-server 2>&1 | grep -q "MCP" && echo "✓ Logs look good" || echo "⚠ No MCP logs found"

# Test 5: Resources
echo "Test 5: Checking resources..."
docker stats id-lookup-mcp-server --no-stream
echo "✓ Resource check complete"

# Cleanup
echo "Cleaning up..."
make stop

echo "=== All tests passed ==="
```

## Troubleshooting Tests

### Debug Build Issues
```bash
# Build with verbose output
docker build --progress=plain -t id-lookup-mcp-server:latest .

# Check build context
docker build --no-cache -t id-lookup-mcp-server:latest . 2>&1 | grep "transferring context"
```

### Debug Runtime Issues
```bash
# Run with interactive shell
docker run -it --rm id-lookup-mcp-server:latest sh

# Check environment
docker exec id-lookup-mcp-server env

# Check processes
docker exec id-lookup-mcp-server ps aux

# Check network
docker exec id-lookup-mcp-server netstat -tlnp
```

### Debug Networking Issues
```bash
# Check container network
docker inspect id-lookup-mcp-server | grep -A 20 NetworkSettings

# Test DNS
docker exec id-lookup-mcp-server nslookup host.docker.internal

# Test connectivity
docker exec id-lookup-mcp-server ping -c 3 8.8.8.8
```

## CI/CD Testing

### GitHub Actions Test
```yaml
# .github/workflows/docker-test.yml
name: Docker Test

on: [push, pull_request]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      
      - name: Build image
        run: make build
      
      - name: Run tests
        run: make test
      
      - name: Start container
        run: make run
      
      - name: Check health
        run: |
          sleep 10
          docker inspect --format='{{.State.Health.Status}}' id-lookup-mcp-server
```

## Test Checklist

- [ ] Production build completes successfully
- [ ] Development build completes successfully
- [ ] Image size is reasonable (~170MB)
- [ ] Container starts without errors
- [ ] Health check passes
- [ ] Environment variables are set correctly
- [ ] Can connect to host services
- [ ] Logs are accessible and formatted correctly
- [ ] Resource limits are enforced
- [ ] Runs as non-root user
- [ ] No critical vulnerabilities
- [ ] Container restarts automatically on failure
- [ ] Hot reload works in development mode
- [ ] Tests pass in container
- [ ] Clean shutdown on SIGTERM

## Summary

This testing guide covers:
- ✅ Build testing (production and development)
- ✅ Runtime testing (startup, health, logs)
- ✅ Configuration testing (env vars, .env files)
- ✅ Networking testing (host, container-to-container)
- ✅ Resource testing (limits, performance)
- ✅ Security testing (user, permissions, vulnerabilities)
- ✅ Integration testing (full workflows)
- ✅ Failure recovery testing
- ✅ Automated testing scripts
- ✅ CI/CD integration

Run these tests regularly to ensure the Docker setup remains reliable and secure.
