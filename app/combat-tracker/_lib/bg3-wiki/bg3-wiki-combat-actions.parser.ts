import {
  CombatAction,
  CombatActionDamage,
} from "@/app/_lib/types/combat-action.type";
import { AbilityEnum } from "@/app/_lib/enums/ability.enum";
import {
  DAMAGE_TYPES,
  DamageTypeEnum,
} from "@/app/_lib/enums/damage-type.enum";
import { BG3_ACTIONS } from "./bg3-actions";
import {
  buildWikiLink,
  extractPageTitleFromUrl,
  parseTemplate,
  splitTopLevelParams,
  stripWikiMarkup,
  toFileTitle,
} from "./bg3-wiki.parser";
import { normalizeActionResourceId } from "@/app/combat-tracker/_lib/bg3-wiki/bg3-action-resources";

/** The template every action page starts with */
export const ACTION_PAGE_TEMPLATE = "Feature page";

/**
 * A "{{Feature box|Moonbeam}}" from a character page: the page of an action
 * the character can use, with optional overrides for this character.
 */
export type FeatureBox = {
  page: string;
  item?: string;
  cost?: string;
  recharge?: string;
};

/** Dice, or a flat amount the export gives as a number: "1d8", 5 */
type WikiDice = string | number | null;

/** Text, or a plain number the export gives as a number: "melee", 18 */
type WikiTextOrNumber = string | number | null;

/** A row of the wiki's "actions" Cargo table, as exported in JSON */
export type WikiActionRow = {
  page: string;
  name?: string | null;
  type?: string | null;
  cost?: string | null;
  "spell level"?: number | string | null;
  "damage 1"?: WikiDice;
  "damage 1 type"?: string | null;
  "damage 1 info"?: string | null;
  "damage 2"?: WikiDice;
  "damage 2 type"?: string | null;
  "damage 2 info"?: string | null;
  "damage 3"?: WikiDice;
  "damage 3 type"?: string | null;
  "damage 3 info"?: string | null;
  "damage 4"?: WikiDice;
  "damage 4 type"?: string | null;
  "damage 4 info"?: string | null;
  save?: string | null;
  "is concentration"?: number | boolean | null;
  recharge?: string | null;
  "feature range"?: WikiTextOrNumber;
  aoe?: string | null;
  "aoe m"?: WikiTextOrNumber;
  duration?: WikiTextOrNumber;
  "force m"?: WikiTextOrNumber;
  /** A list field: [""] when there's none */
  conditions?: string[] | string | null;
  brief?: string | null;
  description?: string | null;
  "hotbar icon"?: string | null;
};

/** Fields of the "actions" table read by WikiActionRow */
export const ACTION_FIELDS = [
  "_pageName=page",
  "name",
  "type",
  "cost",
  "spell_level",
  "damage_1",
  "damage_1_type",
  "damage_1_info",
  "damage_2",
  "damage_2_type",
  "damage_2_info",
  "damage_3",
  "damage_3_type",
  "damage_3_info",
  "damage_4",
  "damage_4_type",
  "damage_4_info",
  "save",
  "is_concentration",
  "recharge",
  "feature_range",
  "aoe",
  "aoe_m",
  "duration",
  "force_m",
  "conditions",
  "brief",
  "description",
  "hotbar_icon",
].join(",");

/**
 * A row of the wiki's "weapons" Cargo table: the damage of a "Main Hand
 * Attack" made with it. Its damage includes the enchantment ("1d8 + 1").
 */
export type WikiWeaponRow = {
  page: string;
  damage?: WikiDice;
  "damage type"?: string | null;
  "versatile damage"?: WikiDice;
  "extra damage"?: WikiDice;
  "extra damage type"?: string | null;
  "extra damage 2"?: WikiDice;
  "extra damage 2 type"?: string | null;
  finesse?: number | boolean | null;
  "melee or ranged"?: string | null;
};

