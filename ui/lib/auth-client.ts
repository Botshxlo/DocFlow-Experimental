// lib/auth-client.ts
import { magicLinkClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient({
  baseURL: process.env.BETTER_AUTH_URL || "http://localhost:3000",
  plugins: [magicLinkClient()],
});

export const { signIn, signOut, signUp, useSession, getSession } = authClient;
