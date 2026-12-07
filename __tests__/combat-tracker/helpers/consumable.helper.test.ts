import {
  consumableFromDraft,
  consumableFromLoot,
  EMPTY_CONSUMABLE_DRAFT,
} from "@/app/combat-tracker/_lib/consumable.helper";
import { ConsumableTypeEnum } from "@/app/_lib/enums/consumable-type.enum";
import { ConsumableRechargeEnum } from "@/app/_lib/enums/consumable-recharge.enum";

describe("consumableFromDraft", () => {
  it("gives nothing without a label", () => {
    expect(
      consumableFromDraft({ ...EMPTY_CONSUMABLE_DRAFT, label: "  " }),
    ).toBeNull();
  });

  it("gives it with its label trimmed, its quantity, type and recharge", () => {
    expect(
      consumableFromDraft({
        label: "  Potion de soin ",
        quantity: "3",
        type: ConsumableTypeEnum.POTION,
        recharge: ConsumableRechargeEnum.LONG_REST,
      }),
    ).toEqual({
      label: "Potion de soin",
      quantity: 3,
      type: ConsumableTypeEnum.POTION,
      recharge: ConsumableRechargeEnum.LONG_REST,
    });
  });

  it.each([
    ["1 of it when the quantity is left empty", "", 1],
    ["none of it for a negative quantity", "-2", 0],
  ])("gives %s", (_case, quantity, expected) => {
    expect(
      consumableFromDraft({
        ...EMPTY_CONSUMABLE_DRAFT,
        label: "Corde",
        quantity,
      })?.quantity,
    ).toBe(expected);
  });

  it("leaves out the recharge when there's none, 1 of it by default", () => {
    expect(
      consumableFromDraft({ ...EMPTY_CONSUMABLE_DRAFT, label: "Corde" }),
    ).toEqual({ label: "Corde", quantity: 1, type: ConsumableTypeEnum.OBJECT });
  });
});

describe("consumableFromLoot", () => {
  it.each([
    ["Potion of Healing", ConsumableTypeEnum.POTION],
    ["Elixir of Vigilance", ConsumableTypeEnum.POTION],
    ["Scroll of Grease", ConsumableTypeEnum.SCROLL],
    ["Javelin", ConsumableTypeEnum.OBJECT],
    ["Arrow of Lightning", ConsumableTypeEnum.OBJECT],
  ])("guesses the type of %s from its name", (name, type) => {
    expect(consumableFromLoot(name)).toEqual({
      label: name,
      quantity: 1,
      type,
    });
  });
});
