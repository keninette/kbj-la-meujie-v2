/**
 * @jest-environment node
 */
import {
  createActionFromWiki,
  createCharacterFromWiki,
  createPassiveFromWiki,
} from "@/app/combat-tracker/_lib/bg3-wiki/bg3-wiki.actions";
import { BG3_ACTIONS } from "@/app/combat-tracker/_lib/bg3-wiki/bg3-actions";
import { Bg3WikiErrorEnum } from "@/app/combat-tracker/_lib/bg3-wiki/bg3-wiki.parser";
import { findBg3Passive } from "@/app/combat-tracker/_lib/bg3-wiki/bg3-passives";

const feyAncestry = findBg3Passive("fey-ancestry")!;
const darkvision = findBg3Passive("darkvision")!;

// What the user is told when an import fails: the parsing itself is tested
// in the parser tests

const KAGHA_URL = "https://bg3.wiki/wiki/Kagha";

const answerWith = (body: unknown, status = 200) =>
  jest
    .spyOn(global, "fetch")
    .mockResolvedValue(new Response(JSON.stringify(body), { status }));

afterEach(() => {
  jest.restoreAllMocks();
});

describe("createCharacterFromWiki errors", () => {
  it("refuses a URL that isn't a wiki page, without calling the wiki", async () => {
    const fetchSpy = jest.spyOn(global, "fetch");

    expect(await createCharacterFromWiki("https://example.com/Kagha")).toEqual({
      error: Bg3WikiErrorEnum.INVALID_URL,
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("says when the page doesn't exist", async () => {
    answerWith({ error: { code: "missingtitle", info: "No such page" } });

    expect(await createCharacterFromWiki(KAGHA_URL)).toEqual({
      error: Bg3WikiErrorEnum.PAGE_NOT_FOUND,
    });
  });

  it("says when the page has no creature infobox", async () => {
    answerWith({ parse: { title: "Kagha", wikitext: "Kagha is a druid." } });

    expect(await createCharacterFromWiki(KAGHA_URL)).toEqual({
      error: Bg3WikiErrorEnum.NO_INFOBOX,
    });
  });

  it.each([
    ["the wiki answers with an error", () => answerWith({}, 500)],
    [
      "the request fails",
      () =>
        jest.spyOn(global, "fetch").mockRejectedValue(new TypeError("offline")),
    ],
  ])("says the import failed when %s", async (_, mockFetch) => {
    mockFetch();

    expect(await createCharacterFromWiki(KAGHA_URL)).toEqual({
      error: Bg3WikiErrorEnum.FETCH_FAILED,
    });
  });

  it("imports the passives from our list, even when the wiki can't give more", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            parse: {
              title: "Kagha",
              wikitext: "{{Infobox creature\n| passives = Darkvision\n}}",
            },
          }),
        ),
      )
      .mockRejectedValue(new TypeError("offline"));

    const { character } = await createCharacterFromWiki(KAGHA_URL);

    expect(character?.passives).toEqual([darkvision]);
  });
});

describe("createCharacterFromWiki loot", () => {
  it.each([
    [
      "the combat subpage's when it has some",
      "== Loot ==\n* {{MdRarityItem|Dagger}}",
      ["Dagger"],
    ],
    ["the page's otherwise", "", ["Spider's Lyre"]],
  ])("reads %s", async (_case, subpageLoot, loot) => {
    jest.spyOn(global, "fetch").mockImplementation(async (input) => {
      const page = new URL(String(input)).searchParams.get("page");
      const answer = (body: unknown) => new Response(JSON.stringify(body));
      if (page === "Minthara") {
        return answer({
          parse: {
            title: page,
            wikitext:
              "{{Infobox creature\n}}\n{{Main|Minthara/Combat}}\n== Loot ==\n* {{MdRarityItem|Spider's Lyre}}",
          },
        });
      }
      if (page === "Minthara/Combat") {
        return answer({
          parse: {
            title: page,
            wikitext: `{{Infobox creature\n}}\n${subpageLoot}`,
          },
        });
      }
      return answer({ query: { pages: [] } });
    });

    const result = await createCharacterFromWiki(
      "https://bg3.wiki/wiki/Minthara",
    );

    expect(result.loot).toEqual(loot);
  });
});

