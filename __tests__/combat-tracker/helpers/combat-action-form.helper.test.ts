import {
  applyCombatActionFormValues,
  CombatActionFormValues,
  applyDamageToCharacter,
  applyHealToCharacter,
  describeCombatActionFormValues,
  resetRevivedCharacter,
  spellUsedFromAction,
} from "@/app/combat-tracker/_components/combat-action-form/combat-action-form.helper";
import type { CombatAction } from "@/app/_lib/types/combat-action.type";
import { EMPTY_CONDITION_DRAFT } from "@/app/combat-tracker/_lib/combat-condition.helper";
import { translate } from "@/app/_dictionaries/dictionnary";
import { buildCharacter } from "../_fixtures/combat-tracker.fixtures";

// dictionnary.ts uses top-level await, unsupported by Jest's CJS environment.
jest.mock("../../../app/_dictionaries/dictionnary", () => ({
  translate: jest.fn((key: string) => key),
  hasTranslation: () => false,
}));

describe("applyDamageToCharacter", () => {
  it("applies damage to temporary HP, alternative HP, then regular HP", () => {
    const character = buildCharacter({
      hp: 10,
      tempHp: 2,
      alternativeHp: 4,
    });

    expect(applyDamageToCharacter(character, 8)).toMatchObject({
      hp: 8,
      tempHp: undefined,
      alternativeHp: undefined,
    });
    expect(character).toMatchObject({
      hp: 10,
      tempHp: 2,
      alternativeHp: 4,
    });
  });

  it.each([
    { case: "a player is dying", isNpc: false, isDying: true, isDead: false },
    { case: "an NPC is dead", isNpc: true, isDying: false, isDead: true },
  ])("at 0 HP, $case", ({ isNpc, isDying, isDead }) => {
    const character = buildCharacter({ hp: 5, isNpc });

    expect(applyDamageToCharacter(character, 5)).toMatchObject({
      hp: 0,
      isDying,
      isDead,
    });
  });

  it("kills a dying character when damage reaches them", () => {
    const character = buildCharacter({
      hp: 0,
      isDying: true,
      deathSaveThrowsLeft: 1,
    });

    expect(applyDamageToCharacter(character, 1)).toMatchObject({
      isDying: false,
      isDead: true,
      deathSaveThrowsLeft: 3,
    });
  });
});

describe("applyHealToCharacter", () => {
  it("adds HP without going past the maximum HP", () => {
    const character = buildCharacter({ hp: 4, maxHp: 10 });

    expect(applyHealToCharacter(character, 3).hp).toBe(7);
    expect(applyHealToCharacter(character, 20).hp).toBe(10);
    expect(character.hp).toBe(4);
  });

  it("brings a dying character back from 0 HP and resets their death saves", () => {
    const character = buildCharacter({
      hp: -3,
      isDying: true,
      deathSaveThrowsLeft: 1,
    });

    expect(applyHealToCharacter(character, 2)).toMatchObject({
      hp: 2,
      isDying: false,
      deathSaveThrowsLeft: 3,
    });
  });

  it("does not heal a dead character", () => {
    const character = buildCharacter({ hp: 0, isDead: true });

    expect(applyHealToCharacter(character, 5)).toBe(character);
  });

  it("never adds temporary HP", () => {
    const character = buildCharacter({ hp: 10, maxHp: 10, tempHp: 2 });

    expect(applyHealToCharacter(character, 5)).toMatchObject({
      hp: 10,
      tempHp: 2,
    });
  });

  it("heals alternative HP first and loses what goes past their maximum", () => {
    const character = buildCharacter({
      hp: 4,
      maxHp: 10,
      alternativeHp: 3,
      maxAlternativeHp: 8,
    });

    expect(applyHealToCharacter(character, 4)).toMatchObject({
      hp: 4,
      alternativeHp: 7,
    });
    expect(applyHealToCharacter(character, 20)).toMatchObject({
      hp: 4,
      alternativeHp: 8,
    });
  });

  it("uses the alternative HP value as maximum when none is set", () => {
    const character = buildCharacter({ hp: 10, alternativeHp: 6 });
    const damaged = applyDamageToCharacter(character, 4);

    expect(damaged).toMatchObject({ alternativeHp: 2, maxAlternativeHp: 6 });
    expect(applyHealToCharacter(damaged, 10).alternativeHp).toBe(6);
  });

  it("heals regular HP once alternative HP are gone", () => {
    const character = buildCharacter({ hp: 10, alternativeHp: 4 });
    const damaged = applyDamageToCharacter(character, 6);

    expect(damaged).toMatchObject({
      hp: 8,
      alternativeHp: undefined,
      maxAlternativeHp: undefined,
    });
    expect(applyHealToCharacter(damaged, 1).hp).toBe(9);
  });
});

