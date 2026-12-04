import "server-only";

import { db } from "@lib/database/db.client";

export class GenericRepository {
  protected db = db;
}
