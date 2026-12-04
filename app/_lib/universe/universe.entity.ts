import { pgTable, varchar } from "drizzle-orm/pg-core";

export const universeTable = pgTable("universe", {
  code: varchar().primaryKey(),
  name: varchar().notNull(),
  icon: varchar(),
});

export type Universe = typeof universeTable.$inferSelect;