/** Fields of the "weapons" table read by WikiWeaponRow */
export const WEAPON_FIELDS = [
  "_pageName=page",
  "damage",
  "damage_type",
  "versatile_damage",
  "extra_damage",
  "extra_damage_type",
  "extra_damage_2",
  "extra_damage_2_type",
  "finesse",
  "melee_or_ranged",
].join(",");

/** The damage of an action dealing the damage of the weapon it is made with */
const WEAPON_DAMAGE = "weapon";

const capitalize = (value: string): string =>
  value.charAt(0).toUpperCase() + value.slice(1);

/**
 * "Off-Hand_Attack_(Melee)" and "off-Hand Attack (Melee)" are the same page.
 * The tables escape the titles: "Hunter&#039;s Mark" is "Hunter's Mark".
 */
const normalizePageName = (page: string): string =>
  capitalize(
    decodeHtmlEntities(page).replaceAll("_", " ").replace(/\s+/g, " ").trim(),
  );

/**
 * Compares page names without case: character pages may write them in
 * lowercase ("main hand attack") while the actions table has the real title
 * ("Main Hand Attack"), and the wiki has no redirect for these
 */
const isSamePage = (page: string, otherPage: string): boolean =>
  normalizePageName(page).toLowerCase() ===
  normalizePageName(otherPage).toLowerCase();

/** Our action of a page (bg3-actions.ts), compared without case like the rows */
export const findBg3Action = (page: string): CombatAction | undefined =>
  BG3_ACTIONS.find((action) =>
    isSamePage(extractPageTitleFromUrl(action.wikiLink!), page),
  );

/**
 * The row of a page in a Cargo table. A page may store several rows
 * (variants): prefer the one named after it.
 */
export const findPageRow = <T extends { page: string; name?: string | null }>(
  rows: T[],
  page: string,
): T | undefined => {
  const pageRows = rows.filter((row) => isSamePage(row.page, page));
  return (
    pageRows.find((row) => row.name && isSamePage(row.name, page)) ??
    pageRows[0]
  );
};

/**
 * The "Attacks and actions" section when the page has one (feature boxes
 * elsewhere may describe other things), else the whole page.
 */
const getActionsSection = (wikitext: string): string => {
  const heading = wikitext.match(/^(=+)\s*Attacks and actions\s*\1\s*$/im);
  if (!heading || heading.index === undefined) {
    return wikitext;
  }
  const level = heading[1].length;
  const rest = wikitext.slice(heading.index + heading[0].length);
  // Ends at the next heading of the same or a higher level
  const next = rest.search(
    new RegExp(`^={1,${level}}[^=].*={1,${level}}\\s*$`, "m"),
  );
  return next === -1 ? rest : rest.slice(0, next);
};

/**
 * Content of each feature box ("Main Hand Attack|item=dagger"), including the
 * ones holding nested templates ("item={{SAI|Dagger}}").
 */
