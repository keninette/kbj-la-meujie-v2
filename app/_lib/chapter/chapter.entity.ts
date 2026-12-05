import { integer, pgTable, varchar } from "drizzle-orm/pg-core";
import { actTable } from "@lib/act/act.entity";
import { locationTable } from "@lib/location/location.entity";

export const chapterTable = pgTable("chapter", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: varchar().notNull(),
  actId: integer("act_id")
    .notNull()
    .references(() => actTable.id),
  locationId: integer("location_id")
    .notNull()
    .references(() => locationTable.id),
});

export type Chapter = typeof chapterTable.$inferSelect;
