import { ConsumableRechargeEnum } from "../enums/consumable-recharge.enum";
import { ConsumableTypeEnum } from "../enums/consumable-type.enum";

export type CombatConsumable = {
  label: string;
  /** Kept at 0, until removed by hand */
  quantity: number;
  type: ConsumableTypeEnum;
  recharge?: ConsumableRechargeEnum;
};
