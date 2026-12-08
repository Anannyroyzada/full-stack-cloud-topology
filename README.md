# Full-Stack Cloud Topology

A production-grade full-stack architecture demonstrating split static/dynamic hosting with global edge caching, containerized API with health checks and connection pooling, and local development parity via Docker Compose.

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                            CLOUDFLARE EDGE (TTFB < 50ms)                    │
│  ┌─────────────────┐    ┌─────────────────┐    ┌─────────────────────────┐  │
│  │  Cloudflare     │    │  Cloudflare     │    │  Cloudflare             │  │
│  │  Pages (Static) │    │  Workers/       │    │  CDN + SSL + DDoS       │  │
│  │  React + Vite   │◄───│  KV (Edge)      │    │  Protection             │  │
│  └────────┬────────┘    └─────────────────┘    └─────────────────────────┘  │
│           │                                                                    │
│           │ HTTPS (API calls)                                                 │
│           ▼                                                                    │
│  ┌─────────────────────────────────────────────────────────────────────────┐  │
│  │                         RENDER CONTAINER                                 │  │
│  │  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  ┌────────────┐  │  │
│  │  │   API        │  │   Worker     │  │  PostgreSQL  │  │  Redis     │  │  │
│  │  │  Spring Boot │  │  Spring Boot │  │  (Primary)   │  │  (Cache/   │  │  │
│  │  │  REST +      │  │  (Background │  │  Tasks,      │  │   Queue,   │  │  │
│  │  │  WebSocket   │  │   Jobs)      │  │  Boards)     │  │   Sessions)│  │  │
│  │  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘  └─────┬──────┘  │  │
│  │         │                 │                 │                 │         │  │
│  │         └─────────────────┼─────────────────┼─────────────────┘         │  │
│  │                           ▼                 ▼                           │  │
│  │                    ┌──────────────┐  ┌──────────────┐                  │  │
│  │                    │  Prometheus  │  │   Grafana    │                  │  │
│  │                    │  (Metrics)   │  │  (Dashboards)│                  │  │
│  │                    └──────────────┘  └──────────────┘                  │  │
│  └─────────────────────────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────────────────────┘
```

## Stack

| Layer | Technology |
|-------|------------|
| **Frontend** | React 18, Vite 5, TypeScript, Tailwind CSS |
| **API** | Spring Boot 3.2, Java 21, Spring WebFlux |
| **Worker** | Spring Boot 3.2, Java 21, Spring Batch |
| **Database** | PostgreSQL 16 |
| **Cache/Queue** | Redis 7 (Valkey) |
| **Observability** | Prometheus, Grafana, Micrometer |
| **Local Dev** | Docker Compose |
| **Edge Hosting** | Cloudflare Pages |
| **Container Hosting** | Render |

## Quick Start (Local)

```bash
# Prerequisites: Docker, Docker Compose, Node 20+, Java 21, Maven 3.9+

# 1. Start database, cache, API and worker
docker compose -f infra/docker/docker-compose.yml up -d --build

