import { translate } from "@/app/_dictionaries/dictionnary";
import { findCharacterIndexById } from "@/app/_lib/combat/combat.helper";
import type { CombatCharacter } from "@/app/_lib/types/combat-character.type";
import type { CombatAction } from "@/app/_lib/types/combat-action.type";
import {
  getDeathState,
  getMaxAlternativeHp,
} from "@/app/combat-tracker/_lib/hp.helper";
import {
  conditionFromDraft,
  describeConditionSave,
  EMPTY_CONDITION_DRAFT,
  findBg3ConditionByPage,
  getConditionName,
  removeConditionSuffix,
  type ConditionDraft,
} from "@/app/combat-tracker/_lib/combat-condition.helper";
import {
  ActionCostKind,
  getDurationTurns,
  parseActionCost,
} from "@/app/combat-tracker/_lib/combat-action.helper";
import {
  getActionResourceName,
  getSpellSlotsFrom,
  isSpellSlot,
} from "@/app/combat-tracker/_lib/action-resource.helper";
import { getWikiText } from "@/app/combat-tracker/_lib/wiki-text.helper";

export type CombatActionFormValues = {
  attackTargetIds: string[];
  /** Taken by each target */
  attackDamage: number;
  healTargetIds: string[];
  /** Given to each target */
  healAmount: number;
  spellUsedName: string;
  spellUsedLevel: string | null;
  /** Uses of the resource spent, e.g. 2 for "layonh:2" */
  spellUsedAmount: number;
  /** Optional: only shown in the history */
  spellUsedTargetIds: string[];
  inflictedConditionTargetIds: string[];
  inflictedCondition: ConditionDraft;
  /** One target: the conditions picked are its own */
  removedConditionsTargetId: string;
  /** Ids of the target's conditions to remove */
  removedConditionIds: string[];
  reviveTargetIds: string[];
  reanimateTargetIds: string[];
};

/** The fields holding the targets of a fieldset, picked in a TargetsInput */
export type TargetIdsField = Extract<
  keyof CombatActionFormValues,
  `${string}TargetIds`
>;

export type ApplyCombatActionFormResult = {
  characters: CombatCharacter[];
  hasChanges: boolean;
  missingAttackTargetIds: string[];
};

// "Gobelin 1 et Gobelin 2"
const listFormat = new Intl.ListFormat("fr", { type: "conjunction" });

export const applyDamageToCharacter = (
  damagedCharacter: CombatCharacter,
  damage: number,
): CombatCharacter => {
  const updatedCharacter = {
    ...damagedCharacter,
    maxAlternativeHp: getMaxAlternativeHp(damagedCharacter),
  };
  let remainingDamage = 0;

  if (updatedCharacter.tempHp) {
    updatedCharacter.tempHp -= damage;
    if (updatedCharacter.tempHp <= 0) {
      remainingDamage = Math.abs(updatedCharacter.tempHp);
      updatedCharacter.tempHp = undefined;
    }

    if (remainingDamage === 0) {
      return updatedCharacter;
    }
  }

  if (updatedCharacter.alternativeHp) {
    updatedCharacter.alternativeHp -=
      remainingDamage > 0 ? remainingDamage : damage;
    if (updatedCharacter.alternativeHp <= 0) {
      remainingDamage = Math.abs(updatedCharacter.alternativeHp);
      updatedCharacter.alternativeHp = undefined;
      updatedCharacter.maxAlternativeHp = undefined;
    }
    if (remainingDamage === 0) {
      return updatedCharacter;
    }
  }

  if (
    updatedCharacter.isDying &&
    (remainingDamage > 0 ? remainingDamage : damage) > 0
  ) {
    updatedCharacter.isDead = true;
    updatedCharacter.isDying = false;
    updatedCharacter.deathSaveThrowsLeft = 3;
    return updatedCharacter;
  }

  updatedCharacter.hp -= remainingDamage > 0 ? remainingDamage : damage;

  return { ...updatedCharacter, ...getDeathState(updatedCharacter) };
};

