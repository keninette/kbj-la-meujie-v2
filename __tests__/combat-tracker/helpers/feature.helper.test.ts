import {
  addCustomFeature,
  draftFromFeature,
  EMPTY_FEATURE_DRAFT,
  featureFromDraft,
} from "@/app/combat-tracker/_lib/feature.helper";
import { PASSIVE_FEATURE } from "@/app/combat-tracker/_lib/passive-feature.config";
import { CombatPassive } from "@/app/_lib/types/combat-passive.type";

// dictionnary.ts uses top-level await, unsupported by Jest's CJS environment.
jest.mock("../../../app/_dictionaries/dictionnary", () => ({
  translate: (key: string) => key,
  hasTranslation: () => false,
}));

describe("featureFromDraft", () => {
  it("gives nothing without a name", () => {
    expect(
      featureFromDraft(PASSIVE_FEATURE, {
        ...EMPTY_FEATURE_DRAFT,
        name: "  ",
        description: "x",
      }),
    ).toBeNull();
  });

  it("trims a typed feature, and leaves out an empty description", () => {
    expect(
      featureFromDraft(PASSIVE_FEATURE, {
        ...EMPTY_FEATURE_DRAFT,
        name: "  Rage  ",
      }),
    ).toStrictEqual({ name: "Rage" });
    expect(
      featureFromDraft(PASSIVE_FEATURE, {
        ...EMPTY_FEATURE_DRAFT,
        name: "Rage",
        description: "  Hits harder.  ",
      }),
    ).toStrictEqual({ name: "Rage", description: "Hits harder." });
  });

  it("keeps the other data of an imported feature, even once edited", () => {
    const imported = draftFromFeature({
      name: "Relentless Endurance",
      description: "If you reach 0 hit points…",
      iconUrl: "https://bg3.wiki/w/images/icon.webp",
      wikiLink: "https://bg3.wiki/wiki/Relentless_Endurance",
    });

    expect(
      featureFromDraft(PASSIVE_FEATURE, {
        ...imported,
        name: "Endurance implacable",
        description: "",
      }),
    ).toStrictEqual({
      name: "Endurance implacable",
      iconUrl: "https://bg3.wiki/w/images/icon.webp",
      wikiLink: "https://bg3.wiki/wiki/Relentless_Endurance",
    });
  });
});

describe("addCustomFeature", () => {
  it.each([
    [
      "its wiki page",
      { name: "Endurance", wikiLink: "https://bg3.wiki/wiki/X" },
      { name: "Relentless Endurance", wikiLink: "https://bg3.wiki/wiki/X" },
    ],
    [
      "its name, case ignored",
      { name: "rage" },
      { name: "Rage", description: "Hits harder." },
    ],
  ])("replaces the same feature, found by %s", (_, previous, feature) => {
    expect(
      addCustomFeature(PASSIVE_FEATURE, [{ name: "Other" }, previous], feature),
    ).toEqual([{ name: "Other" }, feature]);
  });

  it("leaves out one of our list: it's already offered", () => {
    const customFeatures: CombatPassive[] = [{ name: "Rage" }];

    expect(
      addCustomFeature(PASSIVE_FEATURE, customFeatures, {
        name: "Darkvision",
        wikiLink: "https://bg3.wiki/wiki/Darkvision",
      }),
    ).toBe(customFeatures);
  });
});
