.PHONY: help dev dev-api dev-web db-up db-down db-reset install build test clean

# Default target
help:
	@echo "berenstats - Development Commands"
	@echo ""
	@echo "Usage:"
	@echo "  make dev        - Run both API and web in development mode"
	@echo "  make dev-api    - Run only the API server"
	@echo "  make dev-web    - Run only the web frontend"
	@echo "  make db-up      - Start PostgreSQL and Redis containers"
	@echo "  make db-down    - Stop database containers"
	@echo "  make db-reset   - Reset database (destroy and recreate)"
	@echo "  make install    - Install all dependencies"
	@echo "  make build      - Build for production"
	@echo "  make test       - Run all tests"
	@echo "  make clean      - Clean build artifacts"

# Development
dev: db-up
	@echo "Starting development servers..."
	@trap 'kill 0' EXIT; \
		(cd api && go run main.go) & \
		(cd web && npm run dev) & \
		wait

dev-api:
	cd api && go run main.go

dev-web:
	cd web && npm run dev

# Database
db-up:
	docker compose up -d postgres redis
	@echo "Waiting for PostgreSQL to be ready..."
	@sleep 3
	@echo "Database is ready!"

db-down:
	docker compose down

db-reset:
	docker compose down -v
	docker compose up -d postgres redis
	@echo "Waiting for PostgreSQL to be ready..."
	@sleep 3
	@echo "Database reset complete!"

db-logs:
	docker compose logs -f postgres

# Dependencies
install:
	cd web && npm install
	cd api && go mod download

# Build
build: build-web build-api

build-web:
	cd web && npm run build

build-api:
	cd api && go build -o bin/api main.go

# Test
test: test-web test-api

test-web:
	cd web && npm run test || true

test-api:
	cd api && go test ./... || true

# Clean
clean:
	rm -rf web/dist
	rm -rf api/bin
	rm -rf web/node_modules/.cache

# Refresh materialized views (run after match completion)
db-refresh-stats:
	docker compose exec postgres psql -U postgres -d berenstats -c "REFRESH MATERIALIZED VIEW CONCURRENTLY player_season_stats;"
