/** What a consumable is: it chooses its icon */
export enum ConsumableTypeEnum {
  POTION = "potion",
  SCROLL = "scroll",
  OBJECT = "object",
}

export const isConsumableType = (value: unknown): value is ConsumableTypeEnum =>
  Object.values(ConsumableTypeEnum).includes(value as ConsumableTypeEnum);
