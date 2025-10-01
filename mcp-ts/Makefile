# Makefile for ID Lookup MCP Server (TypeScript)
# Provides convenient shortcuts for common Docker operations

.PHONY: help build build-dev run run-dev stop restart logs shell clean test status health

# Default target
.DEFAULT_GOAL := help

# Variables
IMAGE_NAME := id-lookup-mcp-server
CONTAINER_NAME := id-lookup-mcp-server
API_URL ?= http://host.docker.internal:8080
LOG_LEVEL ?= info

# Colors
BLUE := \033[0;34m
GREEN := \033[0;32m
YELLOW := \033[1;33m
NC := \033[0m # No Color

help: ## Show this help message
	@echo "$(BLUE)ID Lookup MCP Server - Docker Commands$(NC)"
	@echo ""
	@echo "Usage: make [target]"
	@echo ""
	@echo "Targets:"
	@grep -E '^[a-zA-Z_-]+:.*?## .*$$' $(MAKEFILE_LIST) | awk 'BEGIN {FS = ":.*?## "}; {printf "  $(GREEN)%-15s$(NC) %s\n", $$1, $$2}'
	@echo ""
	@echo "Variables:"
	@echo "  API_URL=$(API_URL)"
	@echo "  LOG_LEVEL=$(LOG_LEVEL)"

build: ## Build production Docker image
	@echo "$(BLUE)Building production image...$(NC)"
	docker build -t $(IMAGE_NAME):latest .
	@echo "$(GREEN)✓ Build complete$(NC)"

build-dev: ## Build development Docker image
	@echo "$(BLUE)Building development image...$(NC)"
	docker build --target builder -t $(IMAGE_NAME):dev .
	@echo "$(GREEN)✓ Build complete$(NC)"

build-no-cache: ## Build production image without cache
	@echo "$(BLUE)Building production image (no cache)...$(NC)"
	docker build --no-cache -t $(IMAGE_NAME):latest .
	@echo "$(GREEN)✓ Build complete$(NC)"

run: ## Run production container
	@echo "$(BLUE)Starting production container...$(NC)"
	ID_LOOKUP_API_URL=$(API_URL) LOG_LEVEL=$(LOG_LEVEL) docker-compose up -d mcp-server
	@echo "$(GREEN)✓ Container started$(NC)"
	@echo "View logs: make logs"

run-dev: ## Run development container with hot reload
	@echo "$(BLUE)Starting development container...$(NC)"
	ID_LOOKUP_API_URL=$(API_URL) docker-compose up -d mcp-server-dev
	@echo "$(GREEN)✓ Development container started$(NC)"
	@echo "View logs: make logs-dev"

run-foreground: ## Run production container in foreground
	@echo "$(BLUE)Starting production container (foreground)...$(NC)"
	ID_LOOKUP_API_URL=$(API_URL) LOG_LEVEL=$(LOG_LEVEL) docker-compose up mcp-server

stop: ## Stop all containers
	@echo "$(BLUE)Stopping containers...$(NC)"
	docker-compose down
	@echo "$(GREEN)✓ Containers stopped$(NC)"

restart: stop run ## Restart production container

restart-dev: stop run-dev ## Restart development container

logs: ## View production container logs
	docker-compose logs -f mcp-server

logs-dev: ## View development container logs
	docker-compose logs -f mcp-server-dev

logs-tail: ## View last 50 lines of logs
	docker-compose logs --tail 50 mcp-server

shell: ## Open shell in running container
	@echo "$(BLUE)Opening shell in container...$(NC)"
	docker exec -it $(CONTAINER_NAME) sh

ps: ## Show running containers
	docker-compose ps

status: ## Show container status and resource usage
	@echo "$(BLUE)Container Status:$(NC)"
	@docker-compose ps
	@echo ""
	@echo "$(BLUE)Resource Usage:$(NC)"
	@docker stats --no-stream $(CONTAINER_NAME) 2>/dev/null || echo "Container not running"

health: ## Check container health
	@echo "$(BLUE)Checking container health...$(NC)"
	@docker inspect --format='{{.State.Health.Status}}' $(CONTAINER_NAME) 2>/dev/null || echo "Container not running or no healthcheck"

clean: ## Remove container and image
	@echo "$(YELLOW)Removing container and image...$(NC)"
	docker-compose down
	docker rmi $(IMAGE_NAME):latest 2>/dev/null || true
	@echo "$(GREEN)✓ Cleanup complete$(NC)"

clean-all: ## Remove all containers, images, and volumes
	@echo "$(YELLOW)Warning: This will remove all containers, images, and volumes$(NC)"
	@read -p "Are you sure? [y/N] " -n 1 -r; \
	echo; \
	if [[ $$REPLY =~ ^[Yy]$$ ]]; then \
		docker-compose down -v; \
		docker rmi $(IMAGE_NAME):latest $(IMAGE_NAME):dev 2>/dev/null || true; \
		echo "$(GREEN)✓ All resources removed$(NC)"; \
	else \
		echo "Cancelled"; \
	fi

test: ## Run tests in container
	@echo "$(BLUE)Running tests...$(NC)"
	docker run --rm \
		-e ID_LOOKUP_API_URL=$(API_URL) \
		$(IMAGE_NAME):dev \
		npm test

test-coverage: ## Run tests with coverage
	@echo "$(BLUE)Running tests with coverage...$(NC)"
	docker run --rm \
		-e ID_LOOKUP_API_URL=$(API_URL) \
		$(IMAGE_NAME):dev \
		npm run test:coverage

install: ## Install dependencies locally (for IDE support)
	npm install

local-build: ## Build TypeScript locally
	npm run build

local-dev: ## Run locally without Docker
	npm run dev

local-test: ## Run tests locally
	npm test

docker-info: ## Show Docker system information
	@echo "$(BLUE)Docker Version:$(NC)"
	@docker --version
	@echo ""
	@echo "$(BLUE)Docker Compose Version:$(NC)"
	@docker-compose --version
	@echo ""
	@echo "$(BLUE)Images:$(NC)"
	@docker images $(IMAGE_NAME)
	@echo ""
	@echo "$(BLUE)Containers:$(NC)"
	@docker ps -a -f name=$(CONTAINER_NAME)

prune: ## Remove unused Docker resources
	@echo "$(YELLOW)Removing unused Docker resources...$(NC)"
	docker system prune -f
	@echo "$(GREEN)✓ Prune complete$(NC)"

scan: ## Scan image for vulnerabilities
	@echo "$(BLUE)Scanning image for vulnerabilities...$(NC)"
	@command -v trivy >/dev/null 2>&1 && trivy image $(IMAGE_NAME):latest || echo "Trivy not installed. Install with: brew install trivy"

# Development workflow shortcuts
dev-setup: build-dev install ## Setup development environment
	@echo "$(GREEN)✓ Development environment ready$(NC)"

dev-start: run-dev logs-dev ## Start development and follow logs

prod-deploy: build run ## Build and deploy production

quick-start: ## Quick start (build if needed and run)
	@if ! docker images $(IMAGE_NAME):latest -q | grep -q .; then \
		$(MAKE) build; \
	fi
	@$(MAKE) run

# CI/CD targets
ci-build: build test ## CI build and test

ci-push: ## Push image to registry (requires DOCKER_USERNAME)
	@if [ -z "$(DOCKER_USERNAME)" ]; then \
		echo "$(YELLOW)DOCKER_USERNAME not set$(NC)"; \
		exit 1; \
	fi
	docker tag $(IMAGE_NAME):latest $(DOCKER_USERNAME)/$(IMAGE_NAME):latest
	docker push $(DOCKER_USERNAME)/$(IMAGE_NAME):latest
	@echo "$(GREEN)✓ Image pushed$(NC)"