describe("resetRevivedCharacter", () => {
  it("restores a revived character and clears temporary combat state", () => {
    const character = buildCharacter({
      hp: 0,
      alternativeHp: 4,
      tempHp: 2,
      isDying: true,
      isDead: false,
      deathSaveThrowsLeft: 1,
      conditions: [{ id: "condition-1", name: "Restrained" }],
    });

    expect(resetRevivedCharacter(character)).toMatchObject({
      hp: 1,
      alternativeHp: 0,
      tempHp: 0,
      isDying: false,
      isDead: false,
      deathSaveThrowsLeft: 3,
      conditions: [],
    });
    expect(character.conditions).toHaveLength(1);
  });
});

describe("applyCombatActionFormValues inflicted condition", () => {
  const values: CombatActionFormValues = {
    attackTargetId: "",
    attackDamage: 0,
    healTargetId: "",
    healAmount: 0,
    spellUsedName: "",
    spellUsedLevel: null,
    spellUsedAmount: 1,
    spellUsedTargetId: "",
    inflictedConditionTargetId: "goblin",
    inflictedCondition: {
      ...EMPTY_CONDITION_DRAFT,
      name: "Poisoned",
      duration: "3",
    },
    removedConditionsTargetId: "",
    removedConditionIds: [],
    reviveTargetId: "",
    reanimateTargetId: "",
  };
  const characters = [buildCharacter({ id: "goblin", conditions: [] })];

  it("stores the turn the condition was applied on", () => {
    const { characters: updated } = applyCombatActionFormValues(
      characters,
      "goblin",
      values,
      () => "condition-1",
      2,
    );

    expect(updated[0].conditions).toEqual([
      {
        id: "condition-1",
        name: "Poisoned",
        numberOfTurns: 3,
        appliedOnTurn: 2,
      },
    ]);
  });

  it("has no applied turn outside of a combat", () => {
    const { characters: updated } = applyCombatActionFormValues(
      characters,
      "goblin",
      values,
      () => "condition-1",
    );

    expect(updated[0].conditions?.[0].appliedOnTurn).toBeUndefined();
  });
});

describe("applyCombatActionFormValues removed conditions", () => {
  const poisoned = { id: "poisoned", name: "Poisoned" };
  const blessed = { id: "blessed", name: "Blessed" };
  const prone = { id: "prone", name: "Prone" };
  const characters = [
    buildCharacter({ id: "goblin", conditions: [poisoned, blessed, prone] }),
    buildCharacter({ id: "orc", conditions: [poisoned] }),
  ];
  const values: CombatActionFormValues = {
    attackTargetId: "",
    attackDamage: 0,
    healTargetId: "",
    healAmount: 0,
    spellUsedName: "",
    spellUsedLevel: null,
    spellUsedAmount: 1,
    spellUsedTargetId: "",
    inflictedConditionTargetId: "",
    inflictedCondition: EMPTY_CONDITION_DRAFT,
    removedConditionsTargetId: "goblin",
    removedConditionIds: ["poisoned", "prone"],
    reviveTargetId: "",
    reanimateTargetId: "",
  };

  it("removes only the selected conditions of the target", () => {
    const { characters: updated, hasChanges } = applyCombatActionFormValues(
      characters,
      "hero",
      values,
      () => "condition-1",
    );

    expect(hasChanges).toBe(true);
    expect(updated[0].conditions).toEqual([blessed]);
    expect(updated[1].conditions).toEqual([poisoned]);
  });

  it("keeps a condition inflicted on the same target in the same turn", () => {
    const { characters: updated } = applyCombatActionFormValues(
      characters,
      "hero",
      {
        ...values,
        inflictedConditionTargetId: "goblin",
        inflictedCondition: { ...EMPTY_CONDITION_DRAFT, name: "Burning" },
      },
      () => "condition-1",
    );

    expect(updated[0].conditions).toEqual([
      blessed,
      { id: "condition-1", name: "Burning" },
    ]);
  });

  it("changes nothing when no condition is selected", () => {
    const { hasChanges } = applyCombatActionFormValues(
      characters,
      "hero",
      { ...values, removedConditionIds: [] },
      () => "condition-1",
    );

    expect(hasChanges).toBe(false);
  });
});

