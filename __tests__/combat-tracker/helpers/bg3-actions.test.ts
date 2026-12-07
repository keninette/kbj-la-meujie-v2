import dndActions from "@/app/_dictionaries/fr/dnd-actions.fr.json";
import { BG3_ACTIONS } from "@/app/combat-tracker/_lib/bg3-wiki/bg3-actions";
import { getWikiTextId } from "@/app/combat-tracker/_lib/wiki-text.helper";

// Not used here: the test reads the dictionary itself
jest.mock("../../../app/_dictionaries/dictionnary", () => ({}));

describe("BG3_ACTIONS", () => {
  it("has a french name and description for every action", () => {
    const untranslated = BG3_ACTIONS.flatMap((action) => {
      const id = getWikiTextId(action);
      return ["name", "description"]
        .map((field) => `${id}.${field}`)
        .filter((key) => !(key in dndActions));
    });
    expect(untranslated).toEqual([]);
  });

  it("has a french text of what upcasting adds for every spell having one", () => {
    const untranslated = BG3_ACTIONS.filter((action) => action.higherLevels)
      .map((action) => `${getWikiTextId(action)}.higherLevels`)
      .filter((key) => !(key in dndActions));
    expect(untranslated).toEqual([]);
  });

  it("lists each wiki page once", () => {
    const pages = BG3_ACTIONS.map((action) => action.wikiLink);
    expect(new Set(pages).size).toBe(pages.length);
  });
});
