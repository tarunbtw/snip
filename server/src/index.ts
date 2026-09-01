import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import cookie from '@fastify/cookie';
import rateLimit from '@fastify/rate-limit';
import { urlRoutes } from './routes/urls.js';
import { analyticsRoutes } from './routes/analytics.js';
import { redirectRoutes } from './routes/redirect.js';
import { auth, getAuthUser } from './lib/auth.js';
import { isDatabaseConnected } from './db/index.js';
import { isUpstashConnected } from './lib/redis.js';

const PORT = parseInt(process.env.PORT || '5000', 10);
const HOST = process.env.HOST || '0.0.0.0';

async function bootstrap() {
  const fastify = Fastify({
    logger: {
      level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    },
  });

  // CORS configuration
  await fastify.register(cors, {
    origin: ['http://localhost:5173', 'http://localhost:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  });

  // Cookie plugin
  await fastify.register(cookie);

  // Global rate limiter
  await fastify.register(rateLimit, {
    max: 120,
    timeWindow: '1 minute',
  });

  // Health check
  fastify.get('/api/health', async () => {
    return {
      status: 'ok',
      service: 'oxlinks',
      timestamp: new Date().toISOString(),
      database: isDatabaseConnected ? 'neon-connected' : 'memory-fallback',
      redis: isUpstashConnected ? 'upstash-connected' : 'memory-fallback',
    };
  });

  // Better Auth handler
  fastify.all('/api/auth/*', async (req, reply) => {
    try {
      const url = new URL(req.url, `http://${req.headers.host}`);
      const headers = new Headers();
      for (const [k, v] of Object.entries(req.headers)) {
        if (v !== undefined) {
          if (Array.isArray(v)) {
            v.forEach((val) => headers.append(k, val));
          } else {
            headers.set(k, String(v));
          }
        }
      }

      const body = ['POST', 'PUT', 'PATCH'].includes(req.method)
        ? JSON.stringify(req.body)
        : undefined;

      const request = new Request(url.toString(), {
        method: req.method,
        headers,
        body,
      });

      const response = await auth.handler(request);

      reply.status(response.status);
      response.headers.forEach((value, key) => {
        reply.header(key, value);
      });

      const data = await response.text();
      return reply.send(data ? JSON.parse(data) : undefined);
    } catch (err: any) {
      fastify.log.error(err);
      return reply.status(500).send({ error: 'Auth handler error' });
    }
  });

  // Current user route
  fastify.get('/api/auth/me', async (req, reply) => {
    const user = await getAuthUser(req);
    if (!user) {
      return reply.status(401).send({ user: null });
    }
    return { user };
  });

  // Development bypass login (for instant local testing without live Google OAuth keys)
  fastify.post<{ Body: { email?: string; name?: string } }>('/api/auth/dev-login', async (req, reply) => {
    const email = req.body?.email || 'demo@oxlinks.dev';
    const name = req.body?.name || 'Oxlinks Explorer';
    const user = { id: `usr_${Date.now()}`, name, email };

    reply.setCookie('oxlinks_dev_user', JSON.stringify(user), {
      path: '/',
      httpOnly: false,
      sameSite: 'lax',
      maxAge: 30 * 24 * 60 * 60,
    });

    return { user };
  });

  fastify.post('/api/auth/dev-logout', async (req, reply) => {
    reply.clearCookie('oxlinks_dev_user', { path: '/' });
    return { success: true };
  });

  // API Routes
  await fastify.register(urlRoutes, { prefix: '/api/urls' });
  await fastify.register(analyticsRoutes, { prefix: '/api/analytics' });

  // Redirect Route (at root)
  await fastify.register(redirectRoutes);

  try {
    await fastify.listen({ port: PORT, host: HOST });
    console.log(`✓ oxlinks server listening on http://${HOST}:${PORT}`);
    console.log(`  Database: ${isDatabaseConnected ? 'Neon Connected' : 'Local Memory Store'}`);
    console.log(`  Redis:    ${isUpstashConnected ? 'Upstash Connected' : 'Local Memory Cache'}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

bootstrap();

