import type { FastifyPluginAsync } from 'fastify';
import { db, isDatabaseConnected, memoryStore } from '../db/index.js';
import * as schema from '../db/schema.js';
import { eq, desc, inArray } from 'drizzle-orm';
import { getAuthUser } from '../lib/auth.js';

export const analyticsRoutes: FastifyPluginAsync = async (fastify) => {
  fastify.get('/dashboard', async (req, reply) => {
    const user = await getAuthUser(req);
    if (!user) {
      return reply.status(401).send({ error: 'Unauthorized' });
    }

    let userUrls: schema.Url[] = [];
    let userClicks: schema.Click[] = [];

    if (isDatabaseConnected) {
      userUrls = await db
        .select()
        .from(schema.urls)
        .where(eq(schema.urls.userId, user.id))
        .orderBy(desc(schema.urls.createdAt));

      const urlIds = userUrls.map((u) => u.id);
      if (urlIds.length > 0) {
        userClicks = await db
          .select()
          .from(schema.clicks)
          .where(inArray(schema.clicks.urlId, urlIds))
          .orderBy(desc(schema.clicks.timestamp));
      }
    } else {
      userUrls = await memoryStore.getUrlsByUserId(user.id);
      userClicks = await memoryStore.getClicksForUser(user.id);
    }

    const totalLinks = userUrls.length;
    const totalClicks = userUrls.reduce((sum, u) => sum + u.clicks, 0);
    const avgClicks = totalLinks > 0 ? Math.round((totalClicks / totalLinks) * 10) / 10 : 0;
    const now = new Date();
    const activeLinks = userUrls.filter((u) => !u.expiresAt || u.expiresAt > now).length;

    // 30 days clicks over time
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const clicksOverTimeMap: Record<string, number> = {};

    for (let i = 29; i >= 0; i--) {
      const d = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const key = d.toISOString().split('T')[0];
      clicksOverTimeMap[key] = 0;
    }

    userClicks.forEach((c) => {
      if (c.timestamp >= thirtyDaysAgo) {
        const key = c.timestamp.toISOString().split('T')[0];
        if (clicksOverTimeMap[key] !== undefined) {
          clicksOverTimeMap[key]++;
        }
      }
    });

    const chartData = Object.entries(clicksOverTimeMap).map(([date, clicks]) => ({
      date,
      clicks,
    }));

    // Top links
    const topLinks = [...userUrls]
      .sort((a, b) => b.clicks - a.clicks)
      .slice(0, 5)
      .map((u) => ({
        id: u.id,
        shortCode: u.shortCode,
        originalUrl: u.originalUrl,
        clicks: u.clicks,
      }));

    // Distributions
    const browsers: Record<string, number> = {};
    const devices: Record<string, number> = {};
    const referrers: Record<string, number> = {};

    userClicks.forEach((c) => {
      browsers[c.browser || 'Unknown'] = (browsers[c.browser || 'Unknown'] || 0) + 1;
      devices[c.device || 'Desktop'] = (devices[c.device || 'Desktop'] || 0) + 1;
      referrers[c.referrer || 'Direct'] = (referrers[c.referrer || 'Direct'] || 0) + 1;
    });

    return {
      totalLinks,
      totalClicks,
      avgClicks,
      activeLinks,
      chartData,
      topLinks,
      recentClicks: userClicks.slice(0, 10),
      browsers: Object.entries(browsers).map(([name, value]) => ({ name, value })),
      devices: Object.entries(devices).map(([name, value]) => ({ name, value })),
      referrers: Object.entries(referrers).map(([name, value]) => ({ name, value })),
    };
  });
};

