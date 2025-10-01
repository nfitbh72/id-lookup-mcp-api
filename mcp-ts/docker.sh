#!/bin/bash

# Docker management script for ID Lookup MCP Server
# Usage: ./docker.sh [command] [options]

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
IMAGE_NAME="id-lookup-mcp-server"
CONTAINER_NAME="id-lookup-mcp-server"
DEFAULT_API_URL="http://host.docker.internal:8080"

# Helper functions
print_info() {
    echo -e "${BLUE}ℹ${NC} $1"
}

print_success() {
    echo -e "${GREEN}✓${NC} $1"
}

print_error() {
    echo -e "${RED}✗${NC} $1"
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1"
}

show_help() {
    cat << EOF
Docker Management Script for ID Lookup MCP Server

Usage: ./docker.sh [command] [options]

Commands:
    build           Build the Docker image
    build-dev       Build the development Docker image
    run             Run the container in production mode
    run-dev         Run the container in development mode
    start           Start the container using docker-compose
    start-dev       Start the development container using docker-compose
    stop            Stop the container
    restart         Restart the container
    logs            View container logs
    logs-follow     Follow container logs
    shell           Open a shell in the running container
    clean           Remove container and image
    clean-all       Remove all containers, images, and volumes
    status          Show container status
    health          Check container health
    test            Run tests in a container
    help            Show this help message

Options:
    --api-url URL   Set the API URL (default: $DEFAULT_API_URL)
    --log-level LVL Set log level (debug, info, warn, error)
    --no-cache      Build without cache

Examples:
    ./docker.sh build
    ./docker.sh run --api-url http://localhost:8080
    ./docker.sh logs-follow
    ./docker.sh start-dev
    ./docker.sh clean

EOF
}

# Parse options
API_URL="$DEFAULT_API_URL"
LOG_LEVEL="info"
NO_CACHE=""

while [[ $# -gt 0 ]]; do
    case $1 in
        --api-url)
            API_URL="$2"
            shift 2
            ;;
        --log-level)
            LOG_LEVEL="$2"
            shift 2
            ;;
        --no-cache)
            NO_CACHE="--no-cache"
            shift
            ;;
        *)
            COMMAND="$1"
            shift
            ;;
    esac
done

# Commands
cmd_build() {
    print_info "Building Docker image: $IMAGE_NAME:latest"
    docker build $NO_CACHE -t "$IMAGE_NAME:latest" .
    print_success "Image built successfully"
}

cmd_build_dev() {
    print_info "Building development Docker image: $IMAGE_NAME:dev"
    docker build $NO_CACHE --target builder -t "$IMAGE_NAME:dev" .
    print_success "Development image built successfully"
}

cmd_run() {
    print_info "Running container: $CONTAINER_NAME"
    docker run -d \
        --name "$CONTAINER_NAME" \
        --restart unless-stopped \
        -e ID_LOOKUP_API_URL="$API_URL" \
        -e LOG_LEVEL="$LOG_LEVEL" \
        "$IMAGE_NAME:latest"
    print_success "Container started successfully"
    print_info "View logs with: ./docker.sh logs-follow"
}

cmd_run_dev() {
    print_info "Running development container: $CONTAINER_NAME-dev"
    docker run -it \
        --name "$CONTAINER_NAME-dev" \
        -e ID_LOOKUP_API_URL="$API_URL" \
        -e LOG_LEVEL="debug" \
        -v "$(pwd)/src:/app/src:ro" \
        -v "$(pwd)/tests:/app/tests:ro" \
        "$IMAGE_NAME:dev" \
        npm run dev
}

cmd_start() {
    print_info "Starting container with docker-compose"
    ID_LOOKUP_API_URL="$API_URL" LOG_LEVEL="$LOG_LEVEL" docker-compose up -d mcp-server
    print_success "Container started successfully"
}

cmd_start_dev() {
    print_info "Starting development container with docker-compose"
    ID_LOOKUP_API_URL="$API_URL" docker-compose up -d mcp-server-dev
    print_success "Development container started successfully"
}

cmd_stop() {
    print_info "Stopping container"
    if docker ps -q -f name="$CONTAINER_NAME" | grep -q .; then
        docker stop "$CONTAINER_NAME"
        print_success "Container stopped"
    else
        print_warning "Container is not running"
    fi
    
    # Also try docker-compose
    if [ -f docker-compose.yml ]; then
        docker-compose down
    fi
}

cmd_restart() {
    print_info "Restarting container"
    cmd_stop
    sleep 2
    cmd_run
}

