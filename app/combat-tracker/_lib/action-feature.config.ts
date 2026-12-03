import { CombatAction } from "@/app/_lib/types/combat-action.type";
import { BG3_ACTIONS } from "./bg3-wiki/bg3-actions";
import { getWikiText } from "./wiki-text.helper";
import { isCombatAction } from "./local-storage";
import { createActionFromWiki } from "./bg3-wiki/bg3-wiki.actions";
import { FeatureKind } from "./feature.type";
import { getDefaultFeatureKey } from "./feature.helper";
import { ActionCostKind } from "./combat-action.helper";

/** Actions, for FeaturesFieldset */
export const ACTION_FEATURE: FeatureKind<CombatAction> = {
  id: "action",
  builtIn: [...BG3_ACTIONS],
  // The same action made with another weapon is another one: a Main Hand
  // Attack with a dagger, then with a sword
  getKey: (action) =>
    action.item
      ? `${getDefaultFeatureKey(action)}|${action.item}`
      : getDefaultFeatureKey(action),
  getName: (action) => getWikiText(action).name,
  // An action, unless its type is chosen (see ActionCostInputs)
  create: (name) => ({ name, costs: [ActionCostKind.ACTION] }),
  isValid: isCombatAction,
  importFromWiki: async (url) => {
    const result = await createActionFromWiki(url);
    return result.error ? { error: result.error } : { feature: result.action };
  },
  wikiUrlExample: "https://bg3.wiki/wiki/Misty_Step",
};
