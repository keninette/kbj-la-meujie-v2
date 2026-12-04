import "server-only";

import { eq, getTableColumns } from "drizzle-orm";
import { GenericRepository } from "@lib/generic-classes/generic-repository";
import { Adventure, adventureTable } from "@lib/adventure/adventure.entity";
import { universeTable } from "@lib/universe/universe.entity";

export class AdventureRepository extends GenericRepository {
  getAll = async (): Promise<Array<Adventure>> => {
    return this.selectWithUniverse();
  };

  getOne = async (uuid: string): Promise<Adventure | undefined> => {
    const [adventure] = await this.selectWithUniverse().where(
      eq(adventureTable.uuid, uuid),
    );

    return adventure;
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
