---
name: new-migration
description: Change the database schema or its data with a Drizzle migration (entity change, generated schema migration, separate data migration). Use it when adding or changing a table, a column or stored data.
---

# New migration

Follow the "Database" section of CLAUDE.md. Never change a migration that has already run, nor the generated `meta/` folder.

Make sure the database is running first: `docker compose up -d --wait`.

## Schema change

1. Change the table in its `<name>.entity.ts`. A new table goes in a new `app/_lib/<name>/<name>.entity.ts`: a Drizzle `pgTable`, and its type inferred with `$inferSelect`.
2. Update what reads the changed columns: the repository, the mapper and the DTOs. A column that can be empty is `null` down to the DTOs.
3. Run `npm run migration:generate`. It writes `app/_lib/database/migrations/NNNN_schema.sql` and updates `meta/`.
   - If drizzle-kit asks a question (e.g. whether a column was renamed or is a new one), stop and tell me: it's an interactive prompt, I'll run the command myself.
4. Read the generated SQL and explain what it does, especially anything that drops data.

## Data change

1. Run `npm run migration:create:data`. It creates an empty `NNNN_data.sql`.
2. Write the SQL in it, with `--> statement-breakpoint` between two statements.

## Then

1. Run `npm run migration:run`, and check the result in the database.
2. Run the `/check` skill.
