import { ConvexHttpClient } from "convex/browser";
import { api } from "@/convex/_generated/api";

if (!process.env.NEXT_PUBLIC_CONVEX_URL) {
  throw new Error("NEXT_PUBLIC_CONVEX_URL environment variable is required");
}

// HTTP client for server-side usage (API routes)
export const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL);
export { api };