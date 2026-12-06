# CLAUDE.md

## Workflow

- **Almost always get the plan validated before you start coding.** Before you create, edit or delete any file, present a short plan: what you will change, which files you will touch, and the approach you will take. Then wait for my explicit approval. Do not write any code until I have validated the plan.
- If the plan has to change a lot while you are implementing it, stop and ask me to validate the new plan before you go on.
- You don't need to validate review changes since you've already presented the plan in the review report.
- You don't need to validate the plan when it's minor changes I asked for.
- Reading files, searching the codebase and running read-only commands to build the plan is fine without asking.
- **Before planning a feature, look for a similar one already done** (e.g. conditions, actions and passives all come from the wiki) and do it the same way: same data layout, same kind of files, same flow. If the new case seems to need another approach, or the existing one looks worth changing, say so in the plan and ask which way to go.
- **Always review your code before saying it's done**, look for duplicated code or components and make sure files and directories are named following the existing convention.
- **KISS: keep the code as simple as possible**, as long as it respects the best practices and the existing infrastructure. Don't write code that isn't used yet (optional props, options, abstractions "for later"): add it when it's needed. Simple code keeps the app maintainable.
- **Match the solution to the size of the problem.** A small visual adjustment (spacing, alignment, a few pixels) gets a small CSS change: a padding, a margin or a height. No measurement scripts, no values computed from font metrics, no Sass variables or extra wrappers created just for it.
- **Prefer plain values I can adjust by eye** (e.g. `padding-top: 2px`) over calculated ones, unless the value really needs to adapt to something.
- **If a fix needs a long comment to justify it, look for a simpler one first.**
- **For pixel-level tweaks, propose the simple change and let me check it in the browser**, instead of trying to prove it is exact.
- **If I'm asking for design updates, please ask before creating an artefact**. Sometimes it's ok to edit code directly in the page, and even to duplicate a block to allow for several suggestions. Just ask what I prefer (`/mockup`).
- **Before saying it's done, run `/check`**: the same checks as the CI (on each pull request). Say which ones fail, if any.
- **When I ask to push or to open a pull request, use `/pr`**: it reviews the branch (`/code-review` for bugs, the `rules-reviewer` agent for the rules), fixes or reports what they find, then pushes and opens the pull request.
- **Always update README.md and CLAUDE.md after a coding session if necessary, ask before**
- **Files use LF line endings**: `.gitattributes` makes git store them with LF. A script that rewrites a file on Windows (e.g. Python in text mode) writes CRLF; Prettier reports it in the files it reads, and `npm run prettify` converts them back.

## Claude Code

The setup is in `.claude/`:

- `skills/`: the project's skills (`/check`, `/mockup`, `/new-component`, `/new-migration`, `/pr`, `/run-worktree`). They give the steps of a task and point to the rules of this file, never copy them.
- `agents/`: the `rules-reviewer` subagent, which reviews changes against this file.
- `reports/`: **when a subagent's findings must outlast the conversation, tell it to write them there** (e.g. `reports/adventure-review.md`). Ignored by git and Prettier; delete a report once we're done with it.
- `settings.json`: the Stop hook (when files changed since the last check, it runs `npm run check` and sends back the failures: fix them if your changes caused them, else report them), and **only the permissions every session needs** (`npm run *`, the type check). One-off permissions (a file, a branch, a scratchpad path) and git writes go in `settings.local.json`, ignored by git. **A permission saved to `settings.json` while I approve a command is not committed with the work**: before a commit, leave it out of the commit and tell me, so I can move it or drop it.

## Project

Scratchie: a Next.js (App Router) app for tabletop RPG game masters, in French. It has adventures (stored in a local PostgreSQL database run by Docker, read with Drizzle ORM) and a D&D / Baldur's Gate 3 combat tracker (stored in the browser's local storage, with characters imported from bg3.wiki).

**Before changing the wiki import, read `app/combat-tracker/_lib/bg3-wiki/README.md`** (how it works, the Cargo tables, the translations, the pitfalls already met), and update it with what you change or learn.

