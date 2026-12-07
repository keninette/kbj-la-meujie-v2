import { createId } from "@/app/combat-tracker/_lib/create-id";
import { isNpcAttitude } from "@/app/_lib/enums/npc-attitude.enum";
import { ABILITIES } from "@/app/_lib/enums/ability.enum";
import {
  DAMAGE_TYPES,
  DamageTypeEnum,
} from "@/app/_lib/enums/damage-type.enum";
import { Combat } from "../../_lib/types/combat.type";
import { CombatCharacter } from "../../_lib/types/combat-character.type";
import { CombatCondition } from "../../_lib/types/combat-condition.type";
import {
  CombatAction,
  CombatActionDamage,
} from "../../_lib/types/combat-action.type";
import { CombatPassive } from "../../_lib/types/combat-passive.type";
import { CombatConsumable } from "../../_lib/types/combat-consumable.type";
import {
  ConsumableTypeEnum,
  isConsumableType,
} from "../../_lib/enums/consumable-type.enum";
import { isConsumableRecharge } from "../../_lib/enums/consumable-recharge.enum";
import { CombatStatusEnum } from "../../_lib/enums/combat-status.enum";
import type { Feature, FeatureKind } from "./feature.type";
import { findBg3Passive } from "./bg3-wiki/bg3-passives";
import { BG3_ACTIONS } from "./bg3-wiki/bg3-actions";

const STORAGE_KEY = "scratchie-combat-tracker";

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null;

const isCombatCondition = (value: unknown): value is CombatCondition => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    (value.bg3ConditionId === undefined ||
      typeof value.bg3ConditionId === "string") &&
    (value.numberOfTurns === undefined ||
      typeof value.numberOfTurns === "number") &&
    (value.appliedOnTurn === undefined ||
      typeof value.appliedOnTurn === "number") &&
    (value.saveThrowStat === undefined ||
      typeof value.saveThrowStat === "string") &&
    (value.saveThrowDc === undefined || typeof value.saveThrowDc === "number")
  );
};

const isOptional = (
  value: unknown,
  type: "string" | "number" | "boolean",
): boolean => value === undefined || typeof value === type;

/** e.g. the abilities: { str: 16, dex: 12 } */
const isOptionalNumberRecord = (value: unknown): boolean =>
  value === undefined ||
  (isRecord(value) &&
    Object.values(value).every((number) => typeof number === "number"));

const isCombatActionDamage = (value: unknown): value is CombatActionDamage =>
  isRecord(value) &&
  typeof value.dice === "string" &&
  isOptional(value.versatileDice, "string") &&
  (value.abilities === undefined ||
    (Array.isArray(value.abilities) &&
      value.abilities.every((ability) => ABILITIES.includes(ability)))) &&
  (value.type === undefined ||
    DAMAGE_TYPES.includes(value.type as DamageTypeEnum)) &&
  isOptional(value.info, "string");

export const isCombatAction = (value: unknown): value is CombatAction =>
  isRecord(value) &&
  typeof value.name === "string" &&
  Array.isArray(value.costs) &&
  value.costs.every((cost) => typeof cost === "string") &&
  (value.damages === undefined ||
    (Array.isArray(value.damages) &&
      value.damages.every(isCombatActionDamage))) &&
  isOptional(value.type, "string") &&
  isOptional(value.spellLevel, "number") &&
  isOptional(value.save, "string") &&
  isOptional(value.isConcentration, "boolean") &&
  isOptional(value.recharge, "string") &&
  isOptional(value.range, "string") &&
  isOptional(value.area, "string") &&
  isOptional(value.areaMeters, "number") &&
  isOptional(value.duration, "string") &&
  isOptional(value.push, "string") &&
  (value.conditions === undefined ||
    (Array.isArray(value.conditions) &&
      value.conditions.every((condition) => typeof condition === "string"))) &&
  isOptional(value.higherLevels, "string") &&
  isOptional(value.item, "string") &&
  isOptional(value.description, "string") &&
  isOptional(value.iconUrl, "string") &&
  isOptional(value.wikiLink, "string");

export const isCombatPassive = (value: unknown): value is CombatPassive =>
  isRecord(value) &&
  typeof value.name === "string" &&
  isOptional(value.description, "string") &&
  isOptional(value.iconUrl, "string") &&
  isOptional(value.wikiLink, "string");

const isCombatConsumable = (value: unknown): value is CombatConsumable =>
  isRecord(value) &&
  typeof value.label === "string" &&
  typeof value.quantity === "number" &&
  isConsumableType(value.type) &&
  (value.recharge === undefined || isConsumableRecharge(value.recharge));