const findFeatureBoxContents = (text: string): string[] => {
  const contents: string[] = [];
  // "Feature box", "feature_box", and "Reaction box" for reactions
  for (const match of text.matchAll(
    /\{\{\s*(?:feature|reaction)[ _]box\s*\|/gi,
  )) {
    const start = match.index + match[0].length;
    let depth = 1;
    let i = start;
    while (i < text.length && depth > 0) {
      const pair = text.slice(i, i + 2);
      if (pair === "{{" || pair === "}}") {
        depth += pair === "{{" ? 1 : -1;
        i += 2;
      } else {
        i++;
      }
    }
    // An unclosed box is ignored
    if (depth === 0) {
      contents.push(text.slice(start, i - 2));
    }
  }
  return contents;
};

/** Lists the same action with the same item once, in order */
export const uniqueFeatureBoxes = (boxes: FeatureBox[]): FeatureBox[] => {
  const seen = new Set<string>();
  return boxes.filter((box) => {
    const key = `${box.page.toLowerCase()}|${box.item ?? ""}`;
    if (seen.has(key)) {
      return false;
    }
    seen.add(key);
    return true;
  });
};

/**
 * "{{Feature box|Main Hand Attack|item=dagger}}" (or "{{Reaction box|…}}")
 * -> { page: "Main Hand Attack", item: "dagger" }
 * Duplicates (same action, same item) are listed once.
 */
export const extractFeatureBoxes = (wikitext: string): FeatureBox[] => {
  const boxes: FeatureBox[] = [];

  for (const content of findFeatureBoxContents(getActionsSection(wikitext))) {
    // Pipes inside [[Link|Label]] or {{Templates|…}} don't separate params
    const [rawPage, ...params] = splitTopLevelParams(content);
    const page = normalizePageName(stripWikiMarkup(rawPage));
    if (!page) {
      continue;
    }

    const box: FeatureBox = { page };
    for (const param of params) {
      const separatorIndex = param.indexOf("=");
      if (separatorIndex === -1) {
        continue;
      }
      const name = param.slice(0, separatorIndex).trim().toLowerCase();
      const trimmedValue = stripWikiMarkup(param.slice(separatorIndex + 1));
      if (
        trimmedValue &&
        (name === "item" || name === "cost" || name === "recharge")
      ) {
        box[name] = trimmedValue;
      }
    }

    boxes.push(box);
  }

  return uniqueFeatureBoxes(boxes);
};

/**
 * Bosses list their actions on a subpage:
 * "{{Main|Minthara/Combat}}" -> "Minthara/Combat"
 */
export const findCombatSubpage = (wikitext: string): string | undefined =>
  wikitext.match(/\{\{\s*Main\s*\|\s*([^|{}]+\/Combat)\s*\}\}/i)?.[1].trim();

/**
 * Cargo query matching the given pages (actions or weapons), without case
 * (see isSamePage). Titles holding a double quote can't be written in the
 * query and are left out: undefined when none is left.
 */
export const buildPagesWhere = (pages: string[]): string | undefined => {
  const quoted = pages
    .filter((page) => !page.includes('"'))
    .map((page) => `"${page.toLowerCase()}"`);
  return quoted.length
    ? `LOWER(_pageName) IN (${quoted.join(",")})`
    : undefined;
};

/**
 * "action, level2" -> ["action", "2"]: resources by their id (see
 * bg3-action-resources.ts), "ba" or "bonus action" -> "bonus".
 * A resource used several times keeps its amount: "layonh:2" -> "layonh:2".
 * The movement, all of it or a part: "movement", "half movement" ->
 * "movement:half", "movement m:6" (or "movement:6") -> "movement:6".
 */
export const parseCosts = (cost: string | null | undefined): string[] =>
  (cost ?? "")
    .split(",")
    .map((entry) => {
      const [name, amount] = entry.split(":").map((part) => part.trim());
      if (/^(half|1\/2) movement$/i.test(name)) {
        return "movement:half";
      }
      if (/^(movement( m)?|m)$/i.test(name)) {
        return amount ? `movement:${amount}` : "movement";
      }
      if (/^(ba|bonus action)$/i.test(name)) {
        return "bonus";
      }
      const key = normalizeActionResourceId(name ?? "");
      return key && amount && amount !== "1" ? `${key}:${amount}` : key;
    })
    .filter(Boolean);

export const decodeHtmlEntities = (value: string): string => {
  const named: Record<string, string> = {
    amp: "&",
    lt: "<",
    gt: ">",
    quot: '"',
    apos: "'",
    nbsp: " ",
    // Joins the dice to their damage type icon: "1d8&NoBreak;<icon>Fire".
    // The icon is removed, so it becomes a space: "1d8 Fire"
    nobreak: " ",
  };
  let previous;
  // Some text is escaped twice ("&amp;#8239;")
  do {
    previous = value;
    value = value.replace(
      /&(#x[0-9a-f]+|#\d+|[a-z]+);/gi,
      (entity, code: string) => {
        if (code.startsWith("#")) {
          const codePoint = /^#x/i.test(code)
            ? parseInt(code.slice(2), 16)
            : parseInt(code.slice(1), 10);
          // A malformed code is kept as written
          return codePoint <= 0x10ffff
            ? String.fromCodePoint(codePoint)
            : entity;
        }
        return named[code.toLowerCase()] ?? entity;
      },
    );
  } while (value !== previous);
  return value;
};

/**
 * Turns an exported description (escaped HTML, icon images, wiki links...)
 * into plain text:
 * "receive <span…>[[File:Disadvantage Icon.png|…]]</span>&#8239;[[Disadvantage]] on…"
 * -> "receive Disadvantage on…"
 */
export const cleanDescription = (value: string | null | undefined): string => {
  const text = decodeHtmlEntities(value ?? "")
    // The wiki's own markers: "Radiant<abbr …>[[…|DRS]]</abbr>[[Category:…]]"
    // and footnotes: "enraged.<sup>[See: Bugs]</sup>"
    .replace(/<(abbr|sup)\b[^>]*>[\s\S]*?<\/\1>/gi, "")
    .replace(/\[\[\s*Category:[^\]]*\]\]/gi, "")
    // Only actual tags: "HP < 50%, else >" is text
    .replace(/<\/?[a-z][a-z0-9-]*(?:\s[^<>]*)?\/?>/gi, "")
    // Icons, which may hold a link: "[[File:x.png|alt=[[Attack Roll]]]]"
    .replace(/\[\[\s*(?:File|Image):(?:[^[\]]|\[\[[^[\]]*\]\])*\]\]/gi, "");

  return stripWikiMarkup(text).replace(/\s+/g, " ").trim();
};

/**
 * Renders the templates that the pages' texts (passive descriptions, a
 * spell's higher levels) use as words, which the generic cleaning would drop
 * or cut: "{{Advantage}}" -> "Advantage", "{{SavingThrow}}s" -> "Saving
 * Throws", "{{dist|m=3}}" -> "3 m", "{{DamageText|1|Healing}}" or
 * "{{damage text|1|Healing}}" -> "1 Healing".
 */
export const renderDescriptionTemplates = (value: string): string =>
  value
    .replace(/\{\{\s*dist\s*\|\s*m\s*=\s*([^|}]+?)\s*\}\}/gi, "$1 m")
    .replace(
      /\{\{\s*Damage\s*Text\s*\|([^|}]+)\|([^|}]+)\}\}/gi,
      (_match, amount: string, type: string) =>
        `${amount.trim()} ${type.trim()}`,
    )
    .replace(/\{\{\s*([^|{}]+?)\s*\}\}/g, (_match, name: string) =>
      name.replace(/([a-z])([A-Z])/g, "$1 $2"),
    );

