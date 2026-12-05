import { integer, pgTable, varchar } from "drizzle-orm/pg-core";
import { adventureTable } from "@lib/adventure/adventure.entity";

export const actTable = pgTable("act", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: varchar().notNull(),
  adventureId: integer("adventure_id")
    .notNull()
    .references(() => adventureTable.id),
});

export type Act = typeof actTable.$inferSelect;