describe("createCharacterFromWiki actions", () => {
  const mistyStep = BG3_ACTIONS.find(
    (action) => action.wikiLink === "https://bg3.wiki/wiki/Misty_Step",
  )!;
  // The wiki, by request: the page, the actions and weapons tables, and the
  // API's other queries (redirects, images) finding nothing
  const answerWiki = (wikitext: string, actionRows: unknown[] = []) =>
    jest.spyOn(global, "fetch").mockImplementation(async (input) => {
      const url = new URL(String(input));
      const answer = (body: unknown) => new Response(JSON.stringify(body));
      if (url.searchParams.get("action") === "parse") {
        return answer({ parse: { title: "Kagha", wikitext } });
      }
      if (url.searchParams.get("title") === "Special:CargoExport") {
        return answer(
          url.searchParams.get("tables") === "actions" ? actionRows : [],
        );
      }
      return answer({ query: { pages: [] } });
    });
  const cargoTables = (fetchSpy: jest.SpyInstance) =>
    fetchSpy.mock.calls
      .map(([input]) => new URL(String(input)).searchParams)
      .filter((params) => params.get("title") === "Special:CargoExport")
      .map((params) => `${params.get("tables")}: ${params.get("where")}`);

  it("copies the actions of our list, without reading the actions table", async () => {
    const fetchSpy = answerWiki(
      "{{Infobox creature\n}}\n{{Feature box|misty step}}",
    );

    const { character, hasMissingData } =
      await createCharacterFromWiki(KAGHA_URL);

    expect(character?.actions).toEqual([mistyStep]);
    expect(cargoTables(fetchSpy)).toEqual([]);
    expect(hasMissingData).toBeUndefined();
  });

  it("reads an action of our list the box changes in the actions table, in the page's order", async () => {
    const fetchSpy = answerWiki(
      "{{Infobox creature\n}}\n{{Feature box|Main Hand Attack|item=Dagger}}\n{{Feature box|Misty Step}}",
      [{ page: "Main Hand Attack", cost: "action", "damage 1": "weapon" }],
    );

    const { character } = await createCharacterFromWiki(KAGHA_URL);

    expect(character?.actions).toEqual([
      expect.objectContaining({ name: "Main Hand Attack", item: "Dagger" }),
      mistyStep,
    ]);
    expect(cargoTables(fetchSpy)).toEqual([
      'actions: LOWER(_pageName) IN ("main hand attack")',
      'weapons: LOWER(_pageName) IN ("dagger")',
    ]);
  });

  it("keeps the actions of our list when the actions table is refused, and tells the others are missing", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    const fetchSpy = answerWiki(
      "{{Infobox creature\n}}\n{{Feature box|Main Hand Attack|item=Dagger}}\n{{Feature box|Misty Step}}",
    );
    const answerPage = fetchSpy.getMockImplementation()!;
    fetchSpy.mockImplementation(async (input, init) =>
      String(input).includes("CargoExport")
        ? new Response("Too Many Requests", { status: 429 })
        : answerPage(input, init),
    );

    const { character, hasMissingData } =
      await createCharacterFromWiki(KAGHA_URL);

    expect(character?.actions).toEqual([mistyStep]);
    expect(hasMissingData).toBe(true);
  });

  it("keeps the copy of an action written by a redirect when the actions table is refused", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    const fetchSpy = answerWiki(
      "{{Infobox creature\n}}\n{{Feature box|Main Hand Attack|item=Dagger}}\n{{Feature box|Mistystep}}",
    );
    const answerPage = fetchSpy.getMockImplementation()!;
    fetchSpy.mockImplementation(async (input, init) => {
      const url = new URL(String(input));
      if (url.searchParams.get("title") === "Special:CargoExport") {
        return new Response("Too Many Requests", { status: 429 });
      }
      // The redirects of the boxes' pages
      if (url.searchParams.get("titles")?.includes("Mistystep")) {
        return new Response(
          JSON.stringify({
            query: {
              redirects: [{ from: "Mistystep", to: "Misty Step" }],
              pages: [{ title: "Misty Step" }],
            },
          }),
        );
      }
      return answerPage(input, init);
    });

    const { character } = await createCharacterFromWiki(KAGHA_URL);

    expect(character?.actions).toEqual([mistyStep]);
  });

  it("keeps an attack without its weapon's damage when the weapons table is refused, and tells it", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    const fetchSpy = answerWiki(
      "{{Infobox creature\n}}\n{{Feature box|Main Hand Attack|item=Dagger}}",
      [{ page: "Main Hand Attack", cost: "action", "damage 1": "weapon" }],
    );
    const answerPage = fetchSpy.getMockImplementation()!;
    fetchSpy.mockImplementation(async (input, init) =>
      new URL(String(input)).searchParams.get("tables") === "weapons"
        ? new Response("Too Many Requests", { status: 429 })
        : answerPage(input, init),
    );

    const { character, hasMissingData } =
      await createCharacterFromWiki(KAGHA_URL);

    expect(character?.actions).toEqual([
      expect.objectContaining({
        item: "Dagger",
        damages: [{ dice: "weapon" }],
      }),
    ]);
    expect(hasMissingData).toBe(true);
  });

  describe("what upcasting adds", () => {
    const wikitext = "{{Infobox creature\n}}\n{{Feature box|Homebrew Bolt}}";
    const rows = [
      { page: "Homebrew Bolt", cost: "action", "spell level": "1" },
    ];
    // The spell's page, read for its text: answered by `answerSpellPage`
    const answerWikiWithSpellPage = (answerSpellPage: () => Response) => {
      const fetchSpy = answerWiki(wikitext, rows);
      const answerPage = fetchSpy.getMockImplementation()!;
      fetchSpy.mockImplementation(async (input, init) =>
        new URL(String(input)).searchParams.get("prop") === "revisions"
          ? answerSpellPage()
          : answerPage(input, init),
      );
    };

    it("reads it on the spell's page", async () => {
      answerWikiWithSpellPage(
        () =>
          new Response(
            JSON.stringify({
              query: {
                pages: [
                  {
                    title: "Homebrew Bolt",
                    revisions: [
                      {
                        slots: {
                          main: {
                            content:
                              "{{Feature page\n| higher levels = More damage.\n}}",
                          },
                        },
                      },
                    ],
                  },
                ],
              },
            }),
          ),
      );

      const { character, hasMissingData } =
        await createCharacterFromWiki(KAGHA_URL);

      expect(character?.actions).toEqual([
        expect.objectContaining({ higherLevels: "More damage." }),
      ]);
      expect(hasMissingData).toBeUndefined();
    });

    it("keeps the spell without it when its page is refused, and tells it", async () => {
      jest.spyOn(console, "error").mockImplementation(() => {});
      answerWikiWithSpellPage(
        () => new Response("Too Many Requests", { status: 429 }),
      );

      const { character, hasMissingData } =
        await createCharacterFromWiki(KAGHA_URL);

      expect(character?.actions).toHaveLength(1);
      expect(character?.actions?.[0].higherLevels).toBeUndefined();
      expect(hasMissingData).toBe(true);
    });
  });
});

