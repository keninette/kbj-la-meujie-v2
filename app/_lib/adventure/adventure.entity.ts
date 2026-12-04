import { integer, pgTable, varchar } from "drizzle-orm/pg-core";
import { Universe, universeTable } from "@lib/universe/universe.entity";

export const adventureTable = pgTable("adventure", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: varchar().notNull(),
  uuid: varchar().notNull().unique(),
  universeCode: varchar("universe_code").references(() => universeTable.code),
});

export type Adventure = Omit<
  typeof adventureTable.$inferSelect,
  "universeCode"
> & {
  universe: Universe | null;
};
