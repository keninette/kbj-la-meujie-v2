import { translate } from "@/app/_dictionaries/dictionnary";
import type { TextLanguage } from "@/app/_lib/types/text-language.type";
import { CombatPassive } from "@/app/_lib/types/combat-passive.type";
import { findResistanceByName } from "./bg3-wiki/bg3-resistances";
import { getWikiText } from "./wiki-text.helper";

/**
 * French name of a resistance passive, built from its kind and damage type:
 * "Resistant to Non-Magical Fire" -> "Résistance : Feu (non magique)".
 * Undefined for another passive.
 */
const translateResistance = (name: string): string | undefined => {
  const resistance = findResistanceByName(name);
  return (
    resistance &&
    translate(`resistance.${resistance.kind.id}`, "combatTracker", {
      type: translate(`damageType.${resistance.type}`, "combatTracker"),
    })
  );
};

/**
 * Name and description of a passive, in french when translated: by its wiki
 * page, like an action, and a resistance by its kind and damage type
 */
export const getPassiveText = (
  passive: CombatPassive,
  language: TextLanguage = "fr",
): { name: string; description: string } => {
  const text = getWikiText(passive, language, "dndPassives");
  return {
    name: (language === "fr" && translateResistance(passive.name)) || text.name,
    description: text.description,
  };
};