describe("createPassiveFromWiki", () => {
  const answerPage = (title: string, wikitext: string) =>
    new Response(JSON.stringify({ parse: { title, wikitext } }));

  it("says when the page isn't a passive", async () => {
    answerWith({
      parse: { title: "Kagha", wikitext: "{{Infobox creature\n}}" },
    });

    expect(await createPassiveFromWiki("https://bg3.wiki/wiki/Kagha")).toEqual({
      error: Bg3WikiErrorEnum.NO_PASSIVE,
    });
  });

  it("adds the icon of a passive we don't know", async () => {
    jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(
        answerPage(
          "Relentless Endurance",
          "{{Passive feature page\n| icon = Relentless Endurance Icon.webp\n}}",
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            query: {
              pages: [
                {
                  title: "File:Relentless Endurance Icon.webp",
                  imageinfo: [{ url: "https://bg3.wiki/w/images/icon.webp" }],
                },
              ],
            },
          }),
        ),
      );

    const { passive } = await createPassiveFromWiki(
      "https://bg3.wiki/wiki/Relentless_Endurance",
    );

    expect(passive?.iconUrl).toBe("https://bg3.wiki/w/images/icon.webp");
  });

  it("still imports the passive when its icon can't be found", async () => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(
        answerPage(
          "Relentless Endurance",
          "{{Passive feature page\n| icon = Relentless Endurance Icon.webp\n}}",
        ),
      )
      .mockRejectedValue(new TypeError("offline"));

    expect(
      await createPassiveFromWiki("https://bg3.wiki/wiki/Relentless_Endurance"),
    ).toEqual({
      passive: {
        name: "Relentless Endurance",
        wikiLink: "https://bg3.wiki/wiki/Relentless_Endurance",
      },
    });
  });

  it("doesn't look for the icon of a passive of our list", async () => {
    const fetchSpy = jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(
        answerPage(
          "Fey Ancestry",
          "{{Passive feature page\n| icon = Fey Ancestry Icon.webp\n}}",
        ),
      );

    expect(
      await createPassiveFromWiki("https://bg3.wiki/wiki/Fey_Ancestry"),
    ).toEqual({
      passive: feyAncestry,
    });
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });
});

