import {
  applyCombatActionFormValues,
  CombatActionFormValues,
  applyDamageToCharacter,
  applyHealToCharacter,
  describeCombatActionFormValues,
  inflictedConditionFromAction,
  resetRevivedCharacter,
  spellUsedFromAction,
} from "@/app/combat-tracker/_components/character-stats/_components/combat-action-form/combat-action-form.helper";
import type { CombatAction } from "@/app/_lib/types/combat-action.type";
import { EMPTY_CONDITION_DRAFT } from "@/app/combat-tracker/_lib/combat-condition.helper";
import { translate } from "@/app/_dictionaries/dictionnary";
import { buildCharacter } from "../_fixtures/combat-tracker.fixtures";

// dictionnary.ts uses top-level await, unsupported by Jest's CJS environment.
jest.mock("../../../app/_dictionaries/dictionnary", () => ({
  translate: jest.fn((key: string) => key),
  hasTranslation: () => false,
}));

const emptyValues: CombatActionFormValues = {
  attackTargetIds: [],
  attackDamage: 0,
  healTargetIds: [],
  healAmount: 0,
  spellUsedName: "",
  spellUsedLevel: null,
  spellUsedAmount: 1,
  spellUsedTargetIds: [],
  inflictedConditionTargetIds: [],
  inflictedCondition: EMPTY_CONDITION_DRAFT,
  removedConditionsTargetId: "",
  removedConditionIds: [],
  reviveTargetIds: [],
  reanimateTargetIds: [],
};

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
    ...emptyValues,
    inflictedConditionTargetIds: ["goblin"],
    inflictedCondition: {
      ...EMPTY_CONDITION_DRAFT,
      name: "Poisoned",
      duration: "3",
    },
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

  it("gives each target its own condition", () => {
    let conditionCount = 0;
    const { characters: updated } = applyCombatActionFormValues(
      [...characters, buildCharacter({ id: "orc", conditions: [] })],
      "hero",
      { ...values, inflictedConditionTargetIds: ["goblin", "orc"] },
      () => `condition-${++conditionCount}`,
    );

    expect(updated.map((character) => character.conditions)).toEqual([
      [{ id: "condition-1", name: "Poisoned", numberOfTurns: 3 }],
      [{ id: "condition-2", name: "Poisoned", numberOfTurns: 3 }],
    ]);
  });
});

