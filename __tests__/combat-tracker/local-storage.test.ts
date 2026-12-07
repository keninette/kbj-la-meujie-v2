import { DamageTypeEnum } from "@/app/_lib/enums/damage-type.enum";
import {
  loadCombat,
  loadCustomFeatures,
  saveCustomFeatures,
  saveCombat,
} from "@/app/combat-tracker/_lib/local-storage";
import { CombatCharacter } from "@lib/types/combat-character.type";
import { NpcAttitudeEnum } from "@/app/_lib/enums/npc-attitude.enum";
import { ConsumableTypeEnum } from "@/app/_lib/enums/consumable-type.enum";
import { ConsumableRechargeEnum } from "@/app/_lib/enums/consumable-recharge.enum";
import { PASSIVE_FEATURE } from "@/app/combat-tracker/_lib/passive-feature.config";
import { findBg3Passive } from "@/app/combat-tracker/_lib/bg3-wiki/bg3-passives";
import {
  buildCharacter,
  buildCombat,
} from "./_fixtures/combat-tracker.fixtures";

// dictionnary.ts uses top-level await, unsupported by Jest's CJS environment.
jest.mock("../../app/_dictionaries/dictionnary", () => ({
  translate: (key: string) => key,
  hasTranslation: () => false,
}));

describe("loadCombat", () => {
  afterEach(() => {
    localStorage.clear();
  });

  it("returns null when nothing is stored", () => {
    expect(loadCombat()).toBeNull();
  });

  it("round-trips a valid combat through saveCombat/loadCombat", () => {
    const combat = buildCombat([
      buildCharacter({
        passives: [{ name: "Rage" }, { name: "Vision dans le noir" }],
        consumables: [
          {
            label: "Potion de soin",
            quantity: 0,
            type: ConsumableTypeEnum.POTION,
            recharge: ConsumableRechargeEnum.LONG_REST,
          },
        ],
      }),
    ]);

    saveCombat(combat);

    expect(loadCombat()).toEqual(combat);
  });

  it("turns the consumables saved as names into one of each", () => {
    // As saved before the consumables had a quantity and a type
    saveCombat(
      buildCombat([
        buildCharacter({
          usableObjects: ["Potion de soin", "Corde"],
        } as unknown as Partial<CombatCharacter>),
      ]),
    );

    const character = loadCombat()?.characters[0];
    expect(character?.consumables).toEqual([
      { label: "Potion de soin", quantity: 1, type: ConsumableTypeEnum.OBJECT },
      { label: "Corde", quantity: 1, type: ConsumableTypeEnum.OBJECT },
    ]);
    expect(character).not.toHaveProperty("usableObjects");
  });

  it("uses the initiative as roll for characters saved without roll", () => {
    // As saved before the roll existed
    const withoutRoll = {
      ...buildCharacter({ initiativeScore: 17 }),
      initiativeRoll: undefined,
    } as unknown as CombatCharacter;
    saveCombat(buildCombat([withoutRoll]));

    expect(loadCombat()?.characters[0]).toMatchObject({
      initiativeScore: 17,
      initiativeRoll: 17,
    });
  });

  it("fills in the passives of our list saved with only their id, keeping their own texts", () => {
    // As saved before the passives were full copies
    const withIds = buildCharacter({
      passives: [
        { name: "Darkvision", bg3PassiveId: "darkvision" },
        {
          name: "Fey Ancestry",
          bg3PassiveId: "fey-ancestry",
          description: "Typed by hand.",
        },
        { name: "Gone", bg3PassiveId: "not-in-our-list" },
      ],
    } as unknown as Partial<CombatCharacter>);
    saveCombat(buildCombat([withIds]));

    expect(loadCombat()?.characters[0].passives).toEqual([
      findBg3Passive("darkvision"),
      { ...findBg3Passive("fey-ancestry"), description: "Typed by hand." },
      { name: "Gone" },
    ]);
  });

  it("gives an action of our list saved before its range, duration and conditions existed its missing fields, keeping its own", () => {
    // As saved before these fields: its own costs, no duration
    const oldCopy = {
      name: "Piercing Shot",
      costs: ["bonus"],
      damages: [{ dice: "1d8+DEX" }],
      wikiLink: "https://bg3.wiki/wiki/Piercing_Shot",
    };
    saveCombat(buildCombat([buildCharacter({ actions: [oldCopy] })]));

    expect(loadCombat()?.characters[0].actions).toEqual([
      {
        ...oldCopy,
        range: "weapon",
        duration: "2",
        conditions: ["Gaping Wounds (condition)"],
      },
    ]);
  });

  it("gives the damages of an action of our list saved before their notes existed the note of the same dice", () => {
    const oldCopy = {
      name: "Moonbeam",
      costs: ["action", "2"],
      damages: [{ dice: "2d10", type: DamageTypeEnum.RADIANT }],
      wikiLink: "https://bg3.wiki/wiki/Moonbeam",
    };
    saveCombat(buildCombat([buildCharacter({ actions: [oldCopy] })]));

    expect(loadCombat()?.characters[0].actions?.[0].damages).toEqual([
      { dice: "2d10", type: DamageTypeEnum.RADIANT, info: "Per turn" },
    ]);
  });

  it("round-trips the actions", () => {
    const combat = buildCombat([
      buildCharacter({
        actions: [
          {
            name: "Moonbeam",
            type: "spell",
            costs: ["action", "2"],
            spellLevel: 2,
            damages: [
              {
                dice: "2d10",
                type: DamageTypeEnum.RADIANT,
                info: "Per turn",
              },
            ],
            save: "CON",
            isConcentration: true,
            range: "ranged",
            area: "Radius",
            areaMeters: 1,
            duration: "10",
            push: "-3",
            conditions: ["Prone (condition)"],
            higherLevels: "Damage increases by 1d10 Radiant per level.",
            description: "Call down a beam of light.",
            iconUrl: "https://bg3.wiki/w/images/a/ab/Moonbeam.webp",
            wikiLink: "https://bg3.wiki/wiki/Moonbeam",
          },
          { name: "Dodge", costs: [] },
        ],
      }),
    ]);

    saveCombat(combat);

    expect(loadCombat()).toEqual(combat);
  });

  it("round-trips the short description, picture and wiki link", () => {
    const combat = buildCombat([
      buildCharacter({
        shortDescription: "Wood elf Druid level 5",
        imageUrl: "https://bg3.wiki/w/images/5/5d/Portrait_Kagha.png",
        wikiLink: "https://bg3.wiki/wiki/Kagha",
      }),
    ]);

    saveCombat(combat);

    expect(loadCombat()).toEqual(combat);
  });

  it("round-trips idle characters", () => {
    const combat = {
      ...buildCombat([buildCharacter()]),
      idleCharacters: [buildCharacter({ id: "idle-1" })],
    };

    saveCombat(combat);

    expect(loadCombat()).toEqual(combat);
  });

  const withCharacter = (invalid: Record<string, unknown>) =>
    buildCombat([buildCharacter(invalid as Partial<CombatCharacter>)]);

  it.each([
    ["an unknown status", { status: "unknown-status" }],
    [
      "idle characters that are not an array",
      { ...buildCombat([buildCharacter()]), idleCharacters: "not-an-array" },
    ],
    ["a movement that is not a number", withCharacter({ movement: "9" })],
    [
      "an ability that is not a number",
      withCharacter({ abilities: { dex: "16" } }),
    ],
    [
      "a saving throw that is not a number",
      withCharacter({ savingThrows: { wis: "6" } }),
    ],
    [
      "old consumables that are not names",
      withCharacter({ usableObjects: [42] }),
    ],
    [
      "a consumable of an unknown type",
      withCharacter({
        consumables: [{ label: "Potion", quantity: 1, type: "drink" }],
      }),
    ],
    [
      "a consumable without quantity",
      withCharacter({ consumables: [{ label: "Potion", type: "potion" }] }),
    ],
    ["passives without a name", withCharacter({ passives: [{ name: 42 }] })],
    [
      "an action whose costs are not an array",
      withCharacter({ actions: [{ name: "Moonbeam", costs: "action" }] }),
    ],
    [
      "an action with a damage without dice",
      withCharacter({
        actions: [{ name: "Moonbeam", costs: [], damages: [{}] }],
      }),
    ],
    [
      "an action with an unknown damage type",
      withCharacter({
        actions: [
          {
            name: "Moonbeam",
            costs: [],
            damages: [{ dice: "2d10", type: "Radiant" }],
          },
        ],
      }),
    ],
    ["an action without name", withCharacter({ actions: [{ costs: [] }] })],
    [
      "an action whose area size is not a number",
      withCharacter({
        actions: [{ name: "Fireball", costs: [], areaMeters: "4" }],
      }),
    ],
    [
      "an action whose conditions are not strings",
      withCharacter({
        actions: [{ name: "Shove", costs: [], conditions: [{ id: "prone" }] }],
      }),
    ],
  ])("returns null when the stored data has %s", (_, stored) => {
    localStorage.setItem("scratchie-combat-tracker", JSON.stringify(stored));

    expect(loadCombat()).toBeNull();
  });

  it("keeps the NPC attitude, and refuses an unknown one", () => {
    const combat = buildCombat([
      buildCharacter({ isNpc: true, attitude: NpcAttitudeEnum.ENEMY }),
    ]);
    saveCombat(combat);
    expect(loadCombat()?.characters[0].attitude).toBe(NpcAttitudeEnum.ENEMY);

    localStorage.setItem(
      "scratchie-combat-tracker",
      JSON.stringify(
        buildCombat([
          buildCharacter({
            attitude: "grumpy" as unknown as NpcAttitudeEnum,
          }),
        ]),
      ),
    );
    expect(loadCombat()).toBeNull();
  });

  it("returns null when the stored payload is not valid JSON", () => {
    localStorage.setItem("scratchie-combat-tracker", "not-json");

    expect(loadCombat()).toBeNull();
  });

  it("keeps a backup of unreadable stored data", () => {
    localStorage.setItem("scratchie-combat-tracker", "not-json");

    loadCombat();

    expect(localStorage.getItem("scratchie-combat-tracker-backup")).toBe(
      "not-json",
    );
  });
});

