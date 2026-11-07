import type { FastifyPluginAsync } from 'fastify';
import { db, isDatabaseConnected, memoryStore } from '../db/index.js';
import * as schema from '../db/schema.js';
import { eq, desc } from 'drizzle-orm';
import { cache } from '../lib/redis.js';
import { generateShortCode, generateId, isValidCustomCode, isReservedSlug, validateUrl } from '../lib/shortener.js';
import { getAuthUser } from '../lib/auth.js';

export const urlRoutes: FastifyPluginAsync = async (fastify) => {
  // POST /api/urls/shorten — create short link
  fastify.post<{
    Body: { url?: string; customCode?: string };
  }>('/shorten', {
    config: {
      rateLimit: {
        max: 30,
        timeWindow: '1 minute',
      },
    },
  }, async (req, reply) => {
    const { url, customCode } = req.body || {};

    if (!url) {
      return reply.status(400).send({ error: 'URL is required' });
    }

    const validation = validateUrl(url);
    if (!validation.valid || !validation.normalized) {
      return reply.status(400).send({ error: validation.error || 'Invalid URL' });
    }

    const originalUrl = validation.normalized;
    let shortCode = customCode?.trim();

    if (shortCode) {
      if (isReservedSlug(shortCode)) {
        return reply.status(400).send({
          error: 'This alias is reserved for system use. Please choose another.',
        });
      }

      if (!isValidCustomCode(shortCode)) {
        return reply.status(400).send({
          error: 'Custom code must be 3-30 characters containing only letters, numbers, hyphens, and underscores',
        });
      }

      // Check collision
      if (isDatabaseConnected) {
        const existing = await db
          .select()
          .from(schema.urls)
          .where(eq(schema.urls.shortCode, shortCode))
          .limit(1);
        if (existing.length > 0) {
          return reply.status(409).send({ error: 'Custom short code is already in use' });
        }
      } else {
        const existing = await memoryStore.getUrlByCode(shortCode);
        if (existing) {
          return reply.status(409).send({ error: 'Custom short code is already in use' });
        }
      }
    } else {
      // Auto-generate code with collision retry
      let attempts = 0;
      while (attempts < 5) {
        shortCode = generateShortCode();
        let exists = false;
        if (isDatabaseConnected) {
          const res = await db
            .select()
            .from(schema.urls)
            .where(eq(schema.urls.shortCode, shortCode))
            .limit(1);
          exists = res.length > 0;
        } else {
          exists = Boolean(await memoryStore.getUrlByCode(shortCode));
        }
        if (!exists) break;
        attempts++;
      }
    }

    const user = await getAuthUser(req);
    const id = generateId(12);
    // Unauthenticated links expire in 30 days; authenticated links are permanent
    const expiresAt = user ? null : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);

    const newUrl: schema.Url = {
      id,
      shortCode: shortCode!,
      originalUrl,
      userId: user?.id || null,
      clicks: 0,
      expiresAt,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    if (isDatabaseConnected) {
      await db.insert(schema.urls).values(newUrl);
    } else {
      await memoryStore.createUrl(newUrl);
    }

    // Expiration-aware Redis cache TTL (max 24h, or bounded by expiration)
    const maxTtl = 86400;
    let cacheTtl = maxTtl;
    if (expiresAt) {
      const remainingSec = Math.floor((expiresAt.getTime() - Date.now()) / 1000);
      cacheTtl = remainingSec > 0 ? Math.min(maxTtl, remainingSec) : 0;
    }
    if (cacheTtl > 0) {
      await cache.set(`url:${shortCode}`, originalUrl, { ex: cacheTtl });
    }

    const host = req.headers.host || 'localhost:5001';
    const protocol = req.headers['x-forwarded-proto'] || 'http';
    const shortUrl = `${protocol}://${host}/${shortCode}`;

    return reply.status(201).send({
      id: newUrl.id,
      shortCode: newUrl.shortCode,
      originalUrl: newUrl.originalUrl,
      shortUrl,
      clicks: 0,
      expiresAt: newUrl.expiresAt,
      createdAt: newUrl.createdAt,
    });
  });

  // GET /api/urls — list URLs for current user
  fastify.get('/', async (req, reply) => {
    const user = await getAuthUser(req);
    if (!user) {
      return reply.status(401).send({ error: 'Unauthorized' });
    }

    let userUrls: schema.Url[] = [];
    if (isDatabaseConnected) {
      userUrls = await db
        .select()
        .from(schema.urls)
        .where(eq(schema.urls.userId, user.id))
        .orderBy(desc(schema.urls.createdAt));
    } else {
      userUrls = await memoryStore.getUrlsByUserId(user.id);
    }

    const host = req.headers.host || 'localhost:5001';
    const protocol = req.headers['x-forwarded-proto'] || 'http';

    return userUrls.map((u) => ({
      id: u.id,
      shortCode: u.shortCode,
      originalUrl: u.originalUrl,
      shortUrl: `${protocol}://${host}/${u.shortCode}`,
      clicks: u.clicks,
      createdAt: u.createdAt,
      expiresAt: u.expiresAt,
    }));
  });

  // GET /api/urls/:id/stats — detailed stats for a specific URL
  fastify.get<{ Params: { id: string } }>('/:id/stats', async (req, reply) => {
    const user = await getAuthUser(req);
    if (!user) {
      return reply.status(401).send({ error: 'Unauthorized' });
    }

    const { id } = req.params;
    let urlRecord: schema.Url | null = null;
    let urlClicks: schema.Click[] = [];

    if (isDatabaseConnected) {
      const rows = await db
        .select()
        .from(schema.urls)
        .where(eq(schema.urls.id, id))
        .limit(1);
      if (rows.length === 0 || rows[0].userId !== user.id) {
        return reply.status(404).send({ error: 'URL not found or unauthorized' });
      }
      urlRecord = rows[0];
      urlClicks = await db
        .select()
        .from(schema.clicks)
        .where(eq(schema.clicks.urlId, id))
        .orderBy(desc(schema.clicks.timestamp));
    } else {
      const u = memoryStore.urls.get(id);
      if (!u || u.userId !== user.id) {
        return reply.status(404).send({ error: 'URL not found or unauthorized' });
      }
      urlRecord = u;
      urlClicks = (memoryStore.clicks.get(id) || []).slice().reverse();
    }

    const host = req.headers.host || 'localhost:5001';
    const protocol = req.headers['x-forwarded-proto'] || 'http';
    const shortUrl = `${protocol}://${host}/${urlRecord.shortCode}`;

    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const clicksOverTimeMap: Record<string, number> = Object.fromEntries(
      Array.from({ length: 30 }, (_, i) => [
        new Date(Date.now() - (29 - i) * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        0,
      ])
    );

    urlClicks.forEach((c) => {
      const ts = new Date(c.timestamp);
      if (ts >= thirtyDaysAgo) {
        const key = ts.toISOString().split('T')[0];
        if (clicksOverTimeMap[key] !== undefined) {
          clicksOverTimeMap[key]++;
        }
      }
    });

    const chartData = Object.entries(clicksOverTimeMap).map(([date, clicks]) => ({
      date,
      clicks,
    }));

    const browsers: Record<string, number> = {};
    const devices: Record<string, number> = {};
    const referrers: Record<string, number> = {};

    urlClicks.forEach((c) => {
      browsers[c.browser || 'Unknown'] = (browsers[c.browser || 'Unknown'] || 0) + 1;
      devices[c.device || 'Desktop'] = (devices[c.device || 'Desktop'] || 0) + 1;
      referrers[c.referrer || 'Direct'] = (referrers[c.referrer || 'Direct'] || 0) + 1;
    });

    return {
      url: {
        id: urlRecord.id,
        shortCode: urlRecord.shortCode,
        originalUrl: urlRecord.originalUrl,
        shortUrl,
        clicks: urlRecord.clicks,
        createdAt: urlRecord.createdAt,
        expiresAt: urlRecord.expiresAt,
      },
      chartData,
      recentClicks: urlClicks.slice(0, 20),
      browsers: Object.entries(browsers).map(([name, value]) => ({ name, value })),
      devices: Object.entries(devices).map(([name, value]) => ({ name, value })),
      referrers: Object.entries(referrers).map(([name, value]) => ({ name, value })),
    };
  });

  // DELETE /api/urls/:id — delete a URL
  fastify.delete<{ Params: { id: string } }>('/:id', async (req, reply) => {
    const user = await getAuthUser(req);
    if (!user) {
      return reply.status(401).send({ error: 'Unauthorized' });
    }

    const { id } = req.params;
    let shortCodeToDelete: string | null = null;

    if (isDatabaseConnected) {
      const existing = await db
        .select()
        .from(schema.urls)
        .where(eq(schema.urls.id, id))
        .limit(1);

      if (existing.length === 0 || existing[0].userId !== user.id) {
        return reply.status(404).send({ error: 'URL not found or unauthorized' });
      }
      shortCodeToDelete = existing[0].shortCode;
      await db.delete(schema.urls).where(eq(schema.urls.id, id));
    } else {
      const url = memoryStore.urls.get(id);
      if (!url || url.userId !== user.id) {
        return reply.status(404).send({ error: 'URL not found or unauthorized' });
      }
      shortCodeToDelete = url.shortCode;
      await memoryStore.deleteUrl(id, user.id);
    }

    // Invalidate Redis cache
    if (shortCodeToDelete) {
      await cache.del(`url:${shortCodeToDelete}`);
    }

    return { success: true, message: 'URL deleted' };
  });
};

