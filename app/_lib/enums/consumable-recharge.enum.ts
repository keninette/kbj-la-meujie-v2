/** When a consumable comes back, e.g. the charges of a wand */
export enum ConsumableRechargeEnum {
  SHORT_REST = "shortRest",
  LONG_REST = "longRest",
}

export const isConsumableRecharge = (
  value: unknown,
): value is ConsumableRechargeEnum =>
  Object.values(ConsumableRechargeEnum).includes(
    value as ConsumableRechargeEnum,
  );
