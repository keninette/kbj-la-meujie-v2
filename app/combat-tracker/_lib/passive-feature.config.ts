import { CombatPassive } from "@/app/_lib/types/combat-passive.type";
import { BG3_PASSIVES } from "./bg3-wiki/bg3-passives";
import { getPassiveText } from "./passive-text.helper";
import { isCombatPassive } from "./local-storage";
import { createPassiveFromWiki } from "./bg3-wiki/bg3-wiki.actions";
import { FeatureKind } from "./feature.type";
import { getDefaultFeatureKey } from "./feature.helper";

/** Passives, for FeaturesFieldset */
export const PASSIVE_FEATURE: FeatureKind<CombatPassive> = {
  id: "passive",
  // Only their id: their texts, icon and link are in bg3-passives.ts
  builtIn: BG3_PASSIVES.map((bg3Passive) => ({
    name: bg3Passive.name,
    bg3PassiveId: bg3Passive.id,
  })),
  getKey: (passive) => passive.bg3PassiveId ?? getDefaultFeatureKey(passive),
  getName: (passive) => getPassiveText(passive).name,
  create: (name) => ({ name }),
  isValid: isCombatPassive,
  importFromWiki: async (url) => {
    const result = await createPassiveFromWiki(url);
    return result.error ? { error: result.error } : { feature: result.passive };
  },
  wikiUrlExample: "https://bg3.wiki/wiki/Relentless_Endurance",
};
