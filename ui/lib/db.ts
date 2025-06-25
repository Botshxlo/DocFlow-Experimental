// lib/db.ts
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
});

export const db = drizzle(pool, { schema });

// Export individual tables for easy access
export const {
  user,
  session,
  account,
  verification,
  organization,
  member,
  invitation,
  repository,
} = schema;
