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

/**
 * When the action recharges, in short: "CR", "LR", "Tour", "Combat". One we
 * don't know stays as written on the wiki.
 */
export const describeRecharge = (recharge: string): string => {
  const key = RECHARGE_KEYS[recharge.trim().toLowerCase()];
  return key ? translate(`actions.recharge.${key}`, "combatTracker") : recharge;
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
