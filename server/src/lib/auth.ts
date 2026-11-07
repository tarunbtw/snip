import { betterAuth } from 'better-auth';
import { drizzleAdapter } from 'better-auth/adapters/drizzle';
import { db, isDatabaseConnected, memoryStore } from '../db/index.js';
import * as schema from '../db/schema.js';
import type { FastifyRequest } from 'fastify';

const isGoogleConfigured = Boolean(
  process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET
);

const authSecret = process.env.BETTER_AUTH_SECRET;
if (process.env.NODE_ENV === 'production' && !authSecret) {
  throw new Error('FATAL: BETTER_AUTH_SECRET environment variable is required in production.');
}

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
      clientId: process.env.GOOGLE_CLIENT_ID || '',
      clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
      enabled: isGoogleConfigured,
    },
  },
  secret: authSecret || 'oxlinks-development-secret-key-change-in-production',
  baseURL: process.env.BETTER_AUTH_URL || 'http://localhost:5001',
});

// Production session resolver: verifies real Better Auth session
export async function getAuthUser(req: FastifyRequest): Promise<{ id: string; name: string; email: string } | null> {
  try {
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
    return null;
  } catch {
    return null;
  }
}

