import { Redis } from '@upstash/redis';

const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

export const isUpstashConnected = Boolean(upstashUrl && upstashToken);

const upstashClient = isUpstashConnected
  ? new Redis({ url: upstashUrl!, token: upstashToken! })
  : null;

// ponytail: in-memory fallback cache with TTL for local testing when Upstash env vars are missing
class MemoryCache {
  private store = new Map<string, { value: any; expiresAt?: number }>();

  async get<T>(key: string): Promise<T | null> {
    const item = this.store.get(key);
    if (!item) return null;
    if (item.expiresAt && item.expiresAt < Date.now()) {
      this.store.delete(key);
      return null;
    }
    return item.value as T;
  }

  async set(key: string, value: any, opts?: { ex?: number }): Promise<'OK'> {
    const expiresAt = opts?.ex ? Date.now() + opts.ex * 1000 : undefined;
    this.store.set(key, { value, expiresAt });
    return 'OK';
  }

  async del(key: string): Promise<number> {
    return this.store.delete(key) ? 1 : 0;
  }

  async incr(key: string): Promise<number> {
    const current = (await this.get<number>(key)) || 0;
    const next = current + 1;
    await this.set(key, next);
    return next;
  }
}

const memoryCache = new MemoryCache();

export const cache = {
  async get<T>(key: string): Promise<T | null> {
    if (upstashClient) {
      try {
        return await upstashClient.get<T>(key);
      } catch (err) {
        console.warn('Upstash get error, falling back to local cache:', err);
      }
    }
    return memoryCache.get<T>(key);
  },

  async set(key: string, value: any, opts?: { ex?: number }): Promise<'OK'> {
    if (upstashClient) {
      try {
        if (opts?.ex) {
          await upstashClient.set(key, value, { ex: opts.ex });
        } else {
          await upstashClient.set(key, value);
        }
        return 'OK';
      } catch (err) {
        console.warn('Upstash set error, falling back to local cache:', err);
      }
    }
    return memoryCache.set(key, value, opts);
  },

  async del(key: string): Promise<number> {
    if (upstashClient) {
      try {
        return await upstashClient.del(key);
      } catch (err) {
        console.warn('Upstash del error, falling back to local cache:', err);
      }
    }
    return memoryCache.del(key);
  },

  async incr(key: string): Promise<number> {
    if (upstashClient) {
      try {
        return await upstashClient.incr(key);
      } catch (err) {
        console.warn('Upstash incr error, falling back to local cache:', err);
      }
    }
    return memoryCache.incr(key);
  },
};

