import { DamageTypeEnum } from "@/app/_lib/enums/damage-type.enum";
import { AbilityEnum } from "@/app/_lib/enums/ability.enum";
import {
  ActionCostKind,
  describeArea,
  describeDamage,
  describeDamageInfo,
  describeDuration,
  describePush,
  describeRange,
  describeRecharge,
  getActionGroup,
  getActionResource,
  parseActionCost,
  withActionResource,
  withActionType,
} from "@/app/combat-tracker/_lib/combat-action.helper";

// dictionnary.ts uses top-level await, unsupported by Jest's CJS environment.
// The placeholder values follow the key: "actions.meters(18)"
jest.mock("../../../app/_dictionaries/dictionnary", () => ({
  translate: (key: string, _namespace: string, values?: object) =>
    values ? `${key}(${Object.values(values).join(",")})` : key,
}));

describe("getActionGroup", () => {
  it.each([
    ["an action", ["action"], ActionCostKind.ACTION],
    ["a bonus action", ["bonus"], ActionCostKind.BONUS],
    ["a bonus action with a spell slot", ["bonus", "1"], ActionCostKind.BONUS],
    ["a reaction", ["reaction"], ActionCostKind.REACTION],
    ["an action without cost", [], ActionCostKind.ACTION],
  ])("puts %s in its group", (_, costs, group) => {
    expect(getActionGroup({ name: "Moonbeam", costs })).toBe(group);
  });
});

describe("withActionType", () => {
  it.each([
    ["an action", ["action", "2"], ["bonus", "2"]],
    ["costs without a type", ["2"], ["bonus", "2"]],
    ["the movement", ["action", "movement:half"], ["bonus", "movement:half"]],
  ])("replaces the type of %s, and keeps the rest", (_, costs, expected) => {
    expect(withActionType(costs, ActionCostKind.BONUS)).toEqual(expected);
  });
});

describe("getActionResource", () => {
  it.each([
    ["a spell slot", ["action", "2"], "2"],
    ["a resource used twice", ["action", "layonh:2"], "layonh"],
    ["no resource", ["bonus", "movement"], undefined],
  ])("reads %s", (_, costs, expected) => {
    expect(getActionResource(costs)).toBe(expected);
  });
});

describe("withActionResource", () => {
  it.each([
    ["adds a resource", ["action"], "2", ["action", "2"]],
    ["replaces the resource", ["action", "1"], "rage", ["action", "rage"]],
    ["removes the resource", ["bonus", "layonh:2"], undefined, ["bonus"]],
  ])("%s, and keeps the rest", (_, costs, resource, expected) => {
    expect(withActionResource(costs, resource)).toEqual(expected);
  });
});

describe("parseActionCost", () => {
  it("recognizes the action economy", () => {
    expect(parseActionCost("action")).toEqual({
      kind: ActionCostKind.ACTION,
      amount: 1,
    });
    expect(parseActionCost("bonus").kind).toBe(ActionCostKind.BONUS);
    expect(parseActionCost("reaction").kind).toBe(ActionCostKind.REACTION);
  });

  it("reads spell slots and other resources as action resources, with their amount", () => {
    expect(parseActionCost("3")).toEqual({
      kind: ActionCostKind.ACTION_RESOURCE,
      resource: "3",
      amount: 1,
    });
    expect(parseActionCost("layonh:2")).toEqual({
      kind: ActionCostKind.ACTION_RESOURCE,
      resource: "layonh",
      amount: 2,
    });
  });

  it.each([
    ["all the movement", "movement", undefined],
    ["half of it", "movement:half", "half"],
    ["some meters", "movement:6", "6"],
  ])("recognizes %s", (_, cost, resource) => {
    expect(parseActionCost(cost)).toEqual({
      kind: ActionCostKind.MOVEMENT,
      resource,
      amount: 1,
    });
  });
});

describe("describeDamage", () => {
  it.each([
    [
      "a spell's damage without its type",
      { dice: "2d10", type: DamageTypeEnum.RADIANT },
      "2d10",
    ],
    [
      "a weapon's damage with its ability",
      { dice: "2d6", abilities: [AbilityEnum.STRENGTH] },
      "2d6+ability.str",
    ],
    [
      "a versatile weapon with both abilities of a finesse one",
      {
        dice: "1d6",
        versatileDice: "1d8",
        abilities: [AbilityEnum.STRENGTH, AbilityEnum.DEXTERITY],
      },
      "1d6 (1d8)+ability.str/ability.dex",
    ],
    [
      "the damage of a weapon not found",
      { dice: "weapon", abilities: [AbilityEnum.STRENGTH] },
      "actions.weaponDamage+ability.str",
    ],
  ])("writes %s", (_, damage, expected) => {
    expect(describeDamage(damage)).toBe(expected);
  });
});

describe("describeRecharge", () => {
  it.each([
    ["Short Rest", "actions.recharge.shortRest"],
    ["Long rest", "actions.recharge.longRest"],
    ["Per turn", "actions.recharge.turn"],
    ["turn", "actions.recharge.turn"],
    ["Per battle", "actions.recharge.combat"],
    ["Per Combat", "actions.recharge.combat"],
    ["Once per combat", "actions.recharge.combat"],
  ])("translates %s, whatever its case", (recharge, key) => {
    expect(describeRecharge(recharge)).toBe(key);
  });

  it("keeps a recharge it doesn't know as written on the wiki", () => {
    expect(describeRecharge("Per day")).toBe("Per day");
  });
});

describe("describeRange", () => {
  it.each([
    ["18", "actions.meters(18)"],
    ["1.5", "actions.meters(1,5)"],
    ["melee", "actions.range.melee"],
    ["Self", "actions.range.self"],
    ["Touch", "Touch"],
  ])("describes %s", (range, expected) => {
    expect(describeRange(range)).toBe(expected);
  });
});

describe("describeArea", () => {
  it.each([
    ["Radius", 4, "actions.area.radius actions.meters(4)"],
    ["cone", undefined, "actions.area.cone"],
    ["Wall", 9, "Wall actions.meters(9)"],
  ])("describes %s of %p m", (area, meters, expected) => {
    expect(describeArea(area, meters)).toBe(expected);
  });
});

describe("describeDuration", () => {
  it.each([
    ["10", "actions.duration.turns(10)"],
    ["10 turns", "actions.duration.turns(10)"],
    ["until long rest", "actions.duration.longRest"],
    ["Long rest", "actions.duration.longRest"],
    ["until end of combat", "actions.duration.combat"],
    ["permanent", "actions.duration.permanent"],
    ["Until dawn", "Until dawn"],
  ])("describes %s", (duration, expected) => {
    expect(describeDuration(duration)).toBe(expected);
  });
});

describe("describeDamageInfo", () => {
  it.each([
    ["Per turn", "actions.damageInfo.perTurn"],
    ["Non-lethal damage", "actions.damageInfo.nonLethal"],
    ["Dexterity Saving Throw to halve", "actions.damageInfo.dexHalves"],
    ["Per missile", "Per missile"],
  ])("describes %s", (info, expected) => {
    expect(describeDamageInfo(info)).toBe(expected);
  });
});

describe("describePush", () => {
  it.each([
    ["2", "actions.push.push(actions.meters(2))"],
    ["1.5", "actions.push.push(actions.meters(1,5))"],
    ["-3", "actions.push.pull(actions.meters(3))"],
    ["shove", "actions.push.shove"],
    ["far", "far"],
  ])("describes %s", (push, expected) => {
    expect(describePush(push)).toBe(expected);
  });
});
