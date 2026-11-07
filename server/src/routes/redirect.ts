import type { FastifyPluginAsync } from 'fastify';
import { db, isDatabaseConnected, memoryStore } from '../db/index.js';
import * as schema from '../db/schema.js';
import { eq, sql } from 'drizzle-orm';
import { cache } from '../lib/redis.js';
import { UAParser } from 'ua-parser-js';
import { generateId, isReservedSlug } from '../lib/shortener.js';

export const redirectRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get<{ Params: { code: string } }>('/:code', async (req, reply) => {
    const { code } = req.params;

    // Ignore static assets, reserved paths, or API prefixes
    if (!code || isReservedSlug(code) || code.startsWith('api')) {
      return reply.callNotFound();
    }

    let targetUrl: string | null = null;
    let urlId: string | null = null;

    // 1. High-speed Redis lookup (< 2ms)
    const cached = await cache.get<string>(`url:${code}`);
    if (cached) {
      targetUrl = cached;
    }

    // 2. Database lookup on cache miss
    let urlRecord: schema.Url | null = null;
    if (!targetUrl) {
      if (isDatabaseConnected) {
        const rows = await db
          .select()
          .from(schema.urls)
          .where(eq(schema.urls.shortCode, code))
          .limit(1);
        if (rows.length > 0) {
          urlRecord = rows[0];
          targetUrl = urlRecord.originalUrl;
          urlId = urlRecord.id;
        }
      } else {
        urlRecord = await memoryStore.getUrlByCode(code);
        if (urlRecord) {
          targetUrl = urlRecord.originalUrl;
          urlId = urlRecord.id;
        }
      }

      if (urlRecord) {
        // Expiration check
        if (urlRecord.expiresAt && urlRecord.expiresAt < new Date()) {
          return reply.status(410).send({ error: 'This link has expired' });
        }
        // Cache in Redis for future hits, bounded by link expiration (max 24h)
        const maxTtl = 86400;
        let cacheTtl = maxTtl;
        if (urlRecord.expiresAt) {
          const remainingSec = Math.floor((new Date(urlRecord.expiresAt).getTime() - Date.now()) / 1000);
          cacheTtl = remainingSec > 0 ? Math.min(maxTtl, remainingSec) : 0;
        }
        if (cacheTtl > 0) {
          await cache.set(`url:${code}`, targetUrl, { ex: cacheTtl });
        }
      }
    }

    if (!targetUrl) {
      return reply.status(404).send({ error: 'Short link not found' });
    }

    // 3. Immediate 302 redirect response
    reply.redirect(targetUrl, 302);

    // 4. Asynchronous click tracking (non-blocking)
    setImmediate(async () => {
      try {
        const userAgentString = req.headers['user-agent'] || '';
        const parser = new UAParser(userAgentString);
        const browser = parser.getBrowser().name || 'Unknown';
        const os = parser.getOS().name || 'Unknown';
        const device = parser.getDevice().type || 'Desktop';
        const referrer = (req.headers.referer || req.headers.referrer || 'Direct') as string;
        const ip = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.ip || 'Unknown';
        const country = (req.headers['cf-ipcountry'] as string) || (req.headers['x-vercel-ip-country'] as string) || 'Unknown';

        // Find urlId if cached hit
        if (!urlId) {
          if (isDatabaseConnected) {
            const rows = await db
              .select({ id: schema.urls.id })
              .from(schema.urls)
              .where(eq(schema.urls.shortCode, code))
              .limit(1);
            if (rows.length > 0) urlId = rows[0].id;
          } else {
            const mem = await memoryStore.getUrlByCode(code);
            if (mem) urlId = mem.id;
          }
        }

        if (urlId) {
          const clickRecord: schema.Click = {
            id: generateId(12),
            urlId,
            shortCode: code,
            timestamp: new Date(),
            ip,
            country,
            city: 'Unknown',
            referrer,
            browser,
            os,
            device,
          };

          if (isDatabaseConnected) {
            await Promise.all([
              db.insert(schema.clicks).values(clickRecord),
              db
                .update(schema.urls)
                .set({
                  clicks: sql`${schema.urls.clicks} + 1`,
                  updatedAt: new Date(),
                })
                .where(eq(schema.urls.id, urlId)),
            ]);
          } else {
            await memoryStore.incrementClicks(urlId, clickRecord);
          }
        }
      } catch (err) {
        console.error('Async click logging error:', err);
      }
    });
  });
};