const isCombatCharacter = (value: unknown): value is CombatCharacter => {
  if (!isRecord(value)) {
    return false;
  }

  const conditionsAreValid =
    value.conditions === undefined ||
    (Array.isArray(value.conditions) &&
      value.conditions.every(isCombatCondition));
  const passivesAreValid =
    value.passives === undefined ||
    (Array.isArray(value.passives) && value.passives.every(isCombatPassive));
  const actionsAreValid =
    value.actions === undefined ||
    (Array.isArray(value.actions) && value.actions.every(isCombatAction));
  const consumablesAreValid =
    value.consumables === undefined ||
    (Array.isArray(value.consumables) &&
      value.consumables.every(isCombatConsumable));

  return (
    typeof value.id === "string" &&
    typeof value.name === "string" &&
    (value.shortDescription === undefined ||
      typeof value.shortDescription === "string") &&
    (value.imageUrl === undefined || typeof value.imageUrl === "string") &&
    (value.wikiLink === undefined || typeof value.wikiLink === "string") &&
    typeof value.hp === "number" &&
    typeof value.maxHp === "number" &&
    (value.alternativeHp === undefined ||
      typeof value.alternativeHp === "number") &&
    (value.maxAlternativeHp === undefined ||
      typeof value.maxAlternativeHp === "number") &&
    (value.tempHp === undefined || typeof value.tempHp === "number") &&
    typeof value.isDying === "boolean" &&
    typeof value.isDead === "boolean" &&
    typeof value.isNpc === "boolean" &&
    (value.attitude === undefined || isNpcAttitude(value.attitude)) &&
    typeof value.deathSaveThrowsLeft === "number" &&
    typeof value.ac === "number" &&
    typeof value.initiativeScore === "number" &&
    typeof value.initiativeRoll === "number" &&
    isOptional(value.movement, "number") &&
    isOptional(value.proficiencyBonus, "number") &&
    isOptionalNumberRecord(value.abilities) &&
    isOptionalNumberRecord(value.savingThrows) &&
    isOptionalNumberRecord(value.actionResourcesLeft) &&
    conditionsAreValid &&
    passivesAreValid &&
    actionsAreValid &&
    consumablesAreValid
  );
};

const isCombat = (value: unknown): value is Combat => {
  if (!isRecord(value)) {
    return false;
  }

  return (
    (value.status === CombatStatusEnum.PREPARING ||
      value.status === CombatStatusEnum.ONGOING) &&
    typeof value.currentTurn === "number" &&
    typeof value.selectedCharacterIndex === "number" &&
    Array.isArray(value.characters) &&
    value.characters.every(isCombatCharacter) &&
    (value.idleCharacters === undefined ||
      (Array.isArray(value.idleCharacters) &&
        value.idleCharacters.every(isCombatCharacter))) &&
    Array.isArray(value.history) &&
    value.history.every(
      (entry) =>
        isRecord(entry) &&
        typeof entry.id === "string" &&
        typeof entry.turn === "number" &&
        typeof entry.action === "string",
    )
  );
};

/**
 * A passive of our list saved with only its id ("bg3PassiveId"), before the
 * passives were full copies: it gets its texts, icon and link back. Its own
 * ones win.
 */
const normalizeStoredPassive = (passive: unknown): unknown => {
  if (!isRecord(passive) || passive.bg3PassiveId === undefined) {
    return passive;
  }
  const { bg3PassiveId, ...ownPassive } = passive;
  return {
    ...findBg3Passive(String(bg3PassiveId)),
    ...ownPassive,
  };
};

/** The fields our actions got after characters were saved with them */
const BG3_ACTION_NEW_FIELDS = [
  "range",
  "area",
  "areaMeters",
  "duration",
  "push",
  "conditions",
  "higherLevels",
] as const;

/**
 * An action of our list (same wiki link) saved before it had these fields,
 * or its damages their note ("Per turn"): it gets them from the list. Its own
 * fields win, e.g. its costs or its weapon's damage.
 */
