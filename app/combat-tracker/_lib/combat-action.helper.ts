import {
  CombatAction,
  CombatActionDamage,
} from "@/app/_lib/types/combat-action.type";
import { translate } from "@/app/_dictionaries/dictionnary";

export enum ActionCostKind {
  ACTION = "action",
  BONUS = "bonus",
  REACTION = "reaction",
  /** A spell slot, wild shape, lay on hands... (see bg3-action-resources.ts) */
  ACTION_RESOURCE = "actionResource",
  /** All of it, half of it ("movement:half") or some meters ("movement:6") */
  MOVEMENT = "movement",
}

export type ActionCost = {
  kind: ActionCostKind;
  /** Key in CombatCharacter.actionResourcesLeft ("2", "layonh"), none for the
   * action economy; "half" or meters for the movement */
  resource?: string;
  amount: number;
};

/**
 * "action" -> action, "2" -> level 2 spell slot,
 * "layonh:2" -> 2 uses of the "layonh" resource,
 * "movement:6" -> 6 m of movement
 */
export const parseActionCost = (cost: string): ActionCost => {
  const [name, rawAmount] = cost.split(":");
  if (name === ActionCostKind.MOVEMENT) {
    return { kind: ActionCostKind.MOVEMENT, resource: rawAmount, amount: 1 };
  }
  const amount = Number(rawAmount) || 1;
  if (
    name === ActionCostKind.ACTION ||
    name === ActionCostKind.BONUS ||
    name === ActionCostKind.REACTION
  ) {
    return { kind: name, amount };
  }
  return { kind: ActionCostKind.ACTION_RESOURCE, resource: name, amount };
};

/**
 * The dice of a damage, without its type (DamageText shows it): "2d10", or
 * for a weapon "1d6 (1d8)+FOR": its two-handed damage in brackets, then the
 * ability added ("FOR/DEX" when either may be)
 */
export const describeDamage = (damage: CombatActionDamage): string => {
  const versatile = damage.versatileDice ? ` (${damage.versatileDice})` : "";
  const abilities = damage.abilities?.length
    ? `+${damage.abilities
        .map((ability) => translate(`ability.${ability}`, "combatTracker"))
        .join("/")}`
    : "";
  // The weapon wasn't found: its damage is unknown
  const dice =
    damage.dice === "weapon"
      ? translate("actions.weaponDamage", "combatTracker")
      : damage.dice;
  return `${dice}${versatile}${abilities}`;
};

/**
 * A value of the wiki in french, by its key under `prefix`, looked up
 * without case. One we don't know stays as written on the wiki.
 */
const translateWikiValue = (
  value: string,
  keys: Record<string, string>,
  prefix: string,
): string => {
  const key = keys[value.trim().toLowerCase()];
  return key ? translate(`${prefix}.${key}`, "combatTracker") : value;
};

/** "18", 1.5 -> "18 m", "1,5 m" */
const formatMeters = (meters: string | number): string =>
  translate("actions.meters", "combatTracker", {
    meters: Number(meters).toLocaleString("fr"),
  });

const isNumber = (value: string): boolean =>
  value.trim() !== "" && !Number.isNaN(Number(value));

/** The wiki's recharges, without case, and their key under actions.recharge */
const RECHARGE_KEYS: Record<string, string> = {
  "short rest": "shortRest",
  "long rest": "longRest",
  "per turn": "turn",
  turn: "turn",
  "per battle": "combat",
  "per combat": "combat",
  "once per combat": "combat",
};

/** When the action recharges, in short: "CR", "LR", "Tour", "Combat" */
export const describeRecharge = (recharge: string): string =>
  translateWikiValue(recharge, RECHARGE_KEYS, "actions.recharge");

const RANGE_KEYS: Record<string, string> = {
  melee: "melee",
  ranged: "ranged",
  self: "self",
  weapon: "weapon",
  jump: "jump",
};

/** "18" -> "18 m", "melee" -> "CAC", "self" -> "Personnel" */
export const describeRange = (range: string): string =>
  isNumber(range)
    ? formatMeters(range)
    : translateWikiValue(range, RANGE_KEYS, "actions.range");

const AREA_KEYS: Record<string, string> = {
  radius: "radius",
  sphere: "sphere",
  circle: "circle",
  cone: "cone",
  line: "line",
  cube: "cube",
};

/** "radius", 4 -> "Rayon 4 m" */
export const describeArea = (area: string, meters?: number): string =>
  [
    translateWikiValue(area, AREA_KEYS, "actions.area"),
    meters !== undefined && formatMeters(meters),
  ]
    .filter(Boolean)
    .join(" ");

