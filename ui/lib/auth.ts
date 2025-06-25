// lib/auth.ts
import { betterAuth } from "better-auth";
import { Kysely, PostgresDialect } from "kysely";
import { Pool } from "pg";
import { DB } from '@/lib/generated-db';

// Create the pool for Better Auth
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

// Create separate Kysely instance for our own queries
export const db = new Kysely<DB>({
  dialect: new PostgresDialect({
    pool: new Pool({
      connectionString: process.env.DATABASE_URL,
    }),
  }),
});

// Better Auth uses the pool directly
export const auth = betterAuth({
  database: pool, // Use pool, not Kysely instance

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false, // Set to false for easier testing
  },

  socialProviders: {
    google: {
      clientId: process.env.NEXT_GOOGLE_CLIENT_ID!,
      clientSecret: process.env.NEXT_GOOGLE_CLIENT_SECRET!,
    },
    github: {
      clientId: process.env.NEXT_GITHUB_CLIENT_ID as string,
      clientSecret: process.env.NEXT_GITHUB_CLIENT_SECRET as string,
      scope: ['user:email', 'repo', 'admin:repo_hook', 'read:org'],
    },
  },

  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // 24 hours
  },

  emailVerification: {
    sendVerificationEmail: async ({ user, url }) => {
      console.log(`Send verification email to ${user.email}: ${url}`);
      // For now just log - we'll implement real email later
    },
  },
});

export async function getGitHubAccessToken(req: Request) {
  const session = await auth.api.getSession(req);

  if (!session) {
    throw new Error("Unauthorized");
  }

  const userId = session.user.id;

  const githubAccount = await db.selectFrom("account")
    .selectAll()
    .where("account.userId", "=", userId)
    .where("account.providerId", "=", "github")
    .executeTakeFirst();

  const githubToken = githubAccount?.accessToken;

  return githubToken;
}

export type Session = typeof auth.$Infer.Session;