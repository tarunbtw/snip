# oxlinks

Production-ready URL shortener with sub-millisecond redirects, edge caching, and real-time click analytics.

## Architecture

- **Routing & API**: Fastify v5 (TypeScript)
- **Data & ORM**: PostgreSQL via Neon Serverless + Drizzle ORM
- **Cache & Edge Lookup**: Upstash Redis (REST) with in-memory fallback for local dev
- **Auth**: Google OAuth via Better Auth (session cookies)
- **Frontend**: React 19, Vite, Tailwind CSS v4, shadcn/ui primitives
- **Monorepo**: npm workspaces (`client`, `server`)

Redirects execute via `GET /:code` directly against the Redis cache (`302 Found`). Click tracking (IP, country, user agent, referrer) runs asynchronously off the critical path so redirect latency stays minimal.

## Getting Started

### Prerequisites

- Node.js >= 20.x
- npm >= 10.x

### Local Development

Zero-config by default: running without `.env` automatically uses in-memory DB and cache fallbacks.

```bash
npm install
npm run dev
```

- Client: `http://localhost:5173`
- Server: `http://localhost:5001`

### Configuration

Copy `.env.example` to `.env` for production or cloud service connections:

```bash
cp .env.example .env
```

| Variable | Description | Default / Requirement |
|---|---|---|
| `PORT` | Server listening port | `5001` |
| `DATABASE_URL` | Neon PostgreSQL connection string | In-memory fallback if unset |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis REST URL | In-memory fallback if unset |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis REST token | In-memory fallback if unset |
| `BETTER_AUTH_SECRET` | 32-byte session signing key (`openssl rand -base64 32`) | Required in production |
| `BETTER_AUTH_URL` | Canonical backend URL | `http://localhost:5001` |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID | Required for auth |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret | Required for auth |
| `CLIENT_URL` | Allowed frontend origin for CORS | `http://localhost:5173` |

## Production & Deployment

### Build & Run (Single Container / VPS)

The Fastify server serves both API endpoints and the compiled SPA bundle (`client/dist`):

```bash
npm run build
npm start
```

### Docker

```bash
docker compose up --build
```

Or build the standalone image:

```bash
docker build -t oxlinks .
docker run -p 5001:5001 --env-file .env oxlinks
```

## API Reference

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/:code` | 302 redirect to original URL | Public |
| `POST` | `/api/urls/shorten` | Shorten URL (optional custom code) | Public / Rate-limited |
| `GET` | `/api/urls` | List authenticated user links | Session |
| `GET` | `/api/urls/:id/stats` | Per-link analytics & click stream | Session (Owner) |
| `DELETE` | `/api/urls/:id` | Delete link & evict cache | Session (Owner) |
| `GET` | `/api/analytics/dashboard`| Aggregate traffic & device metrics | Session |
| `GET` | `/api/health` | Service, DB, and Redis health status | Public |

## License

MIT