// Never adds temporary HP, and never heals past the maximum.
export const applyHealToCharacter = (
  healedCharacter: CombatCharacter,
  heal: number,
): CombatCharacter => {
  if (healedCharacter.isDead || heal <= 0) {
    return healedCharacter;
  }

  const updatedCharacter = { ...healedCharacter };

  // Alternative HP takes the whole heal: points above their maximum are lost.
  if (updatedCharacter.alternativeHp) {
    const maxAlternativeHp =
      getMaxAlternativeHp(updatedCharacter) ?? updatedCharacter.alternativeHp;
    updatedCharacter.alternativeHp = Math.max(
      updatedCharacter.alternativeHp,
      Math.min(updatedCharacter.alternativeHp + heal, maxAlternativeHp),
    );
    return updatedCharacter;
  }

  // A dying character's HP can be negative: healing starts from 0.
  updatedCharacter.hp = Math.max(
    updatedCharacter.hp,
    Math.min(Math.max(updatedCharacter.hp, 0) + heal, updatedCharacter.maxHp),
  );
  if (updatedCharacter.isDying && updatedCharacter.hp > 0) {
    updatedCharacter.isDying = false;
    updatedCharacter.deathSaveThrowsLeft = 3;
  }

  return updatedCharacter;
};

export const resetRevivedCharacter = (
  character: CombatCharacter,
): CombatCharacter => ({
  ...character,
  hp: 1,
  alternativeHp: 0,
  maxAlternativeHp: undefined,
  tempHp: 0,
  isDead: false,
  isDying: false,
  deathSaveThrowsLeft: 3,
  conditions: [],
});

/**
 * The "spell used" fieldset filled from an action played: its name, and the
 * resource it spends when the character has enough uses left of it. A spell
 * takes the lowest slot of its level or higher that has. Nothing for an
 * action that is no spell and spends no resource, e.g. a weapon attack.
 * Only its first resource: our actions don't spend two.
 */
export const spellUsedFromAction = (
  action: CombatAction,
  actionResourcesLeft: Record<string, number> = {},
): Pick<
  CombatActionFormValues,
  "spellUsedName" | "spellUsedLevel" | "spellUsedAmount"
> | null => {
  const cost = action.costs
    .map(parseActionCost)
    .find(({ kind }) => kind === ActionCostKind.ACTION_RESOURCE);
  if (!cost?.resource && action.spellLevel === undefined) {
    return null;
  }

  const amount = cost?.amount ?? 1;
  const resource = !cost?.resource
    ? undefined
    : isSpellSlot(cost.resource)
      ? getSpellSlotsFrom(cost.resource, actionResourcesLeft).find(
          ([, left]) => left >= amount,
        )?.[0]
      : (actionResourcesLeft[cost.resource] ?? 0) >= amount
        ? cost.resource
        : undefined;

  return {
    spellUsedName: getWikiText(action, "fr").name,
    spellUsedLevel: resource ?? null,
    spellUsedAmount: resource ? amount : 1,
  };
};

/**
 * The conditions fieldset filled from an action played: the first condition
 * it applies that is one of ours, else the first one by its name, for the
 * action's duration (in turns) and with its saving throw. The DC is the
 * caster's, unknown: left to fill. Nothing for an action applying none.
 */
export const inflictedConditionFromAction = (
  action: CombatAction,
): ConditionDraft | null => {
  const pages = action.conditions ?? [];
  if (pages.length === 0) {
    return null;
  }
  const bg3Condition = pages.map(findBg3ConditionByPage).find(Boolean);

  return {
    ...EMPTY_CONDITION_DRAFT,
    bg3ConditionId: bg3Condition?.id ?? null,
    name: bg3Condition ? "" : removeConditionSuffix(pages[0]),
    duration: (action.duration && getDurationTurns(action.duration)) ?? "",
    saveThrowStat: action.save ?? "",
  };
};

