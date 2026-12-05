import "server-only";

import { asc, eq, getTableColumns } from "drizzle-orm";
import { GenericRepository } from "@lib/generic-classes/generic-repository";
import { Adventure, adventureTable } from "@lib/adventure/adventure.entity";
import { actTable } from "@lib/act/act.entity";
import { chapterTable } from "@lib/chapter/chapter.entity";
import { AdventureWithActs } from "@lib/database/relations";
import { universeTable } from "@lib/universe/universe.entity";

export class AdventureRepository extends GenericRepository {
  getAll = async (): Promise<Array<Adventure>> => {
    return this.selectWithUniverse();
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

  private selectWithUniverse = () => {
    return this.db
      .select({
        id: adventureTable.id,
        name: adventureTable.name,
        uuid: adventureTable.uuid,
        universe: getTableColumns(universeTable),
      })
      .from(adventureTable)
      .leftJoin(
        universeTable,
        eq(adventureTable.universeCode, universeTable.code),
      );
  };
}