/**
 * What casting the spell with a higher slot adds, from the {{Feature page}} of
 * its page: "[[Upcasting]]: Creates one additional dart per level also dealing
 * {{damage text|1d4 + 1|Force}}." -> "Creates one additional dart per level
 * also dealing 1d4 + 1 Force." Without the list bullet and the "Upcast:" or
 * "Upcasting:" some pages start with.
 */
export const parseHigherLevels = (wikitext: string): string | undefined =>
  cleanDescription(
    renderDescriptionTemplates(
      (parseTemplate(wikitext, ACTION_PAGE_TEMPLATE)?.["higher levels"] ?? "")
        // The bullet of each line, before they're joined
        .replace(/^\s*\*\s*/gm, ""),
    ),
  ).replace(/^Upcast(ing)?\s*:\s*/i, "") || undefined;

/**
 * "Fire" -> fire. A type we don't know ("Weapon", when the weapon isn't
 * found) is left out.
 */
export const parseDamageType = (
  value: string | null | undefined,
): DamageTypeEnum | undefined =>
  DAMAGE_TYPES.find((type) => type === value?.trim().toLowerCase());

/** "1d8 + 1" -> "1d8+1", 5 -> "5"; nothing when empty */
const toDice = (value: WikiDice | undefined): string | undefined =>
  value === null || value === undefined
    ? undefined
    : String(value).replace(/\s+/g, "") || undefined;

