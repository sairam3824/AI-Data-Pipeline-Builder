# AI Data Pipeline Builder

A production-ready visual ETL platform for designing, previewing, executing, and scheduling data pipelines with AI-assisted transformations.

Built with Next.js 14, FastAPI, Celery, PostgreSQL, Redis, and OpenRouter AI -- all orchestrated via Docker Compose in a clean monorepo.

---

## Highlights

- **Visual pipeline editor** -- drag-and-drop nodes on a React Flow canvas
- **5 source types** -- CSV upload, REST API, PostgreSQL, MySQL, DuckDB
- **9 transform nodes** -- filter, select, sort, join, aggregate, rename, formula, Python code, AI transform
- **3 output types** -- CSV, JSON, Database write-back
- **Live data preview** at every node with sample rows, columns, and warnings
- **AI-powered features** -- pipeline suggestions, code generation from natural language, code review, and explanations (via OpenRouter)
- **Scheduling** -- cron-based recurring runs via Celery Beat
- **Auth** -- NextAuth credentials flow with JWT sessions and route-level middleware protection
- **Production Docker stack** -- multi-stage builds, non-root users, health checks, security headers

---

## Architecture

```
ai-data-pipeline-builder/
|-- apps/
|   |-- web/           Next.js 14 App Router (frontend + API routes)
|   |-- worker/        FastAPI execution engine + Celery worker/beat
|-- packages/
|   |-- types/         Shared TypeScript types and Zod schemas
|-- docs/              Demo assets and reference examples
|-- ops/               Container entrypoints and operational scripts
|-- docker-compose.yml         Development stack
|-- docker-compose.prod.yml    Production stack
```

### Data flow

```
Browser --> Next.js API routes --> FastAPI worker --> Pandas/DuckDB/SQL execution
                |                       |
                |-- Prisma/Postgres     |-- Celery + Redis (async runs + scheduling)
```

### Services overview

| Service | Port | Description |
|---------|------|-------------|
| `web` | 3000 | Next.js frontend + API |
| `worker` | 8000 | FastAPI execution engine |
| `celery-worker` | -- | Async pipeline execution |
| `celery-beat` | -- | Cron-based schedule scanner |
| `postgres` | 5432 | Primary database |
| `redis` | 6379 | Task queue and caching |

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, React 18, TypeScript, Tailwind CSS, React Flow, Zustand, React Query |
| UI Components | Custom shadcn/ui-style components (Button, Card, Table, Badge, Input, Select, etc.) |
| Backend API | Next.js Route Handlers (App Router) |
| Execution Engine | FastAPI, Pandas, DuckDB, PyArrow, SQLAlchemy |
| Queue & Scheduling | Celery 5, Redis 7 |
| Database | PostgreSQL 16, Prisma ORM |
| Auth | NextAuth 4 (credentials + JWT) |
| AI | OpenRouter (GPT-4o-mini default, with deterministic fallbacks) |
| Encryption | AES-256-GCM for connection secrets |
| Infra | Docker, Docker Compose, multi-stage builds |

---

## Quick Start

### Prerequisites

- **Docker Desktop** (recommended) or Docker Engine + Compose v2
- Node.js 20+ and npm 10+ (for local dev without Docker)
- Python 3.11+ (for local dev without Docker)

### One-command Docker launch

```bash
docker compose up --build
```

This starts PostgreSQL, Redis, the worker, Celery, and the web app. On first boot it runs migrations and seeds a demo account.

> **Note:** The first startup may take a few minutes while containers install dependencies and run Prisma migrations.

### Access the app

| URL | Description |
|-----|-------------|
| http://localhost:3000 | Web app |
| http://localhost:8000/docs | Worker API docs (Swagger) |
| http://localhost:3000/api/health | Web health check |
| http://localhost:8000/health | Worker health check |

### Demo credentials

```
Email:    demo@pipeline.local
Password: demo12345
```

---

## Environment Setup

### Development