/**
 * The history lines of a turn: one per fieldset whose required fields are
 * filled, in the order of the form. What saving it will apply.
 */
export const describeCombatActionFormValues = (
  values: CombatActionFormValues,
  characters: CombatCharacter[],
  characterName: string,
): string[] => {
  // The names of the targets found, in the order picked; undefined if none
  const targetNames = (ids: string[]) => {
    const names = ids
      .map((id) => characters.find((character) => character.id === id)?.name)
      .filter((name) => name !== undefined);
    return names.length > 0 ? listFormat.format(names) : undefined;
  };
  const character = characterName;
  const entries: string[] = [];

  const revived = targetNames(values.reviveTargetIds);
  if (revived) {
    entries.push(
      translate("history.revive", "combatTracker", {
        character,
        target: revived,
      }),
    );
  }

  const reanimated = targetNames(values.reanimateTargetIds);
  if (reanimated) {
    entries.push(
      translate("history.reanimate", "combatTracker", {
        character,
        target: reanimated,
      }),
    );
  }

  // A miss is recorded too: 0 damage
  const attacked = targetNames(values.attackTargetIds);
  if (attacked) {
    entries.push(
      translate("history.attack", "combatTracker", {
        character,
        target: attacked,
        damage: String(values.attackDamage),
        // "… pour 4 PV chacun" with several targets
        count: String(values.attackTargetIds.length),
      }),
    );
  }

  const healed = targetNames(values.healTargetIds);
  if (healed && values.healAmount > 0) {
    entries.push(
      translate("history.heal", "combatTracker", {
        character,
        target: healed,
        heal: String(values.healAmount),
        count: String(values.healTargetIds.length),
      }),
    );
  }

  const { spellUsedName, spellUsedLevel, spellUsedAmount } = values;
  const resource =
    spellUsedLevel !== null
      ? `${getActionResourceName(spellUsedLevel)}${spellUsedAmount > 1 ? ` ×${spellUsedAmount}` : ""}`
      : undefined;
  if (spellUsedName || resource) {
    const line = translate(
      !spellUsedName
        ? "history.spellLeveled"
        : resource
          ? "history.spell"
          : "history.spellNamed",
      "combatTracker",
      {
        character,
        ...(spellUsedName ? { spell: spellUsedName } : {}),
        ...(resource ? { resource } : {}),
      },
    );
    const spellTarget = targetNames(values.spellUsedTargetIds);
    entries.push(
      spellTarget
        ? `${line} ${translate("history.spellTarget", "combatTracker", { target: spellTarget })}`
        : line,
    );
  }

  const condition = conditionFromDraft(values.inflictedCondition);
  const conditionTarget = targetNames(values.inflictedConditionTargetIds);
  if (condition && conditionTarget) {
    const save = describeConditionSave(condition);
    const line = translate(
      condition.numberOfTurns !== undefined
        ? "history.condition"
        : "history.conditionWithoutDuration",
      "combatTracker",
      {
        character,
        condition: condition.name,
        target: conditionTarget,
        ...(condition.numberOfTurns !== undefined
          ? { duration: String(condition.numberOfTurns) }
          : {}),
      },
    );
    // "… pendant 3 tours (sauvegarde CON DD 13)", as in the condition's chip
    entries.push(
      save
        ? `${line} ${translate("history.conditionSave", "combatTracker", { save })}`
        : line,
    );
  }

  // "… a enlevé les états Empoisonné et Béni à Kagha"
  const removedFrom = characters.find(
    (character) => character.id === values.removedConditionsTargetId,
  );
  const removedNames = (removedFrom?.conditions ?? [])
    .filter((condition) => values.removedConditionIds.includes(condition.id))
    .map(getConditionName);
  if (removedFrom && removedNames.length > 0) {
    entries.push(
      translate("history.removeConditions", "combatTracker", {
        character,
        conditions: listFormat.format(removedNames),
        target: removedFrom.name,
        count: String(removedNames.length),
      }),
    );
  }

  return entries;
};