describe("spellUsedFromAction", () => {
  it.each<{
    case: string;
    action: CombatAction;
    left: Record<string, number>;
    expected: object;
  }>([
    {
      case: "the slot of the spell's level",
      action: { name: "Moonbeam", costs: ["action", "2"], spellLevel: 2 },
      left: { "1": 2, "2": 1 },
      expected: { spellUsedLevel: "2", spellUsedAmount: 1 },
    },
    {
      case: "the lowest higher slot left, to upcast",
      action: { name: "Moonbeam", costs: ["action", "2"], spellLevel: 2 },
      left: { "1": 2, "2": 0, "4": 1, "3": 1 },
      expected: { spellUsedLevel: "3", spellUsedAmount: 1 },
    },
    {
      case: "a class resource",
      action: { name: "Rage", costs: ["bonus", "rage"] },
      left: { rage: 1 },
      expected: { spellUsedLevel: "rage", spellUsedAmount: 1 },
    },
    {
      case: "several uses of a resource",
      action: { name: "Lay on Hands", costs: ["action", "layonh:2"] },
      left: { layonh: 3 },
      expected: { spellUsedLevel: "layonh", spellUsedAmount: 2 },
    },
    {
      case: "no resource without enough uses left",
      action: { name: "Lay on Hands", costs: ["action", "layonh:2"] },
      left: { layonh: 1 },
      expected: { spellUsedLevel: null, spellUsedAmount: 1 },
    },
    {
      case: "no resource the character doesn't track",
      action: { name: "Rage", costs: ["bonus", "rage"] },
      left: {},
      expected: { spellUsedLevel: null, spellUsedAmount: 1 },
    },
    {
      case: "only the name of a cantrip",
      action: { name: "Fire Bolt", costs: ["action"], spellLevel: 0 },
      left: { "1": 2 },
      expected: { spellUsedLevel: null, spellUsedAmount: 1 },
    },
  ])("fills $case", ({ action, left, expected }) => {
    expect(spellUsedFromAction(action, left)).toEqual({
      spellUsedName: action.name,
      ...expected,
    });
  });

  it("fills nothing for an action that is no spell and spends no resource", () => {
    expect(
      spellUsedFromAction({ name: "Main Hand Attack", costs: ["action"] }),
    ).toBeNull();
  });
});

describe("applyCombatActionFormValues spell used", () => {
  it("spends the amount of uses of the resource", () => {
    const character = buildCharacter({
      id: "paladin",
      actionResourcesLeft: { layonh: 3 },
    });
    const { characters } = applyCombatActionFormValues(
      [character],
      "paladin",
      {
        attackTargetId: "",
        attackDamage: 0,
        healTargetId: "",
        healAmount: 0,
        spellUsedName: "Lay on Hands",
        spellUsedLevel: "layonh",
        spellUsedAmount: 2,
        spellUsedTargetId: "",
        inflictedConditionTargetId: "",
        inflictedCondition: EMPTY_CONDITION_DRAFT,
        removedConditionsTargetId: "",
        removedConditionIds: [],
        reviveTargetId: "",
        reanimateTargetId: "",
      },
      () => "condition-1",
    );

    expect(characters[0].actionResourcesLeft).toEqual({ layonh: 1 });
  });
});