The dev Docker Compose (`docker-compose.yml`) sets all required env vars automatically. No `.env` files are needed for Docker-based development.

For running services outside Docker:

```bash
cp apps/web/.env.example apps/web/.env
cp apps/worker/.env.example apps/worker/.env
```

### Production

```bash
cp .env.production.example .env.production
```

Then edit `.env.production` and replace **every placeholder**:

| Variable | Description | Required |
|----------|-------------|----------|
| `POSTGRES_PASSWORD` | Strong database password | Yes |
| `DATABASE_URL` | PostgreSQL connection string (must match password) | Yes |
| `WORKER_DATABASE_URL` | Same DB, `postgresql+psycopg://` scheme for SQLAlchemy | Yes |
| `NEXTAUTH_SECRET` | Random 32+ char secret for JWT signing | Yes |
| `ENCRYPTION_SECRET` | Random 32+ char secret for AES-256 connection encryption | Yes |
| `NEXTAUTH_URL` | Canonical app URL (e.g., `https://your-domain.com`) | Yes |
| `APP_URL` | Same as `NEXTAUTH_URL` | Yes |
| `REDIS_PASSWORD` | Strong Redis password | Yes |
| `OPENROUTER_API_KEY` | OpenRouter API key (fallbacks work without it) | No |
| `RUN_DB_SEED` | Set to `true` on first deploy to create demo user | No |

Generate secrets with:

```bash
openssl rand -hex 32   # for NEXTAUTH_SECRET
openssl rand -hex 32   # for ENCRYPTION_SECRET
openssl rand -hex 24   # for REDIS_PASSWORD
```

---

## Local Development (without Docker)

```bash
# 1. Install dependencies
npm install
pip install -r apps/worker/requirements.txt

# 2. Start Postgres + Redis via Docker
docker compose up -d postgres redis

# 3. Generate Prisma client and run migrations
npx prisma generate --schema apps/web/prisma/schema.prisma
npx prisma migrate dev --schema apps/web/prisma/schema.prisma

# 4. Seed demo data
npm run seed --workspace @pipeline/web

# 5. Start services (each in a separate terminal)
npm run dev:web                                                          # Terminal 1
cd apps/worker && uvicorn app.main:app --reload --port 8000              # Terminal 2
cd apps/worker && celery -A app.celery_app.celery_app worker --loglevel=info  # Terminal 3
cd apps/worker && celery -A app.celery_app.celery_app beat --loglevel=info    # Terminal 4
```

---

## Production Deployment

```bash
# 1. Configure production env
cp .env.production.example .env.production
# Edit .env.production with real values

# 2. Launch production stack
npm run docker:prod

# 3. Verify health
curl http://localhost:3000/api/health   # {"status":"ok"}
curl http://localhost:8000/health       # {"status":"ok"}

# 4. Stop
npm run docker:prod:down
```

The production stack includes:

- Multi-stage Docker images with optimized builds
- Separate migration init container (`web-migrate`) that runs before the app starts
- Non-root runtime users in all containers
- Health checks on all services with configurable intervals
- Redis persistence with optional password authentication
- `restart: unless-stopped` policies on all long-running services
- Structured logging in the worker with configurable log levels

---

## API Reference

### Pipeline APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/pipelines` | List user's pipelines |
| `POST` | `/api/pipelines` | Create pipeline |
| `GET` | `/api/pipelines/:id` | Get pipeline with runs and schedules |
| `PUT` | `/api/pipelines/:id` | Update pipeline |
| `DELETE` | `/api/pipelines/:id` | Delete pipeline |
| `POST` | `/api/pipelines/:id/run` | Queue a manual run |
| `GET` | `/api/pipelines/:id/runs` | List runs for a pipeline |
| `POST` | `/api/pipelines/:id/preview` | Preview a node's output |
| `POST` | `/api/pipelines/:id/schedule` | Create or update schedule |

