.PHONY: help install dev build start lint clean docker-build docker-up docker-down docker-logs docker-clean env-setup deploy-gcr health test

# Default target
.DEFAULT_GOAL := help

# Variables
PROJECT_NAME = multishots
DOCKER_IMAGE = $(PROJECT_NAME)
GCP_PROJECT_ID ?= YOUR_PROJECT_ID
GCP_REGION ?= us-central1

# Colors for output
GREEN  := \033[0;32m
YELLOW := \033[0;33m
RESET  := \033[0m

##@ General

help: ## Show this help message
	@echo '$(GREEN)Multishots - Makefile Commands$(RESET)'
	@echo ''
	@awk 'BEGIN {FS = ":.*##"; printf "\nUsage:\n  make $(YELLOW)<target>$(RESET)\n"} /^[a-zA-Z_-]+:.*?##/ { printf "  $(GREEN)%-15s$(RESET) %s\n", $$1, $$2 } /^##@/ { printf "\n$(YELLOW)%s$(RESET)\n", substr($$0, 5) } ' $(MAKEFILE_LIST)

##@ Development

install: ## Install dependencies
	@echo "$(GREEN)Installing dependencies...$(RESET)"
	npm install

dev: ## Start development server
	@echo "$(GREEN)Starting development server...$(RESET)"
	npm run dev

build: ## Build for production
	@echo "$(GREEN)Building for production...$(RESET)"
	npm run build

start: ## Start production server
	@echo "$(GREEN)Starting production server...$(RESET)"
	npm start

lint: ## Run linter
	@echo "$(GREEN)Running linter...$(RESET)"
	npm run lint

clean: ## Clean build artifacts and dependencies
	@echo "$(YELLOW)Cleaning build artifacts...$(RESET)"
	rm -rf .next
	rm -rf node_modules
	rm -rf out
	rm -rf dist
	@echo "$(GREEN)Clean complete!$(RESET)"

##@ Docker

docker-build: ## Build Docker image
	@echo "$(GREEN)Building Docker image...$(RESET)"
	docker build -t $(DOCKER_IMAGE) .

docker-up: ## Start Docker container with docker-compose
	@echo "$(GREEN)Starting Docker container...$(RESET)"
	docker-compose up

docker-up-d: ## Start Docker container in detached mode
	@echo "$(GREEN)Starting Docker container (detached)...$(RESET)"
	docker-compose up -d

docker-down: ## Stop Docker container
	@echo "$(YELLOW)Stopping Docker container...$(RESET)"
	docker-compose down

docker-logs: ## Show Docker container logs
	docker-compose logs -f

docker-restart: docker-down docker-up-d ## Restart Docker container

docker-clean: ## Remove Docker images and containers
	@echo "$(YELLOW)Cleaning Docker resources...$(RESET)"
	docker-compose down -v
	docker rmi $(DOCKER_IMAGE) || true
	@echo "$(GREEN)Docker cleanup complete!$(RESET)"

docker-shell: ## Open shell in running container
	docker-compose exec multishots sh

##@ Environment

env-setup: ## Create .env.local from .env.example
	@if [ ! -f .env.local ]; then \
		echo "$(GREEN)Creating .env.local from .env.example...$(RESET)"; \
		cp .env.example .env.local; \
		echo "$(YELLOW)Please edit .env.local and add your OPENROUTER_API_KEY$(RESET)"; \
	else \
		echo "$(YELLOW).env.local already exists. Skipping...$(RESET)"; \
	fi

env-check: ## Check if environment variables are set
	@if [ -z "$$(grep -v '^#' .env.local 2>/dev/null | grep 'OPENROUTER_API_KEY=' | cut -d '=' -f2)" ]; then \
		echo "$(YELLOW)Warning: OPENROUTER_API_KEY is not set in .env.local$(RESET)"; \
		exit 1; \
	else \
		echo "$(GREEN)Environment variables are configured$(RESET)"; \
	fi

##@ Testing & Health

health: ## Check API health endpoint
	@echo "$(GREEN)Checking health endpoint...$(RESET)"
	@curl -s http://localhost:3000/api/health | jq . || echo "$(YELLOW)Service not running or jq not installed$(RESET)"

test: lint build ## Run all tests (lint + build)
	@echo "$(GREEN)All tests passed!$(RESET)"

##@ Google Cloud Run Deployment

gcr-auth: ## Authenticate with Google Cloud
	gcloud auth login
	gcloud config set project $(GCP_PROJECT_ID)

gcr-build: ## Build and push to Google Container Registry
	@echo "$(GREEN)Building and pushing to GCR...$(RESET)"
	docker build -t gcr.io/$(GCP_PROJECT_ID)/$(DOCKER_IMAGE) .
	docker push gcr.io/$(GCP_PROJECT_ID)/$(DOCKER_IMAGE)

gcr-deploy: ## Deploy to Google Cloud Run
	@echo "$(GREEN)Deploying to Cloud Run...$(RESET)"
	@if [ -z "$(OPENROUTER_API_KEY)" ]; then \
		echo "$(YELLOW)Error: OPENROUTER_API_KEY environment variable not set$(RESET)"; \
		echo "Run: export OPENROUTER_API_KEY=your_key"; \
		exit 1; \
	fi
	gcloud run deploy $(PROJECT_NAME) \
		--image gcr.io/$(GCP_PROJECT_ID)/$(DOCKER_IMAGE) \
		--platform managed \
		--region $(GCP_REGION) \
		--allow-unauthenticated \
		--set-env-vars OPENROUTER_API_KEY=$(OPENROUTER_API_KEY)

gcr-full: gcr-build gcr-deploy ## Build, push, and deploy to Cloud Run
	@echo "$(GREEN)Deployment complete!$(RESET)"

gcr-logs: ## View Cloud Run logs
	gcloud run logs tail $(PROJECT_NAME) --region $(GCP_REGION)

gcr-delete: ## Delete Cloud Run service
	@echo "$(YELLOW)Deleting Cloud Run service...$(RESET)"
	gcloud run services delete $(PROJECT_NAME) --region $(GCP_REGION)

##@ Quick Start

setup: env-setup install ## Complete initial setup (env + install)
	@echo "$(GREEN)Setup complete! Edit .env.local with your API key, then run 'make dev'$(RESET)"

quick-start: env-check docker-build docker-up-d ## Quick start with Docker
	@echo "$(GREEN)Multishots is running at http://localhost:3000$(RESET)"

##@ Utility

watch-logs: ## Watch application logs (requires running dev server)
	@echo "$(GREEN)Watching logs... (Ctrl+C to exit)$(RESET)"
	@tail -f .next/trace || echo "No logs available. Is the dev server running?"

port-check: ## Check if port 3000 is available
	@if lsof -Pi :3000 -sTCP:LISTEN -t >/dev/null ; then \
		echo "$(YELLOW)Port 3000 is in use:$(RESET)"; \
		lsof -i :3000; \
	else \
		echo "$(GREEN)Port 3000 is available$(RESET)"; \
	fi

status: ## Show project status
	@echo "$(GREEN)Project Status:$(RESET)"
	@echo "  Name: $(PROJECT_NAME)"
	@echo "  Docker Image: $(DOCKER_IMAGE)"
	@echo "  GCP Project: $(GCP_PROJECT_ID)"
	@echo "  GCP Region: $(GCP_REGION)"
	@echo ""
	@if [ -f .env.local ]; then echo "  $(GREEN)✓$(RESET) .env.local exists"; else echo "  $(YELLOW)✗$(RESET) .env.local missing"; fi
	@if [ -d node_modules ]; then echo "  $(GREEN)✓$(RESET) Dependencies installed"; else echo "  $(YELLOW)✗$(RESET) Dependencies not installed"; fi
	@if [ -d .next ]; then echo "  $(GREEN)✓$(RESET) Project built"; else echo "  $(YELLOW)✗$(RESET) Project not built"; fi
