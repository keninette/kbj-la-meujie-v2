import { integer, pgTable, text, varchar } from "drizzle-orm/pg-core";

export const locationTable = pgTable("location", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: varchar().notNull(),
  description: text(),
  imageUrls: varchar("image_urls").array(),
});

export type Location = typeof locationTable.$inferSelect;
