# oxlinks. — Production URL Shortener Service

A minimal, production-grade URL shortener service built with **TypeScript**, **Fastify**, **React 19**, **Tailwind CSS v4**, **shadcn Monochrome Zinc**, **Better Auth**, **Upstash Redis**, and **Neon PostgreSQL**.

---

## ⚡ Highlights

- **Sub-2ms Redirects**: Edge caching with Upstash Redis (`GET /:code` returns 302 directly from Redis cache).
- **Asynchronous Click Analytics**: Non-blocking background click logging tracks IP, country, device, browser, and referrer without stalling the redirect response.
- **Monochrome Zinc Design**: Clean, minimal black-and-white theme using shadcn/ui primitives.
- **Google OAuth Authentication**: Powered by Better Auth with session management and development test sessions.
- **Instant QR Code Generation**: High-contrast, scan-ready QR codes with one-click PNG downloads.
- **Rate Limiting & Security**: Sliding window rate limiting on shortening endpoints and strict SSRF loopback protections.
- **Zero-Config Local Run**: Automatic in-memory fallback stores for DB and Redis if cloud credentials are not supplied.

---

## 🛠️ Tech Stack

- **Backend**: Fastify v5, TypeScript, Drizzle ORM, `@neondatabase/serverless`, `@upstash/redis`, Better Auth, `ua-parser-js`, `nanoid`.
- **Frontend**: React 19, Vite, TypeScript, Tailwind CSS v4, Lucide React, Radix UI.
- **Package Manager**: `npm` workspaces.

---

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Copy environment file (optional for cloud connections)
cp .env.example .env

# 3. Start development servers (frontend on :5173, backend on :5000)
npm run dev
```

---

## ⚙️ Environment Variables

| Variable | Description |
|---|---|
| `DATABASE_URL` | Neon PostgreSQL pooled connection string |
| `UPSTASH_REDIS_REST_URL` | Upstash Redis REST endpoint |
| `UPSTASH_REDIS_REST_TOKEN` | Upstash Redis REST access token |
| `GOOGLE_CLIENT_ID` | Google OAuth Client ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth Client Secret |
| `BETTER_AUTH_SECRET` | Secret key for signing session tokens |
| `BETTER_AUTH_URL` | Application base URL (`http://localhost:5000`) |

---

## 📜 License

MIT License. Built with care by [tarunbtw](https://github.com/tarunbtw/oxlinks).
