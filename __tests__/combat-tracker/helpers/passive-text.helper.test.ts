import { findBg3Passive } from "@/app/combat-tracker/_lib/bg3-wiki/bg3-passives";
import { getPassiveText } from "@/app/combat-tracker/_lib/passive-text.helper";

// Only Darkvision's name is translated
jest.mock("../../../app/_dictionaries/dictionnary", () => ({
  translate: (key: string, _: string, values?: { type: string }) =>
    values ? `fr:${key}(${values.type})` : `fr:${key}`,
  hasTranslation: (key: string, namespace: string) =>
    namespace === "dndPassives" && key === "darkvision.name",
}));

const darkvision = findBg3Passive("darkvision")!;

describe("getPassiveText", () => {
  it("takes the french texts of its wiki page when translated", () => {
    expect(getPassiveText(darkvision)).toEqual({
      name: "fr:darkvision.name",
      description: darkvision.description,
    });
  });

  it.each([
    ["in english", darkvision, "en"],
    ["without a wiki page", { name: "Darkvision", description: "Sees." }, "fr"],
  ] as const)("keeps the original name %s", (_, passive, language) => {
    expect(getPassiveText(passive, language).name).toBe("Darkvision");
  });

  it("builds the french name of a resistance from its kind and damage type", () => {
    expect(getPassiveText({ name: "Resistant to Non-Magical Fire" })).toEqual({
      name: "fr:resistance.resistantNm(fr:damageType.fire)",
      description: "",
    });
  });
});
