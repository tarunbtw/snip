import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { db, isDatabaseConnected, memoryStore } from '../db/index.js';
import * as schema from '../db/schema.js';
import type { FastifyRequest } from 'fastify';

const isGoogleConfigured = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
);

export const auth = betterAuth({
  database: isDatabaseConnected
    ? drizzleAdapter(db, {
        provider: 'pg',
        schema: {
          user: schema.users,
          session: schema.sessions,
          account: schema.accounts,
          verification: schema.verifications,
        },
      })
    : undefined,
  socialProviders: {
    google: {
      clientId: process.env.GOOGLE_CLIENT_ID || 'mock-google-client-id',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || 'mock-google-client-secret',
      enabled: isGoogleConfigured,
    },
  },
  secret: process.env.BETTER_AUTH_SECRET || 'oxlinks-production-secret-key-zinc-monochrome-2026',
  baseURL: process.env.BETTER_AUTH_URL || 'http://localhost:5000',
});

// ponytail: single session resolver function used across all routes
export async function getAuthUser(req: FastifyRequest): Promise<{ id: string; name: string; email: string } | null> {
  try {
    // 1. Try Better Auth session
    const session = await auth.api.getSession({
      headers: req.headers as unknown as Headers,
    });
    if (session?.user) {
      return {
        id: session.user.id,
        name: session.user.name,
        email: session.user.email,
      };
    }

    // 2. Local development mock header fallback (e.g. x-mock-user-id or test session)
    const mockUserId = req.headers['x-mock-user-id'] as string;
    if (mockUserId) {
      return {
        id: mockUserId,
        name: (req.headers['x-mock-user-name'] as string) || 'Developer',
        email: (req.headers['x-mock-user-email'] as string) || 'dev@example.com',
      };
    }

    // Check cookie for local dev mock session
    const cookies = req.headers.cookie;
    if (cookies?.includes('oxlinks_dev_user=')) {
      const match = cookies.match(/oxlinks_dev_user=([^;]+)/);
      if (match) {
        const decoded = JSON.parse(decodeURIComponent(match[1]));
        return decoded;
      }
    }

    return null;
  } catch {
    return null;
  }
}

