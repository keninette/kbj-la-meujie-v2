import { getDeathState } from "@/app/combat-tracker/_lib/hp.helper";

describe("getDeathState", () => {
  it.each([
    {
      case: "a player at 0 HP is dying, and keeps their death saves",
      character: { hp: 0, isNpc: false, isDead: false, deathSaveThrowsLeft: 1 },
      expected: { isDying: true, isDead: false, deathSaveThrowsLeft: 1 },
    },
    {
      case: "a player marked dead stays dead, and no longer dying, below 0 HP",
      character: { hp: -3, isNpc: false, isDead: true, deathSaveThrowsLeft: 3 },
      expected: { isDying: false, isDead: true, deathSaveThrowsLeft: 3 },
    },
    {
      case: "an NPC at 0 HP is dead",
      character: { hp: 0, isNpc: true, isDead: false, deathSaveThrowsLeft: 3 },
      expected: { isDying: false, isDead: true, deathSaveThrowsLeft: 3 },
    },
    {
      case: "a character above 0 HP is neither dying nor dead, and has all their death saves",
      character: { hp: 1, isNpc: false, isDead: true, deathSaveThrowsLeft: 1 },
      expected: { isDying: false, isDead: false, deathSaveThrowsLeft: 3 },
    },
  ])("$case", ({ character, expected }) => {
    expect(getDeathState(character)).toEqual(expected);
  });
});
