---
name: new-migration
description: Change the database schema or its data with a Drizzle migration (entity change, generated schema migration, separate data migration). Use it when adding or changing a table, a column or stored data.
---

# New migration

The rules are in the "Database" section of CLAUDE.md; this skill only gives the steps.

Make sure the database is running first: `docker compose up -d --wait`.

## Schema change

1. Change the table in its entity, or create a new entity: add it to the `schema` in `app/_lib/database/db.client.ts`, and its relations, if any, to `app/_lib/database/relations.ts`.
2. Update what reads the changed columns: the repository, the mapper and the DTOs.
3. Run `npm run migration:generate`. It writes `app/_lib/database/migrations/NNNN_schema.sql` and updates `meta/`.
   - If drizzle-kit asks a question (e.g. whether a column was renamed or is a new one), stop and tell me: it's an interactive prompt, I'll run the command myself.
4. Read the generated SQL and explain what it does, especially anything that drops data.

## Data change

1. Run `npm run migration:create:data`. It creates an empty `NNNN_data.sql`.
2. Write the SQL in it, with `--> statement-breakpoint` between two statements.

## Then

1. Run `npm run migration:run`, and check the result in the database.
2. Run the `/check` skill.
