import "server-only";

import { drizzle } from "drizzle-orm/node-postgres";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("Database configuration missing – check .env.local");
}

export const db = drizzle(databaseUrl);
