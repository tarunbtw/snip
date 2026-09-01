import { neon, Pool } from '@neondatabase/serverless';
import { drizzle } from 'drizzle-orm/neon-http';
import * as schema from './schema.js';

const connectionString = process.env.DATABASE_URL;

// ponytail: Neon HTTP connection when DATABASE_URL is set, in-memory store fallback for zero-config local dev
export const isDatabaseConnected = Boolean(connectionString);

export const db = connectionString
  ? drizzle(neon(connectionString), { schema })
  : (null as unknown as ReturnType<typeof drizzle<typeof schema>>);

// Fallback in-memory store for local development without DB credentials
export class MemoryStore {
  urls = new Map<string, schema.Url>();
  clicks = new Map<string, schema.Click[]>();
  users = new Map<string, schema.User>();
  sessions = new Map<string, schema.User>();

  async createUrl(url: schema.Url) {
    this.urls.set(url.id, url);
    return url;
  }

  async getUrlByCode(code: string) {
    for (const url of this.urls.values()) {
      if (url.shortCode === code) return url;
    }
    return null;
  }

  async getUrlsByUserId(userId: string) {
    return Array.from(this.urls.values())
      .filter((u) => u.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async deleteUrl(id: string, userId: string) {
    const url = this.urls.get(id);
    if (!url || url.userId !== userId) return false;
    this.urls.delete(id);
    this.clicks.delete(id);
    return true;
  }

  async incrementClicks(urlId: string, click: schema.Click) {
    const url = this.urls.get(urlId);
    if (url) {
      url.clicks += 1;
      url.updatedAt = new Date();
    }
    const list = this.clicks.get(urlId) || [];
    list.push(click);
    this.clicks.set(urlId, list);
  }

  async getClicksForUser(userId: string) {
    const userUrls = await this.getUrlsByUserId(userId);
    const allClicks: schema.Click[] = [];
    for (const url of userUrls) {
      const c = this.clicks.get(url.id) || [];
      allClicks.push(...c);
    }
    return allClicks;
  }
}

export const memoryStore = new MemoryStore();