cmd_logs() {
    print_info "Showing container logs"
    if docker ps -a -q -f name="$CONTAINER_NAME" | grep -q .; then
        docker logs "$CONTAINER_NAME"
    else
        print_error "Container not found"
        exit 1
    fi
}

cmd_logs_follow() {
    print_info "Following container logs (Ctrl+C to exit)"
    if docker ps -a -q -f name="$CONTAINER_NAME" | grep -q .; then
        docker logs -f "$CONTAINER_NAME"
    else
        print_error "Container not found"
        exit 1
    fi
}

cmd_shell() {
    print_info "Opening shell in container"
    if docker ps -q -f name="$CONTAINER_NAME" | grep -q .; then
        docker exec -it "$CONTAINER_NAME" sh
    else
        print_error "Container is not running"
        exit 1
    fi
}

cmd_clean() {
    print_info "Cleaning up container and image"
    
    # Stop and remove container
    if docker ps -a -q -f name="$CONTAINER_NAME" | grep -q .; then
        docker stop "$CONTAINER_NAME" 2>/dev/null || true
        docker rm "$CONTAINER_NAME"
        print_success "Container removed"
    fi
    
    # Remove image
    if docker images -q "$IMAGE_NAME:latest" | grep -q .; then
        docker rmi "$IMAGE_NAME:latest"
        print_success "Image removed"
    fi
}

cmd_clean_all() {
    print_warning "This will remove all containers, images, and volumes"
    read -p "Are you sure? (y/N) " -n 1 -r
    echo
    if [[ $REPLY =~ ^[Yy]$ ]]; then
        print_info "Cleaning up all resources"
        docker-compose down -v 2>/dev/null || true
        docker stop "$CONTAINER_NAME" 2>/dev/null || true
        docker stop "$CONTAINER_NAME-dev" 2>/dev/null || true
        docker rm "$CONTAINER_NAME" 2>/dev/null || true
        docker rm "$CONTAINER_NAME-dev" 2>/dev/null || true
        docker rmi "$IMAGE_NAME:latest" 2>/dev/null || true
        docker rmi "$IMAGE_NAME:dev" 2>/dev/null || true
        print_success "All resources cleaned up"
    else
        print_info "Cancelled"
    fi
}

cmd_status() {
    print_info "Container status:"
    echo
    docker ps -a -f name="$CONTAINER_NAME" --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
    echo
    
    if docker ps -q -f name="$CONTAINER_NAME" | grep -q .; then
        print_info "Resource usage:"
        docker stats --no-stream "$CONTAINER_NAME"
    fi
}

cmd_health() {
    print_info "Checking container health"
    if docker ps -q -f name="$CONTAINER_NAME" | grep -q .; then
        HEALTH=$(docker inspect --format='{{.State.Health.Status}}' "$CONTAINER_NAME" 2>/dev/null || echo "no healthcheck")
        if [ "$HEALTH" = "healthy" ]; then
            print_success "Container is healthy"
        elif [ "$HEALTH" = "unhealthy" ]; then
            print_error "Container is unhealthy"
            docker inspect --format='{{json .State.Health}}' "$CONTAINER_NAME" | jq
        else
            print_warning "Health status: $HEALTH"
        fi
    else
        print_error "Container is not running"
        exit 1
    fi
}

cmd_test() {
    print_info "Running tests in container"
    docker run --rm \
        -e ID_LOOKUP_API_URL="$API_URL" \
        "$IMAGE_NAME:dev" \
        npm test
}

# Main command dispatcher
case "${COMMAND:-help}" in
    build)
        cmd_build
        ;;
    build-dev)
        cmd_build_dev
        ;;
    run)
        cmd_run
        ;;
    run-dev)
        cmd_run_dev
        ;;
    start)
        cmd_start
        ;;
    start-dev)
        cmd_start_dev
        ;;
    stop)
        cmd_stop
        ;;
    restart)
        cmd_restart
        ;;
    logs)
        cmd_logs
        ;;
    logs-follow)
        cmd_logs_follow
        ;;
    shell)
        cmd_shell
        ;;
    clean)
        cmd_clean
        ;;
    clean-all)
        cmd_clean_all
        ;;
    status)
        cmd_status
        ;;
    health)
        cmd_health
        ;;
    test)
        cmd_test
        ;;
    help|--help|-h)
        show_help
        ;;
    *)
        print_error "Unknown command: $COMMAND"
        echo
        show_help
        exit 1
        ;;
esac
