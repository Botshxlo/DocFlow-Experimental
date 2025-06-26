// lib/auth.ts
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { organization } from "better-auth/plugins/organization";
import { db } from "./db";
import { schema } from "./schema";
import { eq } from "drizzle-orm";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: schema,
    usePlural: false,
  }),

  emailAndPassword: {
    enabled: true,
    requireEmailVerification: false, // Set to false for easier testing
  },

  account: {
    accountLinking: {
      enabled: true,
      trustedProviders: ["github", "google"], // Auto-link GitHub if email matches
      updateUserInfoOnLink: true, // Update user info when linking
      allowDifferentEmails: true, // 🔑 This is the key setting!
    },
  },

  socialProviders: {
    google: {
      clientId: process.env.NEXT_GOOGLE_CLIENT_ID!,
      clientSecret: process.env.NEXT_GOOGLE_CLIENT_SECRET!,
    },
    github: {
      clientId: process.env.NEXT_GITHUB_CLIENT_ID as string,
      clientSecret: process.env.NEXT_GITHUB_CLIENT_SECRET as string,
      scope: ["user:email", "repo", "admin:repo_hook", "read:org"],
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

  plugins: [
    organization({
      allowUserToCreateOrganization: true,
      organizationLimit: 5, // Max organizations per user
      membershipLimit: 50, // Max members per organization
      invitationExpiresIn: 48 * 60 * 60, // 48 hours
      creatorRole: "owner", // User who creates org becomes owner
    }),
  ],
});

// Helper function to get GitHub access token using Drizzle
export async function getGitHubAccessToken(req: Request) {
  const session = await auth.api.getSession(req);

  if (!session) {
    throw new Error("Unauthorized");
  }

  const userId = session.user.id;

  const githubAccount = await db.query.account.findFirst({
    where:
      eq(schema.account.userId, userId) &&
      eq(schema.account.providerId, "github"),
  });

  return githubAccount?.accessToken;
}

export type Session = typeof auth.$Infer.Session;

// Export db for use in other files
export { db };