### Connection APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/api/connections` | List connections |
| `POST` | `/api/connections` | Create connection |
| `PUT` | `/api/connections/:id` | Update connection |
| `DELETE` | `/api/connections/:id` | Delete connection |
| `POST` | `/api/connections/test` | Test connection |

### File APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/files/upload` | Upload CSV file |
| `GET` | `/api/files/:id` | Get file metadata |

### AI APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/ai/suggest-pipeline` | AI pipeline suggestion |
| `POST` | `/api/ai/generate-transform` | Generate Pandas code from prompt |
| `POST` | `/api/ai/explain-transform` | Explain Python code |
| `POST` | `/api/ai/review-code` | Safety review of Python code |

### Worker Internal APIs

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET` | `/health` | Worker health check |
| `POST` | `/internal/preview` | Execute graph for preview |
| `POST` | `/internal/execute` | Synchronous execution |
| `POST` | `/internal/enqueue` | Async execution via Celery |
| `POST` | `/internal/test-connection` | Test database/API connection |

All web API routes (except health) require authentication via NextAuth session.

---

## Node Types

### Sources

| Type | Description |
|------|-------------|
| `csvSource` | Read uploaded CSV files with configurable delimiter, encoding, and header detection |
| `apiSource` | Fetch JSON from REST APIs with custom headers, query params, and JSON path extraction |
| `postgresSource` | Run SQL SELECT queries against PostgreSQL connections |
| `mysqlSource` | Run SQL SELECT queries against MySQL connections |
| `duckdbSource` | Execute analytical queries via DuckDB connections |

### Transforms

| Type | Description |
|------|-------------|
| `selectColumns` | Pick and reorder columns (warns on missing columns) |
| `filterRows` | Filter rows with Pandas query expressions |
| `sort` | Multi-column sort with configurable direction |
| `join` | Inner/outer/left/right join of two upstream datasets by key columns |
| `aggregate` | Group by + aggregate (sum, mean, count, min, max, nunique) |
| `renameColumns` | Rename columns via from/to mappings |
| `formula` | Create calculated columns with `df.eval()` expressions |
| `pythonCode` | Run sandboxed Pandas code with timeout enforcement |
| `aiTransform` | Generate and execute Pandas code from natural language prompts |

### Outputs

| Type | Description |
|------|-------------|
| `csvOutput` | Write DataFrame to CSV file |
| `jsonOutput` | Write DataFrame to JSON file (records orient) |
| `databaseOutput` | Write to a database table (replace, append, or fail) |

---

## Security

- **Authentication**: All dashboard, editor, and API routes are protected by NextAuth middleware and session checks. API routes verify resource ownership before mutations.
- **Connection secrets**: Encrypted at rest with AES-256-GCM; never returned to the client after creation.
- **Python sandbox**: AST validation bans imports of dangerous modules (os, sys, subprocess, socket, shutil, pathlib) and dangerous builtins (eval, exec, compile, open, \_\_import\_\_). Code runs in a subprocess with configurable timeout enforcement.
- **API keys**: OpenRouter keys are server-side only, never exposed to the browser.
- **Security headers**: X-Frame-Options DENY, X-Content-Type-Options nosniff, Referrer-Policy, Permissions-Policy, HSTS (production only).
- **Non-root containers**: Both web and worker run as unprivileged users in Docker.
- **Input validation**: All API inputs are validated with Zod schemas (TypeScript) and Pydantic models (Python). Executor nodes validate their inputs before processing.

---

## Database Schema

```
User (1) ---> (*) Pipeline (1) ---> (*) PipelineRun
                   |
                   +--> (1) Schedule

User (1) ---> (*) Connection
User (1) ---> (*) FileAsset
```

Key constraints:

- Cascading deletes from User to all owned resources
- One schedule per pipeline (unique constraint)
- Pipelines store their graph as JSON
- Runs track status lifecycle: queued -> running -> success/failed

Manage the schema with Prisma:

```bash
npm run prisma:generate     # Regenerate Prisma Client
npm run prisma:migrate      # Create and apply new migrations (dev)
```

---

## Verification

```bash
# Lint the web app
npm run lint --workspace @pipeline/web

