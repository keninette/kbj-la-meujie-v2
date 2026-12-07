Scratchie is a [Next.js](https://nextjs.org) application for tabletop RPG game masters, in French:

- **Adventures**: create, view and edit your adventures, stored in a local PostgreSQL database (see [Database](#database)).
- **Combat tracker**: run a D&D / Baldur's Gate 3 fight, with characters imported from [bg3.wiki](https://bg3.wiki). The combat is kept in the browser's local storage. How the import works, and what to look out for when changing it: [app/combat-tracker/\_lib/bg3-wiki/README.md](app/combat-tracker/_lib/bg3-wiki/README.md).

Stack: Next.js (App Router), React, TypeScript, Sass modules, Material UI (drawers, dialogs, menus), react-hook-form, PostgreSQL (Docker) with Drizzle ORM, Jest + React Testing Library.

## Getting Started

Start Docker Desktop, create your `.env.local` file from `.env.example` (see [Database](#database)), then run the development server:

```bash
npm run dev
```

It also starts the database and runs the new migrations.

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Common commands

```bash
npm run dev         # Database, migrations, then dev server (suppressed baseline warning)
npm run dev:raw     # Dev server (unsuppressed warning)
npm run build       # Production build (suppressed baseline warning)
npm run build:raw   # Production build (unsuppressed warning)
npm run start       # Production server (suppressed baseline warning)
npm run start:raw   # Production server (unsuppressed warning)
npm run lint        # ESLint
npm run bem-lint    # Checks the BEM naming of the CSS classes
npm run typecheck   # Generates the Next.js types, then checks the TypeScript types
npm run prettify    # Formats every file with Prettier
npm run test        # Jest
npm run check       # All the CI checks, then which ones fail
npm run db:stop     # Stops the database container
npm run scripts:list
```

## Project structure

```
.claude/             Claude Code: the project's skills and agents, subagents' reports (not committed), and its settings (the Stop hook)
app/
  _components/
    _basics/         Shared components: buttons, chips, fieldsets and inputs, drawer, dialog, menus…
  _dictionaries/fr/  Translations, one JSON file per namespace
  _lib/              Shared types, enums and data access (Drizzle entities, repositories, services)
    database/        Database client and migrations
  adventures/        Pages, with their dedicated components and logic
  mixins.scss        Shared style patterns
  variables.token.scss  Raw design values (colors, spacings, sizes…)
  variables.sys.scss    Their meaning in the app: what the components use
__tests__/
  components/        Tests of the shared components
  adventures/        Adventure pages
  combat-tracker/    Page and components, helpers/, parsers/, _fixtures/
scripts/             run-checks.js (npm run check), the baseline warning suppression
```

## Conventions

The full rules, followed by people and by Claude, are in [CLAUDE.md](CLAUDE.md). In short:

- **KISS**: keep the code as simple as possible, as long as it respects the best practices and the existing infrastructure. Don't write code that isn't used yet (optional props, options, abstractions "for later"): add it when it's needed. Simple code keeps the app maintainable.
- **Reuse the shared components** of `app/_components/_basics` before creating new ones. **Never override their style**: if a different look is needed, add a variant to the component (a prop mapped to a BEM modifier) or create a new one.
- **All user-facing text** goes through `translate(key, namespace)` and the French dictionaries.
- **Internal links** go through `routes` (`app/_lib/routes.ts`), and Next.js typed routes make the type check fail on a link to a page that doesn't exist.
- **CSS**: one module per component, BEM naming (`block__element--modifier`, kebab-case, no element in an element, no tag selectors). Components only use the **sys** variables of `variables.sys.scss`; the raw **token** values are only used there. Shared patterns are mixins.
- **Tests**: test behaviour, conditional display, the main flows of a page, domain rules and data parsing; not plain display of props. Find elements by test id, role or label, never by class or DOM structure.
- **Git**: branches `<type>/<issue>-<description>` with the type `feat`, `task` or `refactoring` (issue `0` when there's none), commits `<Type> #<issue> - <what changed>`.

## Claude Code

- **Skills** (`.claude/skills/`): `/check`, `/mockup`, `/new-component`, `/new-migration`, `/pr`, `/run-worktree`. Each one holds the steps of a task and points to the rules of CLAUDE.md. `/mockup` shows design options for a screen as mockups on a Claude design canvas (a claude.ai artifact), before any code is written. `/run-worktree` starts the app from a git worktree while the main project runs: it opens the worktree in a new VS Code window, for its own Claude session, reuses the main project's database (no Docker, no migrations) and lets Next.js pick a free port. `/pr` runs when you ask Claude to push or to open a pull request: it runs the checks, reviews the branch (`/code-review` for bugs, `rules-reviewer` for the rules), fixes or reports what they find, then pushes, opens the pull request and switches back to plan mode.
- **Agent** (`.claude/agents/`): `rules-reviewer` reviews changes against the rules of CLAUDE.md, in its own context, and reports the broken rules. It only reads. `/pr` uses it, and you can also ask for it.
- **Reports** (`.claude/reports/`): when a subagent's findings must outlast the conversation (e.g. a review of a page), it writes them there. The folder is ignored by git and Prettier.
- **Settings** (`.claude/settings.local.json`, not committed): the permissions and the **Stop hook**: when Claude finishes answering and files changed since the last check, it runs `npm run check` and sends the failures back to Claude, which then fixes them or reports them. To use it, add it to your own `settings.local.json`:

  ```json
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "node \"$CLAUDE_PROJECT_DIR/scripts/run-checks.js\" --on-stop",
            "timeout": 300
          }
        ]
      }
    ]
  }
  ```

## Tests

```bash
npm run test                      # all tests
npx jest __tests__/combat-tracker # one folder
npx jest -t "death saves"         # tests whose name matches
```

Translations are mocked in the tests: they check translation keys, not French text.

## Continuous integration

Every pull request runs, in `.github/workflows/ci.yml`: ESLint, the BEM lint, the Prettier check and the type check, then the tests. Run them locally before pushing, with `npm run check`. It runs all of them, even when one fails, and lists the ones that fail.

## Baseline warning suppression

Next.js currently emits a recurring `baseline-browser-mapping` stale-data warning during `dev` and `build` in this project.

To keep logs readable, scripts preload a warning filter via `NODE_OPTIONS`:

- Filter file: `scripts/suppress-baseline-warning.cjs`
- Script wiring: `package.json` (`dev`, `build`, `start`)

This only suppresses that specific warning and does not affect build behavior.
If upstream data/warnings are fixed later, this suppression can be removed.

For raw (unsuppressed) variants and script discovery, see [Common commands](#common-commands).

## Database

The adventures are stored in PostgreSQL 17, run by Docker (`docker-compose.yml`), and read with [Drizzle ORM](https://orm.drizzle.team).

You need Docker Desktop running, and a `.env.local` file at the root of the project. It isn't in git: copy `.env.example`, which has the local database's `DATABASE_URL`:

```bash
cp .env.example .env.local
```

`npm run dev` starts the database container, waits until it's ready, runs the new migrations, then starts Next.js. The container keeps running when you stop Next.js: `npm run db:stop` stops it. The data is kept in a Docker volume, which only `docker compose down -v` deletes.

The database uses port 5432. If another PostgreSQL already uses it (e.g. one installed on the computer), the container can't start: change the first number of `ports` in `docker-compose.yml` (e.g. `"5433:5432"`), and the port in `DATABASE_URL`.

A git worktree (`/run-worktree`) shares the main project's database and doesn't run migrations: it only works on a branch with the same migrations as the main project's. Run a branch that adds migrations from the main project, knowing that they then apply to the database the worktrees use.

### Schema and migrations

- Each table is defined with Drizzle in a `*.entity.ts` file of `app/_lib/` (e.g. `adventure/adventure.entity.ts`), which also exports its type.
- The relations between tables (`relations()`) are in `app/_lib/database/relations.ts`, apart from the entities so that they don't import each other. With them, a repository reads nested data in one query, with `this.db.query` (e.g. an adventure with its acts, chapters and locations). The entities and the relations are all in the `schema` of `app/_lib/database/db.client.ts`.
- The migrations are SQL files in `app/_lib/database/migrations/`. They run in order, and each one only once: the database records them in `drizzle.__drizzle_migrations`. The `meta/` folder is drizzle-kit's record of the schema after each migration: commit it, never edit it.
- Schema and data changes go in separate migrations, named after their kind:

```bash
npm run migration:generate     # NNNN_schema.sql, generated from the changes in the entities
npm run migration:create:data  # NNNN_data.sql, empty: write its SQL by hand
npm run migration:run          # Runs the new migrations (npm run dev does it too)
```

To change the schema: edit an entity, run `npm run migration:generate`, read the generated SQL, then run `npm run dev`. Never change a migration that has already run: add a new one.
