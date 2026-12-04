import "server-only";

import { GenericRepository } from "@lib/generic-classes/generic-repository";
import { Universe, universeTable } from "@lib/universe/universe.entity";

export class UniverseRepository extends GenericRepository {
  getAll = async (): Promise<Array<Universe>> => {
    return this.db.select().from(universeTable);
  };
}