const normalizeStoredAction = (action: unknown): unknown => {
  const bg3Action =
    isRecord(action) &&
    BG3_ACTIONS.find(({ wikiLink }) => wikiLink === action.wikiLink);
  if (!bg3Action) {
    return action;
  }
  const newFields = BG3_ACTION_NEW_FIELDS.filter(
    (field) => bg3Action[field] !== undefined,
  ).map((field) => [field, bg3Action[field]]);
  // The note of the list's damage at the same place, when it's the same dice
  const damages =
    Array.isArray(action.damages) &&
    action.damages.map((damage, index) => {
      const bg3Damage = bg3Action.damages?.[index];
      return isRecord(damage) &&
        bg3Damage?.info &&
        damage.dice === bg3Damage.dice
        ? { info: bg3Damage.info, ...damage }
        : damage;
    });
  return {
    ...Object.fromEntries(newFields),
    ...action,
    ...(damages && { damages }),
  };
};

/**
 * Consumables saved as names ("usableObjects"), before they had a quantity
 * and a type: one object each
 */
const normalizeStoredConsumables = ({
  usableObjects,
  ...character
}: Record<string, unknown>) =>
  Array.isArray(usableObjects)
    ? {
        ...character,
        consumables: usableObjects.map((label) => ({
          label,
          quantity: 1,
          type: ConsumableTypeEnum.OBJECT,
        })),
      }
    : character;

const normalizeStoredCombat = (value: unknown): unknown => {
  if (!isRecord(value)) {
    return value;
  }

  // Characters saved before the initiative roll existed: their initiative
  // was entered as is, so it becomes their roll
  const normalizeCharacters = (list: unknown[]) =>
    list.map((character) =>
      isRecord(character)
        ? {
            ...normalizeStoredConsumables(character),
            id: character.id || createId(),
            ...(character.initiativeRoll === undefined && {
              initiativeRoll: character.initiativeScore,
            }),
            ...(Array.isArray(character.passives) && {
              passives: character.passives.map(normalizeStoredPassive),
            }),
            ...(Array.isArray(character.actions) && {
              actions: character.actions.map(normalizeStoredAction),
            }),
          }
        : character,
    );
  const characters = Array.isArray(value.characters)
    ? normalizeCharacters(value.characters)
    : value.characters;
  const idleCharacters = Array.isArray(value.idleCharacters)
    ? normalizeCharacters(value.idleCharacters)
    : value.idleCharacters;
  const history = Array.isArray(value.history)
    ? value.history.map((entry) =>
        isRecord(entry) ? { ...entry, id: entry.id || createId() } : entry,
      )
    : value.history;

  return {
    ...value,
    characters,
    ...(idleCharacters !== undefined && { idleCharacters }),
    history,
  };
};

export function loadCombat(): Combat | null {
  let raw: string | null = null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }

    const parsed = normalizeStoredCombat(JSON.parse(raw));
    if (!isCombat(parsed)) {
      backupUnreadableCombat(raw);
      return null;
    }

    return parsed;
  } catch (error) {
    console.error("Erreur chargement personnages:", error);
    if (raw) {
      backupUnreadableCombat(raw);
    }
    return null;
  }
}

// Keeps a copy of data we could not read so it is never lost by a later save
function backupUnreadableCombat(raw: string): void {
  try {
    localStorage.setItem(`${STORAGE_KEY}-backup`, raw);
  } catch (error) {
    console.error("Erreur sauvegarde de secours:", error);
  }
}

export function saveCombat(combat: Combat): void {
  try {
    const raw = JSON.stringify(combat);
    localStorage.setItem(STORAGE_KEY, raw);
  } catch (error) {
    console.error("Erreur sauvegarde personnages:", error);
  }
}

export function clearCombat(): void {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch (error) {
    console.error("Erreur suppression personnages:", error);
  }
}

/** The key of a kind's list: "scratchie-combat-tracker-passives" */
const getFeaturesStorageKey = (kind: { id: string }) =>
  `${STORAGE_KEY}-${kind.id}s`;

/**
 * The features (passives, actions) added by hand or imported from the wiki,
 * offered in the list of their fieldset. An invalid one is left out.
 */
export function loadCustomFeatures<T extends Feature>(
  kind: FeatureKind<T>,
): T[] {
  try {
    const parsed: unknown = JSON.parse(
      localStorage.getItem(getFeaturesStorageKey(kind)) ?? "[]",
    );
    return Array.isArray(parsed) ? parsed.filter(kind.isValid) : [];
  } catch (error) {
    console.error("Erreur chargement de la liste:", error);
    return [];
  }
}

export function saveCustomFeatures<T extends Feature>(
  kind: FeatureKind<T>,
  features: T[],
): void {
  try {
    localStorage.setItem(getFeaturesStorageKey(kind), JSON.stringify(features));
  } catch (error) {
    console.error("Erreur sauvegarde de la liste:", error);
  }
}
