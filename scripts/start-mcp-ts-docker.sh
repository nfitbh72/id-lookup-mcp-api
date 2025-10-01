#!/bin/bash

# Startup script for ID Lookup MCP Server (TypeScript) - Docker version
# This script builds and runs the MCP server using Docker

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Default configuration
API_URL="http://host.docker.internal:8080"
LOG_LEVEL="info"
MODE="production"
REBUILD=false
DETACHED=true

# Script directory
SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJECT_ROOT="$(dirname "$SCRIPT_DIR")"
MCP_TS_DIR="$PROJECT_ROOT/mcp-ts"

# Helper functions - ALL OUTPUT MUST GO TO STDERR for MCP compatibility
print_info() {
    echo -e "${BLUE}ℹ${NC} $1" >&2
}

print_success() {
    echo -e "${GREEN}✓${NC} $1" >&2
}

print_error() {
    echo -e "${RED}✗${NC} $1" >&2
}

print_warning() {
    echo -e "${YELLOW}⚠${NC} $1" >&2
}

show_help() {
    cat << EOF
ID Lookup MCP Server (TypeScript) - Docker Startup Script

Usage: $0 [options]

Options:
    --api URL           Set the ID Lookup API URL (default: http://host.docker.internal:8080)
    --log-level LEVEL   Set log level: debug, info, warn, error (default: info)
    --dev               Run in development mode with hot reload
    --rebuild           Rebuild the Docker image before starting
    --foreground        Run in foreground (don't detach)
    --stop              Stop the running container
    --logs              View container logs
    --status            Show container status
    --clean             Remove container and image
    --help              Show this help message

Examples:
    # Start in production mode
    $0

    # Start in development mode with debug logging
    $0 --dev --log-level debug

    # Start with custom API URL
    $0 --api http://localhost:8080

    # Rebuild and start
    $0 --rebuild

    # Stop the container
    $0 --stop

    # View logs
    $0 --logs

EOF
}

# Parse command line arguments
while [[ $# -gt 0 ]]; do
    case $1 in
        --api)
            API_URL="$2"
            shift 2
            ;;
        --log-level)
            LOG_LEVEL="$2"
            shift 2
            ;;
        --dev)
            MODE="development"
            LOG_LEVEL="debug"
            shift
            ;;
        --rebuild)
            REBUILD=true
            shift
            ;;
        --foreground)
            DETACHED=false
            shift
            ;;
        --stop)
            cd "$MCP_TS_DIR"
            print_info "Stopping MCP server..."
            docker-compose down
            print_success "MCP server stopped"
            exit 0
            ;;
        --logs)
            cd "$MCP_TS_DIR"
            print_info "Showing logs (Ctrl+C to exit)..."
            docker-compose logs -f mcp-server
            exit 0
            ;;
        --status)
            cd "$MCP_TS_DIR"
            print_info "Container status:"
            docker-compose ps
            echo
            print_info "Resource usage:"
            docker stats --no-stream id-lookup-mcp-server 2>/dev/null || echo "Container not running"
            exit 0
            ;;
        --clean)
            cd "$MCP_TS_DIR"
            print_warning "This will remove the container and image"
            read -p "Are you sure? (y/N) " -n 1 -r
            echo
            if [[ $REPLY =~ ^[Yy]$ ]]; then
                print_info "Cleaning up..."
                ./docker.sh clean
                print_success "Cleanup complete"
            else
                print_info "Cancelled"
            fi
            exit 0
            ;;
        --help|-h)
            show_help
            exit 0
            ;;
        *)
            print_error "Unknown option: $1"
            show_help
            exit 1
            ;;
    esac
done

# Check if Docker is installed
if ! command -v docker &> /dev/null; then
    print_error "Docker is not installed. Please install Docker first."
    exit 1
fi

# Check if Docker is running
if ! docker info &> /dev/null; then
    print_error "Docker is not running. Please start Docker first."
    exit 1
fi

# Check if docker-compose is available
if ! command -v docker-compose &> /dev/null; then
    print_error "docker-compose is not installed. Please install docker-compose first."
    exit 1
fi

# Change to mcp-ts directory
cd "$MCP_TS_DIR"

print_info "Starting ID Lookup MCP Server (TypeScript) - Docker"
echo >&2
print_info "Configuration:"
echo "  Mode:      $MODE" >&2
echo "  API URL:   $API_URL" >&2
echo "  Log Level: $LOG_LEVEL" >&2
echo >&2

# Build image if requested or if it doesn't exist
if [ "$REBUILD" = true ]; then
    print_info "Building Docker image..."
    if [ "$MODE" = "development" ]; then
        docker-compose build mcp-server-dev
    else
        docker-compose build mcp-server
    fi
    print_success "Image built successfully"
    echo
elif ! docker images id-lookup-mcp-server:latest -q | grep -q .; then
    print_info "Docker image not found. Building..."
    if [ "$MODE" = "development" ]; then
        docker-compose build mcp-server-dev
    else
        docker-compose build mcp-server
    fi
    print_success "Image built successfully"
    echo
fi

# Stop existing container if running
if docker ps -q -f name=id-lookup-mcp-server | grep -q .; then
    print_info "Stopping existing container..."
    docker-compose down
    sleep 2
fi

# Start container
print_info "Starting container..."
export ID_LOOKUP_API_URL="$API_URL"
export LOG_LEVEL="$LOG_LEVEL"

if [ "$MODE" = "development" ]; then
    if [ "$DETACHED" = true ]; then
        docker-compose up -d mcp-server-dev
    else
        docker-compose up mcp-server-dev
    fi
else
    if [ "$DETACHED" = true ]; then
        docker-compose up -d mcp-server
    else
        docker-compose up mcp-server
    fi
fi

if [ "$DETACHED" = true ]; then
    echo >&2
    print_success "MCP server started successfully in $MODE mode"
    echo >&2
    print_info "Useful commands:"
    echo "  View logs:    $0 --logs" >&2
    echo "  Check status: $0 --status" >&2
    echo "  Stop server:  $0 --stop" >&2
    echo >&2
    print_info "Or use docker-compose directly:"
    echo "  cd $MCP_TS_DIR" >&2
    echo "  docker-compose logs -f mcp-server" >&2
    echo "  docker-compose down" >&2
    echo >&2
    
    # Wait a moment and check if container is running
    sleep 2
    if docker ps -q -f name=id-lookup-mcp-server | grep -q .; then
        print_success "Container is running"
        
        # Show last few log lines
        print_info "Recent logs:"
        docker-compose logs --tail 10 mcp-server 2>/dev/null || docker-compose logs --tail 10 mcp-server-dev 2>/dev/null
    else
        print_error "Container failed to start. Check logs with: $0 --logs"
        exit 1
    fi
else
    print_info "Container stopped (foreground mode)"
fi