describe("applyCombatActionFormValues several targets", () => {
  const characters = [
    buildCharacter({ id: "goblin", hp: 6, maxHp: 10 }),
    buildCharacter({ id: "orc", hp: 6, maxHp: 10 }),
    buildCharacter({ id: "wolf", hp: 6, maxHp: 10 }),
  ];

  it.each<{
    case: string;
    values: Partial<CombatActionFormValues>;
    hp: number[];
  }>([
    {
      case: "damages",
      values: { attackTargetIds: ["goblin", "orc"], attackDamage: 4 },
      hp: [2, 2, 6],
    },
    {
      case: "heals",
      values: { healTargetIds: ["goblin", "orc"], healAmount: 4 },
      hp: [10, 10, 6],
    },
  ])("$case each target, and only them", ({ values, hp }) => {
    const { characters: updated } = applyCombatActionFormValues(
      characters,
      "hero",
      { ...emptyValues, ...values },
      () => "condition-1",
    );

    expect(updated.map((character) => character.hp)).toEqual(hp);
  });

  it("gives no condition to a target the attack killed", () => {
    const { characters: updated } = applyCombatActionFormValues(
      // An NPC dies at 0 HP
      [{ ...characters[0], isNpc: true }, characters[1], characters[2]],
      "hero",
      {
        ...emptyValues,
        attackTargetIds: ["goblin"],
        attackDamage: 20,
        inflictedConditionTargetIds: ["goblin", "orc"],
        inflictedCondition: { ...EMPTY_CONDITION_DRAFT, name: "Burning" },
      },
      () => "condition-1",
    );

    expect(updated.map((character) => character.conditions ?? [])).toEqual([
      [],
      [{ id: "condition-1", name: "Burning" }],
      [],
    ]);
  });

  it("reports the attack targets not found, and still damages the others", () => {
    const { characters: updated, missingAttackTargetIds } =
      applyCombatActionFormValues(
        characters,
        "hero",
        { ...emptyValues, attackTargetIds: ["gone", "orc"], attackDamage: 4 },
        () => "condition-1",
      );

    expect(missingAttackTargetIds).toEqual(["gone"]);
    expect(updated.map((character) => character.hp)).toEqual([6, 2, 6]);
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
    ...emptyValues,
    removedConditionsTargetId: "goblin",
    removedConditionIds: ["poisoned", "prone"],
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
        inflictedConditionTargetIds: ["goblin"],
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

describe("inflictedConditionFromAction", () => {
  const action = (fields: Partial<CombatAction>): CombatAction => ({
    name: "Spell",
    costs: ["action"],
    ...fields,
  });

  it.each([
    [
      "one of ours, for the action's turns and with its save",
      action({
        conditions: ["Prone (condition)"],
        duration: "2 turns",
        save: "DEX",
      }),
      { bg3ConditionId: "prone", duration: "2", saveThrowStat: "DEX" },
    ],
    [
      "one of ours before one we don't know",
      action({
        conditions: ["Gaping Wounds (condition)", "Prone (condition)"],
      }),
      { bg3ConditionId: "prone" },
    ],
    [
      "one we don't know by its name, without a duration that isn't in turns",
      action({
        conditions: ["Gaping Wounds (condition)"],
        duration: "until long rest",
      }),
      { name: "Gaping Wounds" },
    ],
  ])("fills the condition %s", (_, value, expected) => {
    expect(inflictedConditionFromAction(value)).toEqual({
      ...EMPTY_CONDITION_DRAFT,
      ...expected,
    });
  });

  it("fills nothing for an action applying no condition", () => {
    expect(inflictedConditionFromAction(action({}))).toBeNull();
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
        ...emptyValues,
        spellUsedName: "Lay on Hands",
        spellUsedLevel: "layonh",
        spellUsedAmount: 2,
      },
      () => "condition-1",
    );

    expect(characters[0].actionResourcesLeft).toEqual({ layonh: 1 });
  });
});

describe("describeCombatActionFormValues", () => {
  beforeEach(() => jest.clearAllMocks());

  const characters = [
    buildCharacter({
      id: "goblin",
      name: "Goblin",
      conditions: [
        { id: "poisoned", name: "Poisoned" },
        { id: "blessed", name: "Blessed" },
      ],
    }),
    buildCharacter({ id: "orc", name: "Orc" }),
  ];
  const entriesOf = (values: Partial<CombatActionFormValues>) =>
    describeCombatActionFormValues(
      { ...emptyValues, ...values },
      characters,
      "Hero",
    );

  it.each<{ case: string; values: Partial<CombatActionFormValues> }>([
    {
      case: "a revive with its target",
      values: { reviveTargetIds: ["goblin"] },
    },
    {
      case: "a reanimation with its target",
      values: { reanimateTargetIds: ["goblin"] },
    },
    {
      case: "a miss: an attack without damage",
      values: { attackTargetIds: ["goblin"] },
    },
    {
      case: "a heal with its target and amount",
      values: { healTargetIds: ["goblin"], healAmount: 3 },
    },
    { case: "a spell with its name only", values: { spellUsedName: "Hex" } },
    { case: "a spell with its slot only", values: { spellUsedLevel: "1" } },
    {
      case: "a condition with its target",
      values: {
        inflictedConditionTargetIds: ["goblin"],
        inflictedCondition: { ...EMPTY_CONDITION_DRAFT, name: "Poisoned" },
      },
    },
  ])("records $case", ({ values }) => {
    expect(entriesOf(values)).toHaveLength(1);
  });

  it("records an action on several targets in one line, their names joined in the order picked", () => {
    expect(
      entriesOf({ attackTargetIds: ["orc", "goblin"], attackDamage: 4 }),
    ).toEqual(["history.attack"]);
    expect(translate).toHaveBeenCalledWith("history.attack", "combatTracker", {
      character: "Hero",
      target: "Orc et Goblin",
      damage: "4",
      // "chacun": the damage is taken by each target
      count: "2",
    });
  });

  it("adds the saving throw of a condition, as in its chip", () => {
    expect(
      entriesOf({
        inflictedConditionTargetIds: ["goblin"],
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
      entriesOf({ spellUsedName: "Hex", spellUsedTargetIds: ["goblin"] }),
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
    { case: "a heal without amount", values: { healTargetIds: ["goblin"] } },
    { case: "an attack without target", values: { attackDamage: 4 } },
    {
      case: "a spell target without spell",
      values: { spellUsedTargetIds: ["goblin"] },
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