- **Every import from the wiki** goes through a server action in `bg3-wiki.actions.ts` (the browser can't call the wiki), and is asked for in `WikiImportDialog` (`app/combat-tracker/_components/edit-character-form/_components/wiki-import-dialog/`): the URL field, the loader, the error and the buttons. Its import options (e.g. the fields to override) go in its children.
- **A passive, an action or a condition comes from our Baldur's Gate 3 list when it's there** (`bg3-wiki/bg3-passives.ts`, `bg3-actions.ts`, `bg3-conditions.ts`). A condition then only stores its id, and gets its French texts and icon from the list. A passive or an action is copied whole (an action's weapon and costs may be the character's own), and gets its French texts from its wiki page (`getWikiText`, `getPassiveText`). The passives and actions lists of the form also offer the ones added by hand or from the wiki, kept in the local storage (`loadCustomFeatures`); two of them are the same one by their kind's key (`isSameFeature`): wiki page, else name, plus the item for an action.
- **Passives and actions are "features"**, the wiki's word (`{{Feature page}}`, `{{Passive feature page}}`). The character form shows both with one `FeaturesFieldset`, set up by a `FeatureKind` in `_lib/` (`PASSIVE_FEATURE` in `passive-feature.config.ts`, `ACTION_FEATURE` in `action-feature.config.ts`: its built-in list, its key, its French name, its wiki import…) and given its chip by the parent (`renderChip`), and its own fields for a feature being typed, if any (`renderDetailFields`, e.g. an action's type and resource with `ActionCostInputs`; they fill the draft's `details`). The generic logic (draft, same feature, saved list) is in `feature.helper.ts`; a kind's texts are under `feature.<kind id>.*`.

## Code structure and naming

- `app/_components/_basics/`: shared components, used across the whole app. **Look here before creating a component**, and extend one rather than duplicating it (see below).
- `app/<feature>/_components/`: the page's component (e.g. `combat-tracker/`) and **one component per section of the page** (`characters-list/`, `character-stats/`, `combat-manager/`, `edit-character-form/`). A section may render another section (`CombatManager` opens `EditCharacterForm`).
- **A sub-component goes in the closest `_components/` that holds every component using it:**
  - used by one component: in that component's `_components/` (`combat-action-form/_components/attack-fieldset/`);
  - used by several of the page's sections (the components right in `app/<feature>/_components/`, not `CharacterStats`'s own `*Section` sub-components): in `app/<feature>/_components/_shared/` (`_shared/hp-bar/`);
  - generic, not knowing the domain, used across the app: in `app/_components/_basics/`.

  It moves up when a component elsewhere needs it, and back down when only one user is left.

- **Never import from another component's `_components/`**: move what you need up first. A component imports its own sub-components with a relative path (`./_components/…`). Checked by ESLint (`no-restricted-imports`).
- `app/_lib/`: code shared by the app (types, enums, data access). `app/<feature>/_lib/`: code of one feature.
- One folder per component, in kebab-case, with the component in PascalCase and its styles next to it: `custom-drawer/CustomDrawer.tsx` + `custom-drawer.module.scss`. A sub-component too, even without styles.
- File suffixes:
  - `.helper.ts`: domain logic as pure functions (turn order, damage, modifiers…).
  - `.parser.ts`: reading external data (the wiki).
  - `.enum.ts`, `.type.ts`, `.dto.ts`, `.entity.ts`, `.repository.ts`, `.service.ts`, `.mapper.ts`.
  - Generic tools that don't know the domain (e.g. `class-names.ts`) have no suffix.
  - Other files that are none of these kinds have no suffix either, and are named after what they do (`routes.ts`, `load-adventure.ts`).