describe("loadCustomFeatures", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("round-trips the passives added to the list", () => {
    const passives = [
      { name: "Rage" },
      {
        name: "Relentless Endurance",
        description: "If you reach 0 hit points…",
        wikiLink: "https://bg3.wiki/wiki/Relentless_Endurance",
      },
    ];
    saveCustomFeatures(PASSIVE_FEATURE, passives);

    expect(loadCustomFeatures(PASSIVE_FEATURE)).toEqual(passives);
  });

  it.each([
    ["nothing is stored", null],
    ["the payload is not valid JSON", "not-json"],
    ["the payload is not a list", JSON.stringify({ name: "Rage" })],
  ])("gives an empty list when %s", (_, raw) => {
    jest.spyOn(console, "error").mockImplementation(() => {});
    if (raw !== null) {
      localStorage.setItem("scratchie-combat-tracker-passives", raw);
    }

    expect(loadCustomFeatures(PASSIVE_FEATURE)).toEqual([]);
  });

  it("leaves out an invalid passive, and keeps the others", () => {
    localStorage.setItem(
      "scratchie-combat-tracker-passives",
      JSON.stringify([{ name: "Rage" }, { name: 3 }, "Darkvision"]),
    );

    expect(loadCustomFeatures(PASSIVE_FEATURE)).toEqual([{ name: "Rage" }]);
  });
});
