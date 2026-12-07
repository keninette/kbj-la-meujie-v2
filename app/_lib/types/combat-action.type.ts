import type { AbilityEnum } from "../enums/ability.enum";
import type { DamageTypeEnum } from "../enums/damage-type.enum";

export type CombatActionDamage = {
  /** "1d8+1", or "weapon" when the weapon is unknown */
  dice: string;
  /** With both hands, for a versatile weapon: "1d10+1" */
  versatileDice?: string;
  /** Ability whose modifier is added to a weapon's damage; both when it's
   * the best of the two and the scores are unknown (a finesse weapon) */
  abilities?: AbilityEnum[];
  type?: DamageTypeEnum;
  /** When or how it applies, from the wiki: "Per turn", "Non-lethal" */
  info?: string;
};

export type CombatAction = {
  name: string;
  type?: string;
  /**
   * What using it costs: "action", "bonus", "reaction" and/or resources keyed
   * like CombatCharacter.actionResourcesLeft ("2" for a level 2 slot, "wldshp"...),
   * followed by ":<amount>" when more than one is used ("layonh:2")
   */
  costs: string[];
  spellLevel?: number;
  damages?: CombatActionDamage[];
  /** Saving throw ability, e.g. "CON" */
  save?: string;
  isConcentration?: boolean;
  /** "Short rest", "Per turn"... */
  recharge?: string;
  /** As written on the wiki: meters ("18", "1.5"), or "melee", "ranged",
   * "self", "weapon" */
  range?: string;
  /** Area of effect: "radius", "cone", "line"... */
  area?: string;
  areaMeters?: number;
  /** Turns ("10"), or "until long rest", "permanent"... */
  duration?: string;
  /** Meters it pushes the target ("2"), pulls it when negative ("-3"), or
   * "shove" */
  push?: string;
  /** The wiki pages of the conditions it applies: "Prone (condition)" */
  conditions?: string[];
  /** What casting the spell with a higher slot adds, in english: "Creates
   * one additional dart per level" */
  higherLevels?: string;
  /** Weapon or item used, e.g. "Dagger" for a Main Hand Attack */
  item?: string;
  description?: string;
  iconUrl?: string;
  wikiLink?: string;
};
