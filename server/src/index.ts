import 'dotenv/config';
import Fastify from 'fastify';
import cors from '@fastify/cors';
import cookie from '@fastify/cookie';
import rateLimit from '@fastify/rate-limit';
import fastifyStatic from '@fastify/static';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { urlRoutes } from './routes/urls.js';
import { analyticsRoutes } from './routes/analytics.js';
import { redirectRoutes } from './routes/redirect.js';
import { auth, getAuthUser } from './lib/auth.js';
import { isDatabaseConnected } from './db/index.js';
import { isUpstashConnected } from './lib/redis.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = parseInt(process.env.PORT || '5001', 10);
const HOST = process.env.HOST || '0.0.0.0';

async function bootstrap() {
  const fastify = Fastify({
    logger: {
      level: process.env.NODE_ENV === 'production' ? 'info' : 'debug',
    },
  });

  // CORS configuration
  const allowedOrigins = [
    'http://localhost:5173',
    'http://localhost:3000',
    process.env.CLIENT_URL,
    process.env.FRONTEND_URL,
  ].filter(Boolean) as string[];

  await fastify.register(cors, {
    origin: allowedOrigins,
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

  // API Routes
  await fastify.register(urlRoutes, { prefix: '/api/urls' });
  await fastify.register(analyticsRoutes, { prefix: '/api/analytics' });

  // Redirect Route (at root)
  await fastify.register(redirectRoutes);

  // Serve client production build when present (Unified fullstack deployment)
  const clientDistCandidates = [
    path.resolve(__dirname, '../../client/dist'),
    path.resolve(__dirname, '../client/dist'),
    path.resolve(process.cwd(), 'client/dist'),
    path.resolve(process.cwd(), '../client/dist'),
  ];
  const clientDistPath = clientDistCandidates.find((p) => fs.existsSync(p));

  if (clientDistPath) {
    await fastify.register(fastifyStatic, {
      root: clientDistPath,
      prefix: '/',
      wildcard: false,
    });

    fastify.setNotFoundHandler(async (req, reply) => {
      if (req.url.startsWith('/api')) {
        return reply.status(404).send({ error: 'API route not found' });
      }
      return reply.sendFile('index.html');
    });
  }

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

