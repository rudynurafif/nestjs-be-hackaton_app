import { betterAuth } from 'better-auth';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import type { PrismaClient } from '../../generated/prisma/client';

/**
 * Builds the Better Auth instance from an injected Prisma client.
 *
 * Constructed via a factory (not a module-level singleton) so the Better Auth
 * Prisma adapter reuses the DI-managed PrismaService instead of a freshly
 * instantiated client — honoring the project's "never `new PrismaClient()`"
 * rule. `BETTER_AUTH_SECRET` and `BETTER_AUTH_URL` are read from the
 * environment by Better Auth, so they are not set here.
 */
export const createAuth = (prisma: PrismaClient) =>
  betterAuth({
    database: prismaAdapter(prisma, { provider: 'postgresql' }),
    emailAndPassword: { enabled: true },
    user: {
      additionalFields: {
        // Application role. `input: false` keeps it out of the sign-up payload,
        // so it always lands on the DB default (PARTICIPANT) and can only be
        // changed server-side later (e.g. by an admin flow).
        role: {
          type: 'string',
          required: false,
          defaultValue: 'PARTICIPANT',
          input: false,
        },
      },
    },
    trustedOrigins: [process.env.BETTER_AUTH_URL ?? 'http://localhost:3000'],
  });

export type Auth = ReturnType<typeof createAuth>;