# 2. Start the frontend dev server (separate terminal)
cd frontend
npm install
npm run dev
```

The Vite dev server proxies `/api` to the API container, so the frontend needs no
CORS configuration in local development.

### Service URLs (Local)

| Service | URL |
|---------|-----|
| Frontend | http://localhost:5173 |
| API | http://localhost:8085 |
| API Health | http://localhost:8085/actuator/health |
| Worker Health | http://localhost:8081/actuator/health (inside the network) |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3000 (admin/admin) |
| PostgreSQL | localhost:5433 |
| Redis | localhost:6380 |

Host ports can be overridden with `API_HOST_PORT`, `DB_HOST_PORT` and
`REDIS_HOST_PORT` if any of them are already in use on your machine.

## Project Structure

```
.
├── frontend/                 # React + Vite + TypeScript
│   ├── src/
│   │   ├── components/      # Reusable UI components
│   │   ├── pages/           # Page-level components
│   │   ├── hooks/           # Custom React hooks
│   │   ├── utils/           # Utilities (API client, etc.)
│   │   └── styles/          # Global styles, Tailwind
│   ├── public/              # Static assets
│   ├── package.json
│   ├── vite.config.ts
│   ├── tailwind.config.js
│   └── tsconfig.json
│
├── api/                      # Spring Boot REST API
│   ├── src/main/java/com/example/taskapi/
│   │   ├── config/          # Configuration classes
│   │   ├── controller/      # REST controllers
│   │   ├── model/           # JPA entities, DTOs
│   │   ├── repository/      # Spring Data repositories
│   │   └── service/         # Business logic
│   ├── src/main/resources/
│   │   ├── application.yml
│   │   └── db/migration/    # Flyway migrations
│   ├── pom.xml
│   └── Dockerfile
│
├── worker/                   # Spring Boot Background Worker
│   ├── src/main/java/com/example/taskworker/
│   │   ├── config/
│   │   ├── model/
│   │   ├── repository/
│   │   └── service/
│   ├── src/main/resources/
│   │   └── application.yml
│   ├── pom.xml
│   └── Dockerfile
│
├── infra/
│   ├── docker/
│   │   ├── docker-compose.yml
│   │   ├── docker-compose.override.yml.example
│   │   ├── Dockerfile.api
│   │   ├── Dockerfile.worker
│   │   └── .env.example
│   └── monitoring/
│       ├── prometheus.yml
│       └── grafana/
│           ├── dashboards/
│           └── datasources/
│
├── .github/workflows/        # CI/CD pipelines
│   ├── frontend.yml
│   ├── api.yml
│   └── worker.yml
│
└── README.md
```

## Key Features

### Frontend (Edge-Optimized)
- **Global edge caching** via Cloudflare Pages
- **Automatic SSL** and DDoS protection
- **Zero server maintenance** — static assets only
- **Code-split bundles** with Vite for optimal loading
- **Optimistic UI updates** with React Query

### API (Containerized)
- **Multi-stage Docker builds** for minimal images
- **Health checks** (`/actuator/health`, `/actuator/liveness`, `/actuator/readiness`)
- **HikariCP connection pooling** tuned for container environments
- **Graceful shutdown** with SIGTERM handling
- **Structured logging** (JSON) for observability

### Worker (Background Jobs)
- **Scheduled tasks** (@Scheduled) for recurring work
- **Redis-backed job queue** for async processing
- **Dead letter handling** with retry policies
- **Metrics export** to Prometheus

### Local Parity
- **Single `docker-compose.yml`** boots everything
- **Identical config** to production (env-driven)
- **Hot reload** for frontend and API in dev mode
- **Shared volumes** for live code changes

## Deployment

### Frontend → Cloudflare Pages
```bash
# Connect repo to Cloudflare Pages
# Build command: npm run build
# Output directory: dist
# Environment variables: VITE_API_URL=https://api.yourdomain.com
```

### API + Worker → Render
```bash
# Create Web Service for API
# Dockerfile: api/Dockerfile
# Health check path: /actuator/health
# Environment variables from .env.example

# Create Background Worker for Worker
# Dockerfile: worker/Dockerfile
# Environment variables from .env.example
```

### Database & Cache
- **PostgreSQL**: Render PostgreSQL (or Neon, Supabase, etc.)
- **Redis**: Render Redis (or Upstash, Redis Cloud)

## Environment Variables

See `infra/docker/.env.example` for all required variables.

### Required for Production
```env
# Database
DATABASE_URL=postgresql://user:pass@host:5432/dbname
SPRING_DATASOURCE_URL=${DATABASE_URL}
SPRING_DATASOURCE_USERNAME=user
SPRING_DATASOURCE_PASSWORD=pass

# Redis
REDIS_URL=redis://user:pass@host:6379
SPRING_REDIS_URL=${REDIS_URL}

# Security
JWT_SECRET=your-256-bit-secret
SPRING_SECURITY_OAUTH2_RESOURCESERVER_JWT_SECRET=${JWT_SECRET}

# Frontend
VITE_API_URL=https://api.yourdomain.com
```

## Monitoring

### Prometheus Metrics
- **API**: `http://localhost:8080/actuator/prometheus`
- **Worker**: `http://localhost:8081/actuator/prometheus`

### Grafana Dashboards
Pre-configured dashboards for:
- JVM metrics (memory, GC, threads)
- HTTP request latency and error rates
- Database connection pool usage
- Redis cache hit ratios
- Custom business metrics (tasks created, completed, overdue)

## Development Workflow

1. **Feature branch** from `main`
2. **Local dev** with `docker compose up -d` + `npm run dev` + `./mvnw spring-boot:run`
3. **Tests**: `npm test` (frontend), `./mvnw test` (API/worker)
4. **PR** → CI runs lint, type-check, unit, integration tests
5. **Merge** → Auto-deploy to staging (Cloudflare Preview, Render Preview)
6. **Promote** → Production deploy

## License

MIT