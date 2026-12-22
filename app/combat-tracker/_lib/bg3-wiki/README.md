# bg3.wiki import

The combat tracker can fill a character from its [bg3.wiki](https://bg3.wiki) page: paste the page URL in the edit form, and the import fills its stats, resources, portrait, passives and actions, and offers its loot as consumables. The game master then reviews the highlighted fields before saving.

A single passive or action can also be imported from its page, in the passives or actions of the edit form (see "How a passive import works" and "How an action import works").

This folder holds everything that reads the wiki. The rest of the app only knows `CombatCharacter`, `CombatAction` and `CombatPassive`.

## Files

| File                                | Role                                                                                                                                                                                                                                                                                |
| ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `bg3-wiki.actions.ts`               | **Server action** (`"use server"`): every request to the wiki. bg3.wiki doesn't allow cross-origin requests, so the browser can't call it. Entry points: `createCharacterFromWiki(url)`, `createPassiveFromWiki(url)`, `createActionFromWiki(url)`.                                 |
| `bg3-wiki.parser.ts`                | Pure functions reading the character page: URL → title, the `{{Infobox creature}}` fields, abilities, saving throws, resources, portrait candidates, wiki links.                                                                                                                    |
| `bg3-wiki-combat-actions.parser.ts` | Pure functions reading the actions: the feature boxes of the page, the rows of the `actions` and `weapons` Cargo tables, costs, damages, descriptions.                                                                                                                              |
| `bg3-wiki-passives.parser.ts`       | Pure functions turning the infobox's passives and resistances, or a passive's own page, into `CombatPassive`s.                                                                                                                                                                      |
| `bg3-wiki.images.ts`                | The wiki host and image path. Shared with `next.config.ts` (allowed image host), so **it keeps relative imports only**.                                                                                                                                                             |
| `merge-wiki-character.ts`           | Merges an imported character into the edited one, and lists the fields that changed, so the form can highlight them. Combat state (initiative, conditions…) is never touched, except when the HP change: the dying or dead state and the death saves follow them (`getDeathState`). |

Our Baldur's Gate 3 data, read from the wiki once:

- `bg3-actions.ts`: the 319 actions most used by the wiki's creatures, with their costs, damages, range, area, duration, push, applied conditions, description, what upcasting adds, icon and link (see "Which actions are in the list" below).
- `bg3-action-resources.ts`: spell slots and class resources (rage, wild shape…), with the wiki's aliases and icons.
- `bg3-conditions.ts`: the game's conditions.
- `bg3-passives.ts`: the 200 passives most used by the wiki's creatures, with their description, icon and link (see "Passives" below).
- `bg3-resistances.ts`: the resistance keywords of the infobox, their names and icons.
- `bg3-damage-types.ts`: the damage type icons.

Translations are in `app/_dictionaries/fr/`: `dnd-conditions.fr.json`, `dnd-actions.fr.json` and `dnd-passives.fr.json`, plus the resistance wordings under `resistance.*` in `combat-tracker.fr.json`.

## How an import works

1. **The page.** `action=parse&prop=wikitext` on the MediaWiki API, following redirects.
2. **The fight subpage.** Bosses keep their fight stats and actions on a "/Combat" subpage (`{{Main|Minthara/Combat}}`). When there's one, its infobox is merged over the main one, and its actions win.
3. **The infobox.** `{{Infobox creature}}` gives HP, AC, abilities, movement, level, resources and passives. Fields can exist per difficulty (`h hp`, `t hp`, `hp`): we take Honour, then Tactician, then the plain field.
4. **The actions**, in four steps (`fetchActions`, then `fetchBoxActions` for the last two):
   1. **Feature boxes.** We list the `{{Feature box|…}}` and `{{Reaction box|…}}` of the "Attacks and actions" section (or of the whole page if it has none), with their `item=`, `cost=` and `recharge=` overrides.
   2. **Redirects.** We resolve each box's page title (`Firebolt` → `Fire Bolt`), since the Cargo tables only know the real titles.
   3. **The `actions` table.** A box of our list (`findBg3Action`, without case) that doesn't change its action (no `item=`, `cost=` or `recharge=`) is our copy from `bg3-actions.ts`, with no request. For the other boxes, we read the rows through `Special:CargoExport` (see below): costs, damages, save, concentration, range, area, duration, push, applied conditions, description, icon. The actions keep the page's order.
   4. **Icons, weapons and upcasting, in parallel.** We find the URLs of the action icons. For an attack dealing "weapon" damage with an `item=`, we read the `weapons` table for that weapon's damage (see below). For a spell of level 1 or more, we read what upcasting adds on its page (see below).
5. **The passives,** without any request: their names are looked up in `bg3-passives.ts` (see below).
6. **The resistances.** We find the URLs of their icons.
7. **The portrait.** We try several image file names from the infobox, best first, and keep the first one that exists.
8. **The loot,** without any request: the list of the page's "Loot" section (`parseLoot`), the subpage's first, like the actions. An item is the page of its `{{MdRarityItem|…}}` (or `SmRarityItem`, `RarityItem`), else the line without markup (`* [[Gemstones]]`); the notes after it are dropped (` - 3x`, `(if unused)`, `{{ref|…}}`), and the section's text is ignored (Minthara's says "the same items as her starting equipment"). It's not a character field: the server action returns it next to the character, and the form offers it in the consumables, to tick the ones to keep. It isn't saved. A ticked item is one consumable, its type guessed from its name ("Potion…" and "Elixir…" are potions, "Scroll…" scrolls, the rest objects: `consumableFromLoot`).

**What may fail:** only the first step throws (page not found, no infobox, network). Everything after it never throws. A failed subpage, icon, weapon or actions request is logged, and the character is still imported without that part. The passives never depend on the wiki answering.

## How a passive import works

In the passives of the edit form, "Importer un passif depuis le wiki" opens the URL dialog (`WikiImportDialog`, shared with the character import). A new passive fills the form's passive fields for the game master to check; it's only added with the "+" button, and then joins the passives list of the form (see below).

1. **The page,** like a character's (`action=parse&prop=wikitext`, following redirects).
2. **The template.** Every passive page starts with `{{Passive feature page|…}}` (`parseTemplate`, the same reading as the infobox). Without it, the error is "noPassive".
3. **A passive of our list** (matched by its page title, like the infobox's passives) is copied whole from `bg3-passives.ts`, with its icon: no other request.
4. **Another passive** gets the page title as name, its `description` (or its `brief` when it has none), its wiki link, and the URL of its `icon` file. The icon request never makes the import fail. Its texts stay in English: there's no translation for it.

Only the API is used: no Cargo request, so no rate limit (see the troubleshooting).

**Already in the list.** The form's list offers our 200 passives, plus every passive the game master added by hand or from the wiki (kept in the local storage, `loadCustomFeatures`). An imported passive already there (same wiki page, else same name: `isSameFeature`) doesn't fill the fields: a dialog shows its chip, with a button to add it to the character, unless the character already has it.

## How an action import works

In the actions of the edit form, "Importer une action depuis le wiki" works like the passive import: a new action fills the form's action fields to be checked, and joins the actions list of the form once added.

1. **The page,** like a character's, following redirects: its title is the actual page, the one the Cargo table knows.
2. **The template.** Every action page starts with `{{Feature page|…}}` (`ACTION_PAGE_TEMPLATE`). Without it, the error is "noAction". A passive page (`{{Passive feature page}}`) isn't one.
3. **An action of our list** (same wiki link) is copied whole from `bg3-actions.ts`: no other request.
4. **Another action** is read in the `actions` table, then gets its icon, like a character's actions (`fetchBoxActions`, with a box holding only the page, so no item). Its texts stay in English.

**What may fail:** unlike a character's actions, the Cargo request makes the import fail when it's refused ("fetchFailed", often a 429: see the rate limits). Only actions outside our list depend on it. We don't use the fields of the action page: they write the damage differently (`2d4 + Dexterity mod`), so an action read in the table is the same as one from a character or our list.

**Already in the list.** As for passives: an imported action already in the form's list (our 319 actions, plus the ones added by hand or from the wiki) opens a dialog instead of filling the fields. Two actions are the same one by wiki page, else name, **and** item: a "Main Hand Attack" with a dagger isn't the plain one of our list (`ACTION_FEATURE.getKey`).

### Cargo tables

The wiki stores structured data in [Cargo](https://www.mediawiki.org/wiki/Extension:Cargo) tables: `actions`, `weapons`, `conditions`… List them with `api.php?action=cargotables`, and their fields with `api.php?action=cargofields&table=actions`.

We read them with `index.php?title=Special:CargoExport&format=json&tables=…&fields=…&where=…`.

- **No `cargoquery`.** The API's `cargoquery` needs an account; the export page doesn't.
- **Field names.** They take **underscores** in the query (`spell_level`, `damage_1_type`), but come back with **spaces** in the JSON (`"spell level"`). `WikiActionRow` and `WikiWeaponRow` use the JSON names, and `ACTION_FIELDS` / `WEAPON_FIELDS` the query names.
- **Page names.** They're matched without case: `LOWER(_pageName) IN ("main hand attack", …)` (`buildPagesWhere`). See the troubleshooting below.

### Actions in detail

- **Costs** (`parseCosts`) become the keys the app uses:
  - `"action, spell2"` → `["action", "2"]`, `"layonh:2"` → `"layonh:2"`;
  - the movement: `"movement"`, `"half movement"` → `"movement:half"`, `"movement m:6"` → `"movement:6"`;
  - `"ba"` and `"bonus action"` → `"bonus"`;
  - resources go through `normalizeActionResourceId`, so all the wiki's aliases (`spell1`, `level1`, `s1`, `l1`; `wldshp`, `ws`, `wild shape`…) give one id. The list of aliases comes from the wiki's [Module:Resource/data](https://bg3.wiki/wiki/Module:Resource/data).
- **Weapon damage.** When an action deals `"weapon"` damage and its box names an `item=`, we read that weapon in the `weapons` table.
  - **Dice:** its damage already includes the enchantment (`"1d8 + 1"` → `"1d8+1"`). A versatile weapon keeps both dice. The weapon's extra damages (Everburn Blade's 1d4 Fire) are added.
  - **Ability:** DEX for a ranged weapon, FOR for a melee one. For a finesse weapon, the best of the two scores in the infobox, or both when they're unknown.
  - **Weapon not found:** the damage stays `"weapon"`.
- **Damage types** map to `DamageTypeEnum`, without case. An unknown one (`"Weapon"`) is left out, and the dice are kept.
- **Damage notes** (`damage_N_info`: "Per turn", "Non-lethal") go through `cleanDescription`, since some hold markup (a saving throw icon), and are stored on their damage (`info`). They're free text (about 50 on the whole wiki): only the 18 of our list are translated (`describeDamageInfo`), the others stay in English.
- **Range, area, duration, push and applied conditions** (`feature_range`, `aoe` and `aoe_m`, `duration`, `force_m`, `conditions`) are stored **as written on the wiki**, trimmed and decoded, and translated when shown (`describeRange`, `describeArea`, `describeDuration`, `describePush` in `combat-action.helper.ts`). A value we don't know stays as written. The wiki isn't consistent: `"radius"` and `"Radius"`, `"until combat end"` and `"until end of combat"`, numbers given as JSON numbers (`18`, `1.5`), a negative push for a pull (`-3`), `"shove"` for Shove (its distance depends on Strength).
- **Applied conditions** are a list of pages (`"Prone (condition)"`), `[""]` when there's none, sometimes with spaces around. One of our conditions shows its French name and icon (`findBg3ConditionByPage`, without case and with or without "(condition)"); another one its page name without "(condition)".
- **What upcasting adds** isn't in the `actions` table, which only has `can_upcast`. It's the `higher levels` parameter of the spell page's `{{Feature page}}`: `fetchHigherLevels` reads the wikitext of the spells of level 1 or more with the API (`prop=revisions`, 50 pages a request, no rate limit), and `parseHigherLevels` renders its `{{DamageText}}`, cleans it like a description and drops the wiki's "Upcast:" / "\* Upcasting:" prefixes. Most spells have none (60 of the 123 of our list have one). It's shown under the description, in French when translated (`<page id>.higherLevels`).
- **Not read:** the attack roll and the spell properties (school, ritual), which the combat tracker doesn't need.
- **Descriptions.** They come as escaped HTML mixed with wiki markup (icons, links, damage colour spans). `cleanDescription` turns them into plain text.

### Passives and resistances

**Passives** are stored like actions: a passive of our list is a full copy of the one in `bg3-passives.ts` (name, description, icon, link), and gets its French texts from its wiki page (`getPassiveText`, through `getWikiText`). Reading the list avoids a `passives` Cargo request at each import, often refused by the rate limit (see the troubleshooting).

- **Matching.** The infobox lists page names (the wiki's own infobox needs exact names too). `buildPassives` turns the name into our id (`toWikiPageId`: `Hunter's Prey` → `hunter-s-prey`), so the case doesn't matter.
- **Item passives.** `Tenacity @ Maul` is the `Tenacity` passive, given by an item. The item is dropped.
- **Unknown passive.** It keeps its name, and a wiki link built from it.
- **Saved with only an id.** Passives of our list used to be saved with only their `bg3PassiveId`. When the combat is loaded, they get their description, icon and link back from the list (`normalizeStoredPassive`); their own texts win.

**Which passives are in the list.** The 200 most used in the infoboxes, most used first: 96 % of the uses, on 2,446 creature pages. They're counted like the actions (see "Which actions are in the list" below), with the `passives` field instead of the feature boxes, and `@ item` removed. To regenerate or extend the list:

1. Read the rows of these pages in the `passives` table (`_pageName`, `name`, `icon`, `brief`, `description`), in batches of 50, slowly (see the rate limits).
2. Find the URLs of their icons (`prop=imageinfo`). Some passives have no icon on the wiki.
3. Clean them through the parser itself, in a temporary Jest test: `decodeHtmlEntities` for the names, `cleanDescription` for the descriptions (the `brief` when there's no description), `buildWikiLink` for the links.
4. Write `bg3-passives.ts`, and add the French `<id>.name` and `<id>.description` keys to `dnd-passives.fr.json`. The `id` is the wiki page's (`toWikiPageId`): it matches the infobox names whatever their case, and keys the French texts.

**Resistances** (`resistances = fire resistance nm, poison immunity`) aren't pages, but keywords: `<damage type> <kind>`, read like the wiki's [Template:Resistance](https://bg3.wiki/wiki/Template:Resistance) does (`bg3-resistances.ts`, with the wiki's spelling variants). They become passives named like on the wiki ("Resistant to Non-Magical Fire"), with their icon (`Fire Resistance NM.png`) and a link to the Resistances page. Their French name is built from the kind and the damage type ("Résistance : Feu (non magique)"), so every one is translated. An unknown value keeps its raw name.

### Translations

The wiki is in English only. The French texts are ours, in dictionaries keyed by our own ids:

- **Conditions:** `dnd-conditions.fr.json`, keyed by the condition id in `bg3-conditions.ts`.
- **Passives:** `dnd-passives.fr.json`, keyed by the passive's wiki page, like the actions (the ids of `bg3-passives.ts` are the same).
- **Actions:** `dnd-actions.fr.json`, keyed by the action's wiki page, from its `wikiLink`: `.../wiki/Lay_on_Hands:_Greater_Healing` → `lay-on-hands-greater-healing` (`getWikiTextId` in `wiki-text.helper.ts`). We key by page, not by name, because two pages may share a name (several "Fly"). Already imported characters get new translations without a re-import.

**Fallback.** When there's no translation, the original English text is shown. The tooltip's switch shows the English description either way.

**Which actions are in the list.** `bg3-actions.ts` holds every action used by at least 3 of the wiki's creatures (2,446 pages, 973 different actions, 4,993 uses): 319 actions, 85 % of the uses. Monster abilities are included, since they're what the enemies of a fight use. They're all translated. To regenerate or extend the list:

1. List the pages using `{{Infobox creature}}` (`list=embeddedin`).
2. Read their wikitext in batches of 50 (`prop=revisions&rvprop=content`).
3. Count the feature boxes, once per page, by page id (`toWikiPageId`), and keep the actions used at least 3 times, most used first.
4. Read their rows in the `actions` table (`ACTION_FIELDS`, `buildPagesWhere`), in batches of 50, slowly (see the rate limits), and the URLs of their icons (`prop=imageinfo`).
5. Build them through the parser itself, in a temporary Jest test: `buildCombatActions`, with boxes holding only the page, so an attack keeps its `"weapon"` damage.
6. Write `bg3-actions.ts` (damage types as `DamageTypeEnum` values), and add the French `<page id>.name`, `<page id>.description` and `<page id>.higherLevels` (when it has one) of the new ones to `dnd-actions.fr.json`. `bg3-actions.test.ts` checks that none is missing.

**Adding a field to the list without regenerating it.** A full regeneration would also bring every change made on the wiki since, descriptions included, while our French texts were written for the old ones. To add only a new field (as done for the range, area, duration, push, conditions, damage notes and what upcasting adds):

1. Download the rows of the 319 pages (`ACTION_FIELDS`, `buildPagesWhere`), or their wikitext for a field read on the page (what upcasting adds), into a JSON file, from a Node script, in batches of 50, 20 s apart, waiting a minute after a 429. A Jest test calling the wiki itself was refused for minutes.
2. In a temporary Jest test, build each action through the parser (`buildCombatActions` with a box holding only the page), take only the new fields from it, add them to the action of `BG3_ACTIONS`, and write the file back (damage types as `DamageTypeEnum` values), in `CombatAction`'s key order. Check that the diff only adds lines.
3. Add the field to `BG3_ACTION_NEW_FIELDS` in `local-storage.ts`. A character keeps its own copy of its actions, saved at its import: when the combat is loaded, an action of our list (same wiki link) gets the fields of this list it doesn't have, and its damages the notes of the list's same dice (`normalizeStoredAction`), so characters imported before don't need a re-import. Its own fields win (its costs, its weapon's damage).

Several actions share a name ("Bite", "Claws", "Multiattack"): their French name holds the creature, "Morsure (loup)", to tell them apart in the form's list.

In `dnd-actions.fr.json`, the first 200 actions (translated first) are in their order of use, then the 119 others in theirs.

**Adding translations.** To translate more actions:

- Get their English text through the parser itself, not the raw export, so it's cleaned exactly like an import (e.g. a temporary Jest test with `@jest-environment node` calling `buildCombatActions` on real rows).
- Add the keys to the dictionary, with distances in meters only.
- Use the official BG3 French names when you know them.

**Another option, not done yet.** The `actions` table has a `uid` field with the game's internal spell name (`Projectile_FireBolt`). With the game files (extracted with LSLib), it could give the official French names for every action.

## Troubleshooting: things to look out for

These all happened, and each one has a regression test in `__tests__/combat-tracker/parsers/`.

- **Page names written in lowercase.** Character pages often write `{{Feature box|main hand attack}}`, and the wiki has no redirect for these. Cargo's `_pageName` comparison is case-sensitive, so the actions were missing (Maggran had 2 actions out of 5). We use `LOWER(_pageName)` in queries, and compare names without case (`isSamePage`).
- **HTML-escaped values.** The export escapes page names and names: `"Hunter&#039;s Mark"`. The query finds the row, but a plain comparison with the box's `Hunter's Mark` fails, and the action is silently dropped. `normalizePageName` decodes the entities, and so do the stored name and wiki link.
- **Numbers instead of text.** Fields that look like text may come as JSON numbers when the value is a plain number: a flat damage of `5` (Armour of Agathys) or `70` (Heal). Calling `.trim()` on them crashed `fetchActions`, and the character lost **all** its actions. Never assume a Cargo field is a string (`WikiDice = string | number | null`).
- **Wiki-only markup in descriptions.** Besides the icons and links, descriptions may hold markup that isn't text:
  - an `<abbr>` marker: `Radiant<abbr …>[[…|DRS]]</abbr>[[Category:Damage Rider As Source]]`;
  - footnotes: `<sup>[[:Calm Emotions#Bugs|See: Bugs]]</sup>`;
  - text escaped twice: `&amp;#8239;`;
  - `&NoBreak;` between the dice and their damage type.

  When a description looks wrong, look at its raw export, then add the case to the `cleanDescription` tests.

- **Templates written as words in passive pages.** Unlike the Cargo exports, the pages' wikitext keeps its templates. The generic cleaning keeps the last unnamed argument of a template (`{{Cond|Charmed}}` → `Charmed`), which drops or cuts some words: `{{Advantage}}` and `{{SavingThrow}}s` (no argument), `{{dist|m=3}}` (a named one), `{{DamageText|1|Healing}}` (two). `renderDescriptionTemplates` renders them first ("Advantage", "Saving Throws", "3 m", "1 Healing"), for the passive descriptions only, so the infobox isn't affected.
- **Several rows for one page.** A page can store several rows (variants of the same action). We prefer the row named after the page.
- **Feature boxes outside the actions.** A page may use feature boxes for other things (allies, summons). When it has an "Attacks and actions" section, only that section is read.
- **Damage types.** Rows may use a type that isn't one: `"Weapon"` when the weapon's own damage applies. The Cargo `weapons` table only uses the 13 real types.
- **Rate limits.** `Special:CargoExport` is rate-limited for anonymous users ("due to bot activity"): it answers `429 Too Many Requests` with an HTML page instead of JSON, with no `Retry-After`. It happens **during a normal import**: two exports a few seconds apart can be refused. That's why the passives no longer use Cargo (Arron and Karlach had lost their descriptions and icons). The actions and weapons still do, for the actions outside our list or changed by their box, so a 429 then leaves a character with only the copies of our actions, and the form says the others are missing (`hasMissingData`), to import it again later. A refused `weapons` request keeps the actions, dealing "weapon" damage, and the form says so too. The API (`api.php`) isn't limited the same way. When scripting many requests, batch them, pause between them, retry after a 429, and send a generic `User-Agent`.
- **Query size.** The MediaWiki API accepts at most 50 titles per request for anonymous users (`MAX_TITLES_PER_REQUEST`). Titles containing a double quote can't be written in a Cargo `where`, so `buildPagesWhere` leaves them out.
- **Images.** Wiki images go through Next's image optimisation (allowed in `next.config.ts` via `BG3_WIKI_IMAGE_PATTERN`). A URL from another host is shown as is (`unoptimized`). A URL still being typed is not displayed (`isDisplayableImageUrl`).

## Tests

- **Parsers:** `__tests__/combat-tracker/parsers/` tests the pure functions, with excerpts of real wikitext and Cargo rows.
- **Server action:** `bg3-wiki.actions.ts` is mocked in the component tests. The tests never call the real wiki.
- **Checking a change against the live wiki:** write a temporary Jest test with `@jest-environment node` that calls the server action's steps, run it, then delete it.
