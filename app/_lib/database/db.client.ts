import "server-only";

import { drizzle } from "drizzle-orm/node-postgres";
import * as actSchema from "@lib/act/act.entity";
import * as adventureSchema from "@lib/adventure/adventure.entity";
import * as chapterSchema from "@lib/chapter/chapter.entity";
import * as locationSchema from "@lib/location/location.entity";
import * as universeSchema from "@lib/universe/universe.entity";
import * as relations from "@lib/database/relations";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("Database configuration missing – check .env.local");
}

/** Every table and its relations, so `db.query` can read nested data */
export const db = drizzle(databaseUrl, {
  schema: {
    ...actSchema,
    ...adventureSchema,
    ...chapterSchema,
    ...locationSchema,
    ...universeSchema,
    ...relations,
  },
});