- Path aliases: `@/app/…`, `@lib/…` (`app/_lib`), `@components/…` (`app/_components`).
- **Internal links go through `routes`** (`app/_lib/routes.ts`, e.g. `routes.adventure(uuid)`), one function per page, returning its path `as const`. Next.js typed routes (`typedRoutes` in `next.config.ts`) make the type check fail on a link to a page that doesn't exist. A component taking a link types it `Route<T>` (`LinkWithIcon`); an external URL stored as a `string` (a wiki link) is cast `as Route`.
- **All text shown to the user goes through `translate(key, namespace)`** with its key in `app/_dictionaries/fr/<namespace>.fr.json`. Keys are grouped by feature with a dot (`combatAction.damage`, `stats.hp`). For a count, use `key.one` / `key.other` and pass `count`.
- **Shared components carry their own generic text** in `app/_dictionaries/fr/components.fr.json`, under the component's name (`autocompleteInput.noResult`, `customDialog.close`). The text specific to a page (a label, a title) is passed as a prop.
- Add `data-testid` to the elements the tests need (see Tests).
- Remove dead code and unused imports, variables, classes and translation keys when you see them.
- **No circular imports** (two files importing each other, directly or not), checked by ESLint (`import/no-cycle`). Imports go one way: what both sides need goes in its own file (e.g. an enum used by a component and its sub-component, in `_lib/`).
- **An item added to a list of the character form** (condition, passive, action…) is typed in a draft with `useNewItem`, turned into the item by an `<item>FromDraft` helper in `_lib/` (null when it can't be added). When it may come from one of our lists, the form offers the list (`AutocompleteInput`), then "ou" (`form-or` mixin), then the typed fields. An item with nothing else to fill in is added as soon as it's picked (`FeaturesFieldset`); otherwise picking one clears the other (`ConditionInputs`, which also has a duration and a save).
- **Name booleans positively**, for what is true: `showTooltip` (default `true`), `isOpened`, `hasChanges`; not `hideTooltip` or `isNotOpened`. A negation is easier to read when it's written out at the call site: `showTooltip={false}`, `!isOpened`.

## Database

- **A table is a Drizzle `pgTable` in its `<name>.entity.ts`** (`adventureTable` in `adventure/adventure.entity.ts`), which also exports its type, inferred from the table (`$inferSelect`). A repository extends `GenericRepository` and queries with `this.db` (`app/_lib/database/db.client.ts`), server-side only.
- **Nested data is read with Drizzle's relational queries** (`this.db.query.<table>.findFirst({ with: … })`, e.g. an adventure's acts > chapters > location). An entity file only imports the tables of its foreign keys (a child imports its parent). The relations (`relations()`) and the nested types they give (`AdventureWithActs`, `ActWithChapters`…) are in `app/_lib/database/relations.ts`. Every entity file and `relations.ts` are in the `schema` given to `drizzle()` in `db.client.ts`.
- **A column that can be empty is `null`**, as the database returns it, down to the DTOs (`universe!: UniverseDto | null`), not an optional property.
- **Migrations** are in `app/_lib/database/migrations/`, with schema and data apart: after changing an entity, `npm run migration:generate` writes `NNNN_schema.sql`; data goes in its own `NNNN_data.sql`, created empty by `npm run migration:create:data`. `npm run dev` runs the new ones. Never change a migration that has already run, nor the generated `meta/` folder.
- **A new environment variable** goes in `.env.example` too, with a value that works locally (`.env.local` isn't in git).

## Shared components

Use them instead of raw HTML elements:

- **Buttons and links**: `ButtonWithIcon` (label + icon, variants `fab` / `secondary` / `tertiary`), `IconButton` (icon only, with a tooltip; `size="small"` to be as high as the text around it), `LinkWithIcon` (colored like the buttons; without a label, it looks like a small `IconButton`), `SubmitButton`, `SplitButton`, `KebabMenu` (⋮ menu of actions and links).
- **Containers**: `ContainerBox` (the card look of panels and fieldsets), `Tile` (titled stat block), `Chip` (small label, with an optional delete button), `DetailedChip` (icon on a dark square, title, optional `titleAdornment`, subtitle, tooltip and delete button: passives, actions and conditions; `size="small"` shows the title alone, and their chips then move the details to the tooltip).
- **Forms**: `Fieldset` (titled section, can be highlighted) with its layouts `FieldsetGrid`, `FieldsetRow` and `FieldsetChips`; `TextInput`, `NumberInput` (can be highlighted), `SelectInput`, `CheckboxInput` (label + input, its label can be an element, e.g. a chip; they work with react-hook-form's `register`); `AutocompleteInput` (search input that filters a list of options, each with an optional icon, or shown as any element with `display`, e.g. a `PassiveChip` with its tooltip; the `label` stays the searched text, with optional `keywords`; `isClearedOnSelect` empties it once an option is picked, to add it to a list).
- **Overlays**:
  - `CustomDrawer`: side panel with a title and separator, an optional `logo` next to its close button, and scrollable content. A form doesn't know where it's shown: the parent renders the drawer with the form as its `children`, and the form keeps its buttons inside it, at its bottom (`form-actions--sticky` mixin). The drawer starts its content anew at each opening, so the form starts empty, without a `key`.
  - `CustomDialog`: centered dialog with a title, a close cross and optional `actions`. **A dialog opened from inside a `<form>`** (e.g. from a fieldset of the character form): React events go up through its portal, so its own form's submit must call `event.stopPropagation()`, or it submits the outer form too.
- **Icons**: `FontAwesomeIcon` (Font Awesome kit, web font).
- **Tooltips**: `Tooltip` (`content` shown above its child on hover, and on click or tap until a click outside it, e.g. on a tablet; without `content`, only the child). **Never use a native `title` for a tooltip.** `IconButton`, `LinkWithIcon`, `KebabMenu`, `Chip`, `DetailedChip` and `FontAwesomeIcon` already use it through their `tooltip`/`title`/`label` prop. Its child must be an HTML element or a component passing its ref. **No tooltip inside a tooltip's content**: don't pass one to the components in it (an `IconButton` there gets `showTooltip={false}` and keeps its `aria-label`), Material UI's tooltips included. The death-saves choice menu keeps Material UI's `Tooltip`: it opens on click, it's not a tooltip.

**Never override a shared component's style.** A parent may place it (margin, flex, grid, position) and lay out what it puts inside it, but never change what the component sets itself (height, padding, colors, borders, fonts). If a different look is needed, add a variant to the component (a prop mapped to a BEM modifier, e.g. `isHighlighted`, `size="small"`), or create a new component.

## CSS

- **One CSS module per component** (`*.module.scss`), named after the component. No global classes, no Tailwind.
- **BEM**, checked by `npm run bem-lint`:
  - block = the file's component (`.hp-bar`), element `__name` (`.hp-bar__track`), modifier `--name` (`.hp-bar__fill--temp`);
  - everything in kebab-case, including modifiers built from values in the code (convert `spellSlot` to `spell-slot`);
  - **no element inside an element** (`__line__title`): use a new element (`__line-title`);
  - **no tag selectors** (`.block li`, `.block a`): give the element a class;
  - a modifier class is always applied with its base class: `cx(styles["chip"], styles["chip--empty"])`;
  - **comments are `/* */`, never `//`**: the linter reads plain CSS, so a `//` comment becomes part of the next selector, or breaks the file.
- **Variables: tokens and sys.**
  - `app/variables.token.scss` holds the raw values (`--color-default-blue--primary: #3b5bdb`, `--spacing--xs`, `--radius--s`…). Tokens are only used in `variables.sys.scss`.
  - `app/variables.sys.scss` gives them a meaning (`--color-border--light`, `--spacing-padding--text`, `--radius--field`…). **Components only use sys variables.**
  - When no sys variable fits, add one (and a token if the value is new). No hard-coded colors in components.
  - Existing spacing conventions: `--spacing-padding--button` for the smallest gaps, `--spacing-padding--text` for regular ones, `--spacing-panel` between panels.
- **Mixins** (`app/mixins.scss`) hold the shared patterns: `overlay--*` (drawers and dialogs), `dropdown` / `tooltip` (menus and MUI tooltips), `form-*`, `button*`, `separator`, `scrollbar`, `caption`. Use them, and add one rather than copying a block of styles into a second file.
- `!important` only to override Material UI's styles.
- Small visual tweaks can use plain values (see Workflow).

## Tests

Jest + React Testing Library, in `__tests__/`:

- `components/`: the shared components of `app/_components/_basics`.
- `<feature>/` (e.g. `combat-tracker/`): the feature's component and page tests, with `helpers/` for the `.helper.ts` tests, `parsers/` for the wiki import, and `_fixtures/` for test data (`buildCharacter`, `buildCombat`).

**Write tests for:**

- behaviour: clicks, typing, saving, opening and closing, what gets saved;
- conditional display: whether something is there or not (a button, a section, a warning), and display rules (alternative HP first, death saves instead of HP);
- the main flows of a page, components together (add, edit, play a turn…), not only each component alone with mock callbacks;
- domain rules in helpers (damage, healing, turn order) and parsing of external data, including what the user sees when it fails;
- what protects the data: invalid stored data, imports that fail.

**Don't write tests for:**

- components that only display their props, or basic layout ("shows the title and the content");
- trivial wrappers and one-line functions;
- a rule already tested in a helper: one display case is enough in the component test.

**How:**

- Find elements by `data-testid`, role or label. **Never by class, id or DOM structure** (`querySelector`, `closest`, `parentElement`). Add a test id when needed. `toHaveClass` is fine to check a state (highlighted, color level).
- Mock `translate` (the dictionary uses top-level await, unsupported by Jest); the tests check keys, not French text.
- Group cases of the same rule with `it.each`.
- Name tests after the behaviour, in plain English ("records each action only once").
- jsdom doesn't apply CSS: what only CSS guarantees (visible, not overflowing) can only be checked in the browser.

## Git

- Work on a branch named `<type>/<issue>-<description>`, never directly on `main`. The type is `feat` (a feature), `task` (setup, tooling, docs) or `refactoring`; the issue is `0` when there's none (e.g. `feat/25-add-enemy-status`, `task/0-improve-claude-code-use`).
- **Before creating a branch, ask me for its type and issue number.** Propose the type you infer from my request; I validate both.
- Commit messages: `<Type> #<issue> - <what changed>` (e.g. `Feat #25 - …`, `Task #0 - …`).
- Only commit or push when I ask.