const DURATION_KEYS: Record<string, string> = {
  "until long rest": "longRest",
  "long rest": "longRest",
  permanent: "permanent",
  "until combat end": "combat",
  "until end of combat": "combat",
};

/** "10" or "10 turns" -> "10"; nothing for "until long rest" */
export const getDurationTurns = (duration: string): string | undefined =>
  duration.trim().match(/^(\d+)( turns?)?$/i)?.[1];

/** "10" or "10 turns" -> "10 tours", "until long rest" -> "Jusqu'au repos long" */
export const describeDuration = (duration: string): string => {
  const turns = getDurationTurns(duration);
  return turns
    ? translate("actions.duration.turns", "combatTracker", { count: turns })
    : translateWikiValue(duration, DURATION_KEYS, "actions.duration");
};

/** The notes of our actions' damages, cleaned, under actions.damageInfo */
const DAMAGE_INFO_KEYS: Record<string, string> = {
  "per turn": "perTurn",
  "per weapon attack": "perWeaponAttack",
  "per attack from caster": "perCasterAttack",
  "constitution saving throw to halve": "conHalves",
  "dexterity saving throw to halve": "dexHalves",
  "dexterity saving throw to negate": "dexNegates",
  "on a failed save": "failedSave",
  halved: "halved",
  "non-lethal": "nonLethal",
  "non-lethal damage": "nonLethal",
  delayed: "delayed",
  "when hit by a melee attack": "whenHitInMelee",
  "if the target is undead or a fiend": "undeadOrFiend",
  "if the target creature lands a killing blow": "targetKills",
  "if manually triggered": "manuallyTriggered",
  "if triggered on death": "triggeredOnDeath",
  "against objects with toughness": "againstToughObjects",
  "64 necrotic against plants": "necroticAgainstPlants",
};

/** "Per turn" -> "par tour" */
export const describeDamageInfo = (info: string): string =>
  translateWikiValue(info, DAMAGE_INFO_KEYS, "actions.damageInfo");

/** "2" -> "Repousse de 2 m", "-3" -> "Attire de 3 m", "shove" -> "Repousse" */
export const describePush = (push: string): string => {
  if (!isNumber(push)) {
    return translateWikiValue(push, { shove: "shove" }, "actions.push");
  }
  const meters = Number(push);
  return translate(
    meters < 0 ? "actions.push.pull" : "actions.push.push",
    "combatTracker",
    { distance: formatMeters(Math.abs(meters)) },
  );
};

/** Groups of the actions section, named after the cost they share */
export type ActionGroup =
  | ActionCostKind.ACTION
  | ActionCostKind.BONUS
  | ActionCostKind.REACTION;

export const ACTION_GROUPS: ActionGroup[] = [
  ActionCostKind.ACTION,
  ActionCostKind.BONUS,
  ActionCostKind.REACTION,
];

/**
 * What an action costs of the turn: a bonus action, a reaction, else an
 * action (also when it costs nothing of the turn)
 */
export const getActionType = (costs: string[]): ActionGroup => {
  const kinds = costs.map((cost) => parseActionCost(cost).kind);
  if (kinds.includes(ActionCostKind.BONUS)) {
    return ActionCostKind.BONUS;
  }
  if (kinds.includes(ActionCostKind.REACTION)) {
    return ActionCostKind.REACTION;
  }
  return ActionCostKind.ACTION;
};

/** Bonus actions, then reactions apart; everything else with the actions */
export const getActionGroup = (action: CombatAction): ActionGroup =>
  getActionType(action.costs);

/** The costs with this type first, instead of the other ones */
export const withActionType = (
  costs: string[],
  type: ActionGroup,
): string[] => [
  type,
  ...costs.filter(
    (cost) =>
      !ACTION_GROUPS.some((group) => group === parseActionCost(cost).kind),
  ),
];

/** The first resource used ("2" for a level 2 slot, "rage"), if any */
export const getActionResource = (costs: string[]): string | undefined =>
  costs
    .map(parseActionCost)
    .find((cost) => cost.kind === ActionCostKind.ACTION_RESOURCE)?.resource;

/** The costs with this resource instead of the others, or none */
export const withActionResource = (
  costs: string[],
  resource: string | undefined,
): string[] => [
  ...costs.filter(
    (cost) => parseActionCost(cost).kind !== ActionCostKind.ACTION_RESOURCE,
  ),
  ...(resource ? [resource] : []),
];