describe("describeCombatActionFormValues", () => {
  beforeEach(() => jest.clearAllMocks());

  const empty: CombatActionFormValues = {
    attackTargetId: "",
    attackDamage: 0,
    healTargetId: "",
    healAmount: 0,
    spellUsedName: "",
    spellUsedLevel: null,
    spellUsedAmount: 1,
    spellUsedTargetId: "",
    inflictedConditionTargetId: "",
    inflictedCondition: EMPTY_CONDITION_DRAFT,
    removedConditionsTargetId: "",
    removedConditionIds: [],
    reviveTargetId: "",
    reanimateTargetId: "",
  };
  const characters = [
    buildCharacter({
      id: "goblin",
      name: "Goblin",
      conditions: [
        { id: "poisoned", name: "Poisoned" },
        { id: "blessed", name: "Blessed" },
      ],
    }),
  ];
  const entriesOf = (values: Partial<CombatActionFormValues>) =>
    describeCombatActionFormValues({ ...empty, ...values }, characters, "Hero");

  it.each<{ case: string; values: Partial<CombatActionFormValues> }>([
    { case: "a revive with its target", values: { reviveTargetId: "goblin" } },
    {
      case: "a reanimation with its target",
      values: { reanimateTargetId: "goblin" },
    },
    {
      case: "a miss: an attack without damage",
      values: { attackTargetId: "goblin" },
    },
    {
      case: "a heal with its target and amount",
      values: { healTargetId: "goblin", healAmount: 3 },
    },
    { case: "a spell with its name only", values: { spellUsedName: "Hex" } },
    { case: "a spell with its slot only", values: { spellUsedLevel: "1" } },
    {
      case: "a condition with its target",
      values: {
        inflictedConditionTargetId: "goblin",
        inflictedCondition: { ...EMPTY_CONDITION_DRAFT, name: "Poisoned" },
      },
    },
  ])("records $case", ({ values }) => {
    expect(entriesOf(values)).toHaveLength(1);
  });

  it("adds the saving throw of a condition, as in its chip", () => {
    expect(
      entriesOf({
        inflictedConditionTargetId: "goblin",
        inflictedCondition: {
          ...EMPTY_CONDITION_DRAFT,
          name: "Poisoned",
          saveThrowStat: "CON",
          saveThrowDc: "13",
        },
      }),
    ).toEqual(["history.conditionWithoutDuration history.conditionSave"]);
  });

  it("adds the target of a spell", () => {
    expect(
      entriesOf({ spellUsedName: "Hex", spellUsedTargetId: "goblin" }),
    ).toEqual(["history.spellNamed history.spellTarget"]);
    expect(translate).toHaveBeenCalledWith(
      "history.spellTarget",
      "combatTracker",
      { target: "Goblin" },
    );
  });

  it.each<{ removedConditionIds: string[]; conditions: string; count: string }>(
    [
      { removedConditionIds: ["poisoned"], conditions: "Poisoned", count: "1" },
      {
        removedConditionIds: ["poisoned", "blessed"],
        conditions: "Poisoned et Blessed",
        count: "2",
      },
    ],
  )(
    "records the $count condition(s) removed from the target, in one line",
    ({ removedConditionIds, conditions, count }) => {
      expect(
        entriesOf({ removedConditionsTargetId: "goblin", removedConditionIds }),
      ).toEqual(["history.removeConditions"]);
      expect(translate).toHaveBeenCalledWith(
        "history.removeConditions",
        "combatTracker",
        { character: "Hero", conditions, target: "Goblin", count },
      );
    },
  );

  it.each<{ case: string; values: Partial<CombatActionFormValues> }>([
    { case: "nothing filled in", values: {} },
    { case: "a heal without amount", values: { healTargetId: "goblin" } },
    { case: "an attack without target", values: { attackDamage: 4 } },
    {
      case: "a spell target without spell",
      values: { spellUsedTargetId: "goblin" },
    },
    {
      case: "a condition without target",
      values: {
        inflictedCondition: { ...EMPTY_CONDITION_DRAFT, name: "Poisoned" },
      },
    },
    {
      case: "a target without condition selected",
      values: { removedConditionsTargetId: "goblin" },
    },
  ])("records nothing for $case", ({ values }) => {
    expect(entriesOf(values)).toEqual([]);
  });
});
