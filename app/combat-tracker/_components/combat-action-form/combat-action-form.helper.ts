import { findCharacterIndexById } from "@/app/_lib/combat/combat.helper";
import type { CombatCharacter } from "@/app/_lib/types/combat-character.type";
import type { CombatAction } from "@/app/_lib/types/combat-action.type";
import { getMaxAlternativeHp } from "@/app/combat-tracker/_lib/hp.helper";
import {
  conditionFromDraft,
  type ConditionDraft,
} from "@/app/combat-tracker/_lib/combat-condition.helper";
import {
  ActionCostKind,
  parseActionCost,
} from "@/app/combat-tracker/_lib/combat-action.helper";
import { findBg3ActionResource } from "@/app/combat-tracker/_lib/bg3-wiki/bg3-action-resources";
import { ActionResourceTypeEnum } from "@/app/_lib/enums/action-resource-type.enum";
import { getWikiText } from "@/app/combat-tracker/_lib/wiki-text.helper";

export type CombatActionFormValues = {
  attackTargetId: string;
  attackDamage: number;
  healTargetId: string;
  healAmount: number;
  spellUsedName: string;
  spellUsedLevel: string | null;
  /** Uses of the resource spent, e.g. 2 for "layonh:2" */
  spellUsedAmount: number;
  inflictedConditionTargetId: string;
  inflictedCondition: ConditionDraft;
  reviveTargetId: string;
  reanimateTargetId: string;
};

export type ApplyCombatActionFormResult = {
  characters: CombatCharacter[];
  hasChanges: boolean;
  missingAttackTargetId: string | null;
};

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
  if (updatedCharacter.hp <= 0) {
    updatedCharacter.isDying = true;
  }

  return updatedCharacter;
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
  const hasEnough = (id: string) => (actionResourcesLeft[id] ?? 0) >= amount;
  const isSpellSlot =
    cost?.resource &&
    findBg3ActionResource(cost.resource)?.type ===
      ActionResourceTypeEnum.SPELL_SLOT;
  const resource = isSpellSlot
    ? Object.keys(actionResourcesLeft)
        .filter(
          (id) =>
            findBg3ActionResource(id)?.type ===
              ActionResourceTypeEnum.SPELL_SLOT &&
            Number(id) >= Number(cost.resource) &&
            hasEnough(id),
        )
        .sort((a, b) => Number(a) - Number(b))[0]
    : cost?.resource && hasEnough(cost.resource)
      ? cost.resource
      : undefined;

  return {
    spellUsedName: getWikiText(action, "fr").name,
    spellUsedLevel: resource ?? null,
    spellUsedAmount: resource ? amount : 1,
  };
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
  let missingAttackTargetId: string | null = null;

  if (values.attackTargetId && values.attackDamage) {
    const targetCharacterIndex = findCharacterIndexById(
      updatedCharacters,
      values.attackTargetId,
    );
    if (targetCharacterIndex === -1) {
      missingAttackTargetId = values.attackTargetId;
    } else {
      updatedCharacters[targetCharacterIndex] = applyDamageToCharacter(
        updatedCharacters[targetCharacterIndex],
        values.attackDamage,
      );
      hasChanges = true;
    }
  }

  if (values.healTargetId && values.healAmount) {
    const targetCharacterIndex = findCharacterIndexById(
      updatedCharacters,
      values.healTargetId,
    );
    if (
      targetCharacterIndex !== -1 &&
      !updatedCharacters[targetCharacterIndex].isDead
    ) {
      updatedCharacters[targetCharacterIndex] = applyHealToCharacter(
        updatedCharacters[targetCharacterIndex],
        values.healAmount,
      );
      hasChanges = true;
    }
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

  const inflictedCondition = conditionFromDraft(values.inflictedCondition);
  if (inflictedCondition && values.inflictedConditionTargetId) {
    const targetCharacterIndex = findCharacterIndexById(
      updatedCharacters,
      values.inflictedConditionTargetId,
    );
    if (targetCharacterIndex !== -1) {
      const newCondition = {
        id: createConditionId(),
        ...inflictedCondition,
        ...(currentTurn !== undefined ? { appliedOnTurn: currentTurn } : {}),
      };
      updatedCharacters[targetCharacterIndex] = {
        ...updatedCharacters[targetCharacterIndex],
        conditions: [
          ...(updatedCharacters[targetCharacterIndex].conditions ?? []),
          newCondition,
        ],
      };
      hasChanges = true;
    }
  }

  if (values.reviveTargetId) {
    const targetCharacterIndex = findCharacterIndexById(
      updatedCharacters,
      values.reviveTargetId,
    );
    if (
      targetCharacterIndex !== -1 &&
      updatedCharacters[targetCharacterIndex].isDying
    ) {
      updatedCharacters[targetCharacterIndex] = resetRevivedCharacter(
        updatedCharacters[targetCharacterIndex],
      );
      hasChanges = true;
    }
  }

  if (values.reanimateTargetId) {
    const targetCharacterIndex = findCharacterIndexById(
      updatedCharacters,
      values.reanimateTargetId,
    );
    if (
      targetCharacterIndex !== -1 &&
      updatedCharacters[targetCharacterIndex].isDead
    ) {
      updatedCharacters[targetCharacterIndex] = resetRevivedCharacter(
        updatedCharacters[targetCharacterIndex],
      );
      hasChanges = true;
    }
  }

  return { characters: updatedCharacters, hasChanges, missingAttackTargetId };
};