# Type-check and build
npm run build --workspace @pipeline/web

# Compile-check Python
python3 -m compileall apps/worker/app apps/worker/tests

# Run Python tests
python3 -m pytest apps/worker/tests -v
```

---

## Project Scripts

| Script | Description |
|--------|-------------|
| `npm run dev:web` | Start Next.js dev server |
| `npm run build:web` | Production build of the web app |
| `npm run lint:web` | ESLint check |
| `npm run docker:prod` | Launch full production stack |
| `npm run docker:prod:down` | Stop production stack |
| `npm run prisma:generate` | Regenerate Prisma Client |
| `npm run prisma:migrate` | Run Prisma migrations (dev) |
| `npm run prisma:seed` | Seed demo data |

---

## Demo Assets

| File | Description |
|------|-------------|
| `docs/demo-pipeline.json` | Example pipeline graph JSON |
| `apps/web/public/sample-data/customers.csv` | Sample CSV for the demo pipeline |
| `docs/safe-transform-example.py` | Example Python transform code |
| `docs/ai-example.json` | AI request/response example |
| `docs/schedule-example.json` | Scheduled run configuration example |

---

## Production Checklist

Before deploying to a real environment:

- [ ] Replace all placeholder secrets in `.env.production`
- [ ] Place the web app behind TLS (reverse proxy or cloud load balancer)
- [ ] Use managed PostgreSQL and Redis for high availability
- [ ] Store secrets in a proper secret manager (not env files)
- [ ] Configure persistent object storage (S3/GCS) instead of local disk
- [ ] Add centralized logging and error monitoring (Sentry, Datadog, etc.)
- [ ] Set up database backups and retention policies
- [ ] Restrict network access to internal services (worker, Redis, Postgres)
- [ ] Rotate or disable demo credentials in production
- [ ] Enable rate limiting on public endpoints
- [ ] Configure CORS if the frontend and API are on different domains
- [ ] Set `RUN_DB_SEED=true` only on first deploy, then disable it

---

## Troubleshooting

### Common issues

**Containers fail to start on first boot**
The web container waits for Postgres, Redis, and the worker to be healthy. If Postgres takes too long to initialize, increase the `start_period` in `docker-compose.yml`.

**"Module not found" errors in the worker**
Ensure `PYTHONPATH` is set to `/app/apps/worker` in the Docker environment. This is configured automatically in the compose files.

**Prisma migration errors**
If the database schema is out of sync, run:
```bash
npx prisma migrate reset --schema apps/web/prisma/schema.prisma
```
This will drop and recreate the database (development only).

**AI features return fallback responses**
Set `OPENROUTER_API_KEY` in your environment. Without it, the AI endpoints return deterministic fallback responses.

### Rebuild from scratch

```bash
docker compose down -v    # Remove volumes (deletes data!)
docker compose up --build
```

---

## Contributing

1. Fork the repository
2. Create a feature branch: `git checkout -b feature/my-feature`
3. Make your changes
4. Run verification: `npm run lint:web && npm run build:web && python3 -m pytest apps/worker/tests`
5. Commit and push
6. Open a pull request

### Code organization conventions

- **Web app**: Next.js App Router with route handlers in `app/api/`, React components in `components/`, and business logic in `lib/`
- **Worker**: FastAPI with executors in `app/executors/`, services in `app/services/`, and core utilities in `app/core/`
- **Shared types**: Zod schemas and TypeScript types in `packages/types/src/`

---

## Limitations

- Auth uses credentials-based NextAuth (no OAuth providers yet)
- File storage is local disk (no S3/GCS integration yet)
- Python sandbox is best-effort AST validation, not full container-grade isolation
- No real-time run streaming (polling-based status updates)
- Single-node Celery worker (no horizontal scaling configuration)

---

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file.