const parseDamages = (row: WikiActionRow): CombatActionDamage[] =>
  ([1, 2, 3, 4] as const).flatMap((index) => {
    const dice = toDice(row[`damage ${index}`]);
    return dice
      ? [
          definedOnly({
            dice,
            type: parseDamageType(row[`damage ${index} type`]),
            info: cleanDescription(row[`damage ${index} info`]) || undefined,
          }),
        ]
      : [];
  });

/** 18 -> "18", "melee" -> "melee"; nothing when empty */
const toText = (value: WikiTextOrNumber | undefined): string | undefined =>
  value === null || value === undefined
    ? undefined
    : decodeHtmlEntities(String(value)).trim() || undefined;

/** 4 or "4" -> 4; nothing when it isn't a number */
const toNumber = (value: WikiTextOrNumber | undefined): number | undefined => {
  const text = toText(value);
  const number = Number(text);
  return text === undefined || Number.isNaN(number) ? undefined : number;
};

/**
 * ["Prone (condition) ", " Hunter&#039;s Mark Quarry (condition)"] ->
 * ["Prone (condition)", "Hunter's Mark Quarry (condition)"]; [""] -> none
 */
const parseConditions = (
  value: WikiActionRow["conditions"],
): string[] | undefined => {
  const conditions = (Array.isArray(value) ? value : [value])
    .map((condition) => toText(condition))
    .filter((condition): condition is string => !!condition);
  return conditions.length ? conditions : undefined;
};

/**
 * The ability added to a weapon's damage: DEX for a ranged weapon, FOR for a
 * melee one, the best of both for a finesse one (both when the scores aren't
 * known)
 */
export const getWeaponAbilities = (
  weapon: WikiWeaponRow,
  abilities: Partial<Record<AbilityEnum, number>>,
): AbilityEnum[] => {
  if (weapon.finesse) {
    const strength = abilities[AbilityEnum.STRENGTH];
    const dexterity = abilities[AbilityEnum.DEXTERITY];
    if (strength === undefined || dexterity === undefined) {
      return [AbilityEnum.STRENGTH, AbilityEnum.DEXTERITY];
    }
    return [
      dexterity > strength ? AbilityEnum.DEXTERITY : AbilityEnum.STRENGTH,
    ];
  }
  return [
    weapon["melee or ranged"]?.toLowerCase() === "ranged"
      ? AbilityEnum.DEXTERITY
      : AbilityEnum.STRENGTH,
  ];
};

/**
 * What a weapon deals: its damage, with its two-handed one if versatile and
 * the ability added, then its extra damages (e.g. fire), without ability.
 * Nothing when the weapon has no damage.
 */
export const getWeaponDamages = (
  weapon: WikiWeaponRow,
  abilities: Partial<Record<AbilityEnum, number>>,
): CombatActionDamage[] => {
  const dice = toDice(weapon.damage);
  if (!dice) {
    return [];
  }
  const versatileDice = toDice(weapon["versatile damage"]);
  const extras = (
    [
      [weapon["extra damage"], weapon["extra damage type"]],
      [weapon["extra damage 2"], weapon["extra damage 2 type"]],
    ] as const
  ).flatMap(([extraDice, type]) => {
    const extra = toDice(extraDice);
    return extra
      ? [definedOnly({ dice: extra, type: parseDamageType(type) })]
      : [];
  });

  return [
    definedOnly({
      dice,
      versatileDice,
      abilities: getWeaponAbilities(weapon, abilities),
      type: parseDamageType(weapon["damage type"]),
    }),
    ...extras,
  ];
};

const parseSpellLevel = (
  value: WikiActionRow["spell level"],
): number | undefined => {
  if (value === null || value === undefined || value === "") {
    return undefined;
  }
  if (value === "cantrip") {
    return 0;
  }
  const level = Number(value);
  return Number.isNaN(level) ? undefined : level;
};

