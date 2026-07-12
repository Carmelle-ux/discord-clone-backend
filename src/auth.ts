import 'dotenv/config';
import { betterAuth } from 'better-auth';
import { username } from 'better-auth/plugins';
import { prismaAdapter } from 'better-auth/adapters/prisma';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import * as argon2 from 'argon2';
import { isProductionEnv, isStagingEnv } from './common/helpers';
import { UserStatusEnum } from './common/enums/user-status.enum';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({
  adapter,
});

export const auth = betterAuth({
  baseURL: process.env.BETTER_AUTH_URL || 'http://localhost:3000',
  database: prismaAdapter(prisma, {
    provider: 'postgresql',
  }),
  trustedOrigins: [process.env.FRONTEND_URL || 'http://localhost:5173'],
  advanced: {
    disableCSRFCheck: !isProductionEnv() && !isStagingEnv(),
  },
  emailAndPassword: {
    enabled: true,
    password: {
      hash: async (password: string) => {
        return await argon2.hash(password);
      },
      verify: async ({
        password,
        hash,
      }: {
        password: string;
        hash: string;
      }) => {
        return await argon2.verify(hash, password);
      },
    },
  },
  session: {
    cookieCache: {
      enabled: true,
      maxAge: 5 * 60,
    },
  },
  databaseHooks: {
    session: {
      create: {
        after: async (session) => {
          await prisma.user.update({
            where: { id: session.userId },
            data: { status: UserStatusEnum.ONLINE },
          });
        },
      },
      delete: {
        after: async (session) => {
          // Sign-out (ou expiration) → utilisateur repasse hors ligne
          await prisma.user.update({
            where: { id: session.userId },
            data: { status: UserStatusEnum.OFFLINE },
          });
        },
      },
    },
  },
  plugins: [username()],
});
