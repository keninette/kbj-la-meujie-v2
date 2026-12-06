import type { CombatCharacter } from "@/app/_lib/types/combat-character.type";

// Defaults to the alternative HP value when no maximum was set.
export const getMaxAlternativeHp = (
  character: CombatCharacter,
): number | undefined => character.maxAlternativeHp || character.alternativeHp;

/**
 * At 0 HP or less, a player is dying and an NPC is dead. A player stays dead once marked so.
 * Above 0 HP, the death saves start anew.
 */
export const getDeathState = ({
  hp,
  isNpc,
  isDead,
  deathSaveThrowsLeft,
}: Pick<
  CombatCharacter,
  "hp" | "isNpc" | "isDead" | "deathSaveThrowsLeft"
>): Pick<CombatCharacter, "isDying" | "isDead" | "deathSaveThrowsLeft"> => ({
  isDying: hp <= 0 && !isNpc && !isDead,
  isDead: hp <= 0 && (isNpc || isDead),
  deathSaveThrowsLeft: hp > 0 ? 3 : deathSaveThrowsLeft,
});