/** Missing optional values are left out rather than stored as undefined */
export const definedOnly = <T extends object>(value: T): T =>
  Object.fromEntries(
    Object.entries(value).filter(
      ([, field]) => field !== undefined && field !== false,
    ),
  ) as T;

export const buildCombatAction = (
  box: FeatureBox,
  row: WikiActionRow,
  iconUrl?: string,
  /** The damages of the box's item, which replace a "weapon" damage */
  weaponDamages: CombatActionDamage[] = [],
  /** What upcasting adds, read on the spell's page (parseHigherLevels) */
  higherLevels?: string,
): CombatAction => {
  const damages = parseDamages(row).flatMap((damage) =>
    damage.dice.toLowerCase() === WEAPON_DAMAGE && weaponDamages.length
      ? weaponDamages
      : [damage],
  );
  return definedOnly({
    name: (row.name && decodeHtmlEntities(row.name)) || box.page,
    type: row.type || undefined,
    // The character page may override the generic cost and recharge
    costs: parseCosts(box.cost ?? row.cost),
    spellLevel: parseSpellLevel(row["spell level"]),
    damages: damages.length ? damages : undefined,
    save: row.save || undefined,
    isConcentration: !!row["is concentration"],
    recharge: box.recharge ?? (row.recharge || undefined),
    range: toText(row["feature range"]),
    area: toText(row.aoe),
    areaMeters: toNumber(row["aoe m"]),
    duration: toText(row.duration),
    push: toText(row["force m"]),
    conditions: parseConditions(row.conditions),
    higherLevels,
    item: box.item ? capitalize(box.item) : undefined,
    description:
      cleanDescription(row.description) ||
      cleanDescription(row.brief) ||
      undefined,
    iconUrl,
    wikiLink: buildWikiLink(decodeHtmlEntities(row.page)),
  });
};

/** "Cure Wounds Unfaded Icon.webp" -> "File:Cure Wounds Unfaded Icon.webp" */
export const getActionIconFile = (row: WikiActionRow): string | undefined =>
  row["hotbar icon"] ? toFileTitle(row["hotbar icon"]) : undefined;

/**
 * One action per feature box, in the page's order. A box whose page isn't in
 * the actions table (a passive, a typo...) is left out. An attack made with
 * a weapon of the weapons table deals its damage, with the character's best
 * ability for a finesse one.
 */
export const buildCombatActions = (
  boxes: FeatureBox[],
  rows: WikiActionRow[],
  {
    iconUrls = new Map(),
    weapons = [],
    abilities = {},
    higherLevels = new Map(),
  }: {
    iconUrls?: Map<string, string>;
    weapons?: WikiWeaponRow[];
    abilities?: Partial<Record<AbilityEnum, number>>;
    /** What upcasting adds, by the row's page */
    higherLevels?: Map<string, string>;
  } = {},
): CombatAction[] =>
  boxes.flatMap((box) => {
    const row = findPageRow(rows, box.page);
    if (!row) {
      return [];
    }
    const iconFile = getActionIconFile(row);
    const weapon = box.item
      ? weapons.find((w) => isSamePage(w.page, box.item!))
      : undefined;
    return [
      buildCombatAction(
        box,
        row,
        iconFile ? iconUrls.get(iconFile) : undefined,
        weapon ? getWeaponDamages(weapon, abilities) : [],
        higherLevels.get(row.page),
      ),
    ];
  });

/** The items of the boxes dealing their weapon's damage: "Club", "Dagger"… */
export const findWeaponItems = (
  boxes: FeatureBox[],
  rows: WikiActionRow[],
): string[] =>
  boxes.flatMap((box) => {
    const dealsWeaponDamage = rows.some(
      (row) =>
        isSamePage(row.page, box.page) &&
        parseDamages(row).some(
          (damage) => damage.dice.toLowerCase() === WEAPON_DAMAGE,
        ),
    );
    return box.item && dealsWeaponDamage ? [box.item] : [];
  });