describe("createActionFromWiki", () => {
  const METEOR_SWARM_URL = "https://bg3.wiki/wiki/Meteor_Swarm";
  const answer = (body: unknown) => new Response(JSON.stringify(body));
  const meteorSwarmPage = answer({
    parse: {
      title: "Meteor Swarm",
      wikitext: "{{Feature page\n| level = 9\n}}",
    },
  });

  it("says when the page isn't an action", async () => {
    answerWith({
      parse: { title: "Darkvision", wikitext: "{{Passive feature page\n}}" },
    });

    expect(
      await createActionFromWiki("https://bg3.wiki/wiki/Darkvision"),
    ).toEqual({ error: Bg3WikiErrorEnum.NO_ACTION });
  });

  it("copies an action of our list, without reading the actions table", async () => {
    const fetchSpy = jest.spyOn(global, "fetch").mockResolvedValueOnce(
      answer({
        parse: { title: "Misty Step", wikitext: "{{Feature page\n}}" },
      }),
    );

    const { action } = await createActionFromWiki(
      "https://bg3.wiki/wiki/Misty_Step",
    );

    expect(action).toEqual(
      BG3_ACTIONS.find(
        (bg3Action) =>
          bg3Action.wikiLink === "https://bg3.wiki/wiki/Misty_Step",
      ),
    );
    expect(fetchSpy).toHaveBeenCalledTimes(1);
  });

  it("reads another action in the actions table, with its icon", async () => {
    jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(meteorSwarmPage)
      .mockResolvedValueOnce(
        answer([
          {
            page: "Meteor Swarm",
            cost: "action, spell9",
            "hotbar icon": "Meteor Swarm Unfaded Icon.webp",
          },
        ]),
      )
      .mockResolvedValueOnce(
        answer({
          query: {
            pages: [
              {
                title: "File:Meteor Swarm Unfaded Icon.webp",
                imageinfo: [{ url: "https://bg3.wiki/w/images/icon.webp" }],
              },
            ],
          },
        }),
      );

    expect(await createActionFromWiki(METEOR_SWARM_URL)).toEqual({
      action: {
        name: "Meteor Swarm",
        costs: ["action", "9"],
        iconUrl: "https://bg3.wiki/w/images/icon.webp",
        wikiLink: METEOR_SWARM_URL,
      },
    });
  });

  it("says the import failed when the actions table can't be read", async () => {
    jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(meteorSwarmPage)
      .mockResolvedValueOnce(
        new Response("Too Many Requests", { status: 429 }),
      );

    expect(await createActionFromWiki(METEOR_SWARM_URL)).toEqual({
      error: Bg3WikiErrorEnum.FETCH_FAILED,
    });
  });
});