export const applyCombatActionFormValues = (
  characters: CombatCharacter[],
  selectedCharacterId: string,
  values: CombatActionFormValues,
  createConditionId: () => string,
  currentTurn?: number,
): ApplyCombatActionFormResult => {
  const updatedCharacters = [...characters];
  let hasChanges = false;

  // Changes each target found, unless update returns null (e.g. healing the
  // dead). Returns the ids of the targets not found.
  const updateTargets = (
    targetIds: string[],
    update: (target: CombatCharacter) => CombatCharacter | null,
  ): string[] => {
    const missingTargetIds: string[] = [];
    targetIds.forEach((targetId) => {
      const index = findCharacterIndexById(updatedCharacters, targetId);
      if (index === -1) {
        missingTargetIds.push(targetId);
        return;
      }
      const updatedTarget = update(updatedCharacters[index]);
      if (updatedTarget) {
        updatedCharacters[index] = updatedTarget;
        hasChanges = true;
      }
    });
    return missingTargetIds;
  };

  const missingAttackTargetIds = values.attackDamage
    ? updateTargets(values.attackTargetIds, (target) =>
        applyDamageToCharacter(target, values.attackDamage),
      )
    : [];

  if (values.healAmount) {
    updateTargets(values.healTargetIds, (target) =>
      target.isDead ? null : applyHealToCharacter(target, values.healAmount),
    );
  }

  if (values.spellUsedLevel !== null) {
    const selectedCharacterIndex = findCharacterIndexById(
      updatedCharacters,
      selectedCharacterId,
    );
    const actionResourcesLeft =
      updatedCharacters[selectedCharacterIndex]?.actionResourcesLeft ?? {};
    const remainingUses = actionResourcesLeft[values.spellUsedLevel];
    if (
      typeof remainingUses === "number" &&
      remainingUses >= values.spellUsedAmount
    ) {
      updatedCharacters[selectedCharacterIndex] = {
        ...updatedCharacters[selectedCharacterIndex],
        actionResourcesLeft: {
          ...actionResourcesLeft,
          [values.spellUsedLevel]: remainingUses - values.spellUsedAmount,
        },
      };
      hasChanges = true;
    }
  }

  if (values.removedConditionsTargetId) {
    const targetCharacterIndex = findCharacterIndexById(
      updatedCharacters,
      values.removedConditionsTargetId,
    );
    const conditions =
      updatedCharacters[targetCharacterIndex]?.conditions ?? [];
    const keptConditions = conditions.filter(
      (condition) => !values.removedConditionIds.includes(condition.id),
    );
    if (keptConditions.length < conditions.length) {
      updatedCharacters[targetCharacterIndex] = {
        ...updatedCharacters[targetCharacterIndex],
        conditions: keptConditions,
      };
      hasChanges = true;
    }
  }

  const inflictedCondition = conditionFromDraft(values.inflictedCondition);
  if (inflictedCondition) {
    // Each target gets its own condition, to be removed on its own. Not the
    // ones the attack just killed.
    updateTargets(values.inflictedConditionTargetIds, (target) =>
      target.isDead
        ? null
        : {
            ...target,
            conditions: [
              ...(target.conditions ?? []),
              {
                id: createConditionId(),
                ...inflictedCondition,
                ...(currentTurn !== undefined
                  ? { appliedOnTurn: currentTurn }
                  : {}),
              },
            ],
          },
    );
  }

  updateTargets(values.reviveTargetIds, (target) =>
    target.isDying ? resetRevivedCharacter(target) : null,
  );

  updateTargets(values.reanimateTargetIds, (target) =>
    target.isDead ? resetRevivedCharacter(target) : null,
  );

  return { characters: updatedCharacters, hasChanges, missingAttackTargetIds };
};
