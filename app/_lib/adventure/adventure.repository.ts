import "server-only";

import { asc, eq } from "drizzle-orm";
import { GenericRepository } from "@lib/generic-classes/generic-repository";
import { Adventure, adventureTable } from "@lib/adventure/adventure.entity";
import { actTable } from "@lib/act/act.entity";
import { chapterTable } from "@lib/chapter/chapter.entity";
import { AdventureWithActs } from "@lib/database/relations";

export class AdventureRepository extends GenericRepository {
  getAll = async (): Promise<Array<Adventure>> => {
    return this.db.query.adventureTable.findMany({
      with: { universe: true },
    });
  };

  getOne = async (uuid: string): Promise<AdventureWithActs | undefined> => {
    return this.db.query.adventureTable.findFirst({
      where: eq(adventureTable.uuid, uuid),
      with: {
        universe: true,
        acts: {
          orderBy: asc(actTable.id),
          with: {
            chapters: {
              orderBy: asc(chapterTable.id),
              with: { location: true },
            },
          },
        },
      },
    });
  };
}
