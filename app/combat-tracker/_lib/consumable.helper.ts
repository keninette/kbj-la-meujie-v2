import { CombatConsumable } from "@/app/_lib/types/combat-consumable.type";
import { ConsumableTypeEnum } from "@/app/_lib/enums/consumable-type.enum";
import { ConsumableRechargeEnum } from "@/app/_lib/enums/consumable-recharge.enum";

/** A consumable being typed in the form: its quantity as typed, no recharge: "" */
export type ConsumableDraft = {
  label: string;
  quantity: string;
  type: ConsumableTypeEnum;
  recharge: ConsumableRechargeEnum | "";
};

export const EMPTY_CONSUMABLE_DRAFT: ConsumableDraft = {
  label: "",
  quantity: "1",
  type: ConsumableTypeEnum.OBJECT,
  recharge: "",
};

/**
 * The consumable, with its label trimmed, and 1 of it when the quantity is
 * left empty. Null without a label.
 */
export const consumableFromDraft = ({
  label,
  quantity,
  type,
  recharge,
}: ConsumableDraft): CombatConsumable | null => {
  const trimmedLabel = label.trim();
  if (!trimmedLabel) {
    return null;
  }
  const count = parseInt(quantity, 10);
  return {
    label: trimmedLabel,
    quantity: Number.isNaN(count) ? 1 : Math.max(count, 0),
    type,
    ...(recharge && { recharge }),
  };
};

/**
 * An item of a wiki page's loot, its type guessed from its name:
 * "Potion of Healing", "Elixir of Vigilance" -> potion, "Scroll of Grease" ->
 * scroll, anything else -> object
 */
export const consumableFromLoot = (name: string): CombatConsumable => ({
  label: name,
  quantity: 1,
  type: /^(potion|elixir)\b/i.test(name)
    ? ConsumableTypeEnum.POTION
    : /^scroll\b/i.test(name)
      ? ConsumableTypeEnum.SCROLL
      : ConsumableTypeEnum.OBJECT,
});
