import { relations } from "drizzle-orm";
import { Act, actTable } from "@lib/act/act.entity";
import { Adventure, adventureTable } from "@lib/adventure/adventure.entity";
import { Chapter, chapterTable } from "@lib/chapter/chapter.entity";
import { Location, locationTable } from "@lib/location/location.entity";
import { universeTable } from "@lib/universe/universe.entity";

/* The relations between tables, read by `db.query`, and the nested data they give */

export const adventureRelations = relations(
  adventureTable,
  ({ one, many }) => ({
    universe: one(universeTable, {
      fields: [adventureTable.universeCode],
      references: [universeTable.code],
    }),
    acts: many(actTable),
  }),
);

export const actRelations = relations(actTable, ({ one, many }) => ({
  adventure: one(adventureTable, {
    fields: [actTable.adventureId],
    references: [adventureTable.id],
  }),
  chapters: many(chapterTable),
}));

export const chapterRelations = relations(chapterTable, ({ one }) => ({
  act: one(actTable, {
    fields: [chapterTable.actId],
    references: [actTable.id],
  }),
  location: one(locationTable, {
    fields: [chapterTable.locationId],
    references: [locationTable.id],
  }),
}));

export type ChapterWithLocation = Chapter & {
  location: Location;
};

export type ActWithChapters = Act & {
  chapters: Array<ChapterWithLocation>;
};

export type AdventureWithActs = Adventure & {
  acts: Array<ActWithChapters>;
};
