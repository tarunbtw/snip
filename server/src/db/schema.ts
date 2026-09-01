import { pgTable, text, timestamp, boolean, integer } from 'drizzle-orm/pg-core';

// Better Auth tables
export const users = pgTable('users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: boolean('email_verified').default(false).notNull(),
  image: text('image'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const sessions = pgTable('sessions', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  token: text('token').notNull().unique(),
  expiresAt: timestamp('expires_at').notNull(),
  ipAddress: text('ip_address'),
  userAgent: text('user_agent'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const accounts = pgTable('accounts', {
  id: text('id').primaryKey(),
  userId: text('user_id').notNull().references(() => users.id, { onDelete: 'cascade' }),
  accountId: text('account_id').notNull(),
  providerId: text('provider_id').notNull(),
  accessToken: text('access_token'),
  refreshToken: text('refresh_token'),
  expiresAt: timestamp('expires_at'),
  password: text('password'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const verifications = pgTable('verifications', {
  id: text('id').primaryKey(),
  identifier: text('identifier').notNull(),
  value: text('value').notNull(),
  expiresAt: timestamp('expires_at').notNull(),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

// Snip core tables
export const urls = pgTable('urls', {
  id: text('id').primaryKey(),
  shortCode: text('short_code').notNull().unique(),
  originalUrl: text('original_url').notNull(),
  userId: text('user_id').references(() => users.id, { onDelete: 'cascade' }),
  clicks: integer('clicks').default(0).notNull(),
  expiresAt: timestamp('expires_at'),
  createdAt: timestamp('created_at').defaultNow().notNull(),
  updatedAt: timestamp('updated_at').defaultNow().notNull(),
});

export const clicks = pgTable('clicks', {
  id: text('id').primaryKey(),
  urlId: text('url_id').notNull().references(() => urls.id, { onDelete: 'cascade' }),
  shortCode: text('short_code').notNull(),
  timestamp: timestamp('timestamp').defaultNow().notNull(),
  ip: text('ip'),
  country: text('country').default('Unknown'),
  city: text('city').default('Unknown'),
  referrer: text('referrer').default('Direct'),
  browser: text('browser').default('Unknown'),
  os: text('os').default('Unknown'),
  device: text('device').default('Desktop'),
});

export type User = typeof users.$inferSelect;
export type Url = typeof urls.$inferSelect;
export type Click = typeof clicks.$inferSelect;

