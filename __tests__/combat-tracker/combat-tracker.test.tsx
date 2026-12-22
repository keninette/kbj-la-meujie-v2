import "@testing-library/jest-dom";
import {
  act,
  cleanup,
  render,
  screen,
  fireEvent,
  waitFor,
  within,
} from "@testing-library/react";
import { CombatCharacter } from "@lib/types/combat-character.type";
import { NpcAttitudeEnum } from "@/app/_lib/enums/npc-attitude.enum";
import { DamageTypeEnum } from "@/app/_lib/enums/damage-type.enum";
import { ConsumableTypeEnum } from "@/app/_lib/enums/consumable-type.enum";
import { ConsumableRechargeEnum } from "@/app/_lib/enums/consumable-recharge.enum";
import EditCharacterForm from "@/app/combat-tracker/_components/edit-character-form/EditCharacterForm";
import CombatActionForm from "@/app/combat-tracker/_components/character-stats/_components/combat-action-form/CombatActionForm";
import {
  createActionFromWiki,
  createCharacterFromWiki,
  createPassiveFromWiki,
} from "@/app/combat-tracker/_lib/bg3-wiki/bg3-wiki.actions";
import { Bg3WikiErrorEnum } from "@/app/combat-tracker/_lib/bg3-wiki/bg3-wiki.parser";
import CharacterStats from "@/app/combat-tracker/_components/character-stats/CharacterStats";
import { BG3_ACTIONS } from "@/app/combat-tracker/_lib/bg3-wiki/bg3-actions";
import { buildCharacter } from "./_fixtures/combat-tracker.fixtures";
import { findBg3Passive } from "@/app/combat-tracker/_lib/bg3-wiki/bg3-passives";

const feyAncestry = findBg3Passive("fey-ancestry")!;
const darkvision = findBg3Passive("darkvision")!;

// dictionnary.ts uses top-level await, unsupported by Jest's CJS environment.
// Only the Fire Bolt action and the Darkvision passive are translated
jest.mock("../../app/_dictionaries/dictionnary", () => ({
  translate: (key: string) => key,
  hasTranslation: (key: string, namespace: string) =>
    (namespace === "dndActions" && key.startsWith("fire-bolt.")) ||
    (namespace === "dndPassives" && key.startsWith("darkvision.")),
}));

// Never call the real wiki from the tests
jest.mock("../../app/combat-tracker/_lib/bg3-wiki/bg3-wiki.actions", () => ({
  createCharacterFromWiki: jest.fn(),
  createPassiveFromWiki: jest.fn(),
  createActionFromWiki: jest.fn(),
}));
const mockedCreateFromWiki = jest.mocked(createCharacterFromWiki);
const mockedCreatePassiveFromWiki = jest.mocked(createPassiveFromWiki);
const mockedCreateActionFromWiki = jest.mocked(createActionFromWiki);

describe("EditCharacterForm hp/isDying/isDead behavior", () => {
  it("sets isDying to true and reveals the isDead checkbox when hp is set to 0", () => {
    render(<EditCharacterForm initialCharacter={buildCharacter()} />);

    expect(screen.queryByTestId("isDead")).not.toBeInTheDocument();

    fireEvent.change(screen.getByTestId("hp"), {
      target: { value: "0" },
    });

    expect(screen.getByTestId("isDead")).not.toBeChecked();
  });

  it("clears isDying and forces isDead back to false when hp goes back to 1 or more", () => {
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter({
          hp: 0,
          isDead: true,
        })}
      />,
    );

    expect(screen.getByTestId("isDead")).toBeChecked();

    fireEvent.change(screen.getByTestId("hp"), {
      target: { value: "5" },
    });

    expect(screen.queryByTestId("isDead")).not.toBeInTheDocument();
  });

  it("keeps isDead checked while hp stays at 0 or less across unrelated field edits", () => {
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter({
          hp: 0,
          isDead: true,
        })}
      />,
    );

    fireEvent.change(screen.getByTestId("name"), {
      target: { value: "Legolas" },
    });

    expect(screen.getByTestId("isDead")).toBeChecked();
  });

  it("keeps the isDead checkbox once ticked, so a dead player can be brought back to dying", () => {
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter({ hp: 0, isDying: true })}
      />,
    );

    fireEvent.click(screen.getByTestId("isDead"));
    expect(screen.getByTestId("isDead")).toBeChecked();

    fireEvent.click(screen.getByTestId("isDead"));
    expect(screen.getByTestId("isDead")).not.toBeChecked();
  });

  it("never shows the isDead checkbox for an NPC: its death follows its HP", () => {
    render(
      <EditCharacterForm initialCharacter={buildCharacter({ isNpc: true })} />,
    );

    fireEvent.change(screen.getByTestId("hp"), {
      target: { value: "0" },
    });

    expect(screen.queryByTestId("isDead")).not.toBeInTheDocument();
  });
});

describe("EditCharacterForm fields", () => {
  const renderForm = (character: CombatCharacter) => {
    const onSubmit = jest.fn();
    render(
      <EditCharacterForm initialCharacter={character} onSubmit={onSubmit} />,
    );
    return onSubmit;
  };
  const type = (testId: string, value: string) =>
    fireEvent.change(screen.getByTestId(testId), {
      target: { name: testId, value },
    });
  const addItem = (inputId: string, value: string) => {
    type(inputId, value);
    fireEvent.click(screen.getByTestId(`${inputId}-add-button`));
  };

  it("saves every typed field, trimmed, ignoring blank list items", () => {
    const onSubmit = renderForm(buildCharacter());

    type("shortDescription", "Human Ranger level 4");
    type("wikiLink", " https://bg3.wiki/wiki/Halsin ");
    type("imageUrl", "https://example.com/custom.png");
    addItem("passiveName", "   ");
    addItem("passiveName", "  Rage  ");
    addItem("consumableName", "  Potion  ");
    type("movement", "7.5");
    // A decimal movement, e.g. of a dwarf, is a valid value
    expect(screen.getByTestId("movement")).toBeValid();
    type("proficiencyBonus", "3");
    type("abilityScore-dex", "16");
    type("savingThrow-wis", "6");
    fireEvent.submit(screen.getByTestId("edit-character-form"));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        shortDescription: "Human Ranger level 4",
        wikiLink: "https://bg3.wiki/wiki/Halsin",
        imageUrl: "https://example.com/custom.png",
        passives: [{ name: "Rage" }],
        consumables: [
          { label: "Potion", quantity: 1, type: ConsumableTypeEnum.OBJECT },
        ],
        movement: 7.5,
        proficiencyBonus: 3,
        abilities: { dex: 16 },
        savingThrows: { wis: 6 },
        // The new dexterity gives the initiative bonus: 12 + 3
        initiativeScore: 15,
      }),
    );
  });

  it("removes a value when its field is cleared or its item removed", () => {
    const onSubmit = renderForm(
      buildCharacter({
        wikiLink: "https://bg3.wiki/wiki/Halsin",
        imageUrl: "https://bg3.wiki/w/images/a/a1/Portrait_Halsin.png",
        movement: 9,
        abilities: { str: 10, dex: 16 },
        savingThrows: { dex: 5 },
        passives: [{ name: "Rage" }, { name: "Fury" }],
      }),
    );

    type("wikiLink", "");
    type("imageUrl", "");
    type("movement", "");
    type("abilityScore-dex", "");
    type("savingThrow-dex", "");
    fireEvent.click(
      within(screen.getAllByTestId("passive-chip")[0]).getByRole("button"),
    );
    fireEvent.submit(screen.getByTestId("edit-character-form"));

    // Saved right away: the wiki is only called by the import dialog
    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(mockedCreateFromWiki).not.toHaveBeenCalled();
    const saved = onSubmit.mock.calls[0][0];
    expect(saved.wikiLink).toBeUndefined();
    expect(saved.imageUrl).toBeUndefined();
    expect(saved.movement).toBeUndefined();
    expect(saved.abilities).toEqual({ str: 10 });
    expect(saved.savingThrows).toBeUndefined();
    expect(saved.passives).toEqual([{ name: "Fury" }]);
    // No dexterity, no initiative bonus anymore
    expect(saved.initiativeScore).toBe(12);
  });
});

describe("EditCharacterForm import from wiki", () => {
  const kaghaFromWiki = buildCharacter({
    id: "wiki-id",
    name: "Kagha",
    shortDescription: "Wood elf Druid level 5",
    imageUrl: "https://bg3.wiki/w/images/5/5d/Portrait_Kagha.png",
    wikiLink: "https://bg3.wiki/wiki/Kagha",
    hp: 84,
    maxHp: 84,
    ac: 14,
    isNpc: true,
    initiativeScore: 0,
    initiativeRoll: 0,
  });

  beforeEach(() => {
    mockedCreateFromWiki.mockResolvedValue({
      character: kaghaFromWiki,
      loot: [],
    });
  });

  afterEach(() => {
    mockedCreateFromWiki.mockReset();
  });

  const openImport = () => {
    fireEvent.click(
      screen.getByRole("button", { name: "form.importFromWiki" }),
    );
    return screen.getByTestId("wiki-url");
  };

  /** override: true = every field, false = none, or a list of field ids */
  const runImport = async (override: boolean | string[]) => {
    fireEvent.change(openImport(), {
      target: { value: "https://bg3.wiki/wiki/Kagha" },
    });
    if (override === true) {
      fireEvent.click(screen.getByTestId("wiki-override-all"));
    } else if (Array.isArray(override)) {
      override.forEach((field) =>
        fireEvent.click(screen.getByTestId(`wiki-override-${field}`)),
      );
    }
    fireEvent.click(screen.getByRole("button", { name: "wiki.import" }));
    await waitFor(() =>
      expect(screen.queryByTestId("wiki-url")).not.toBeInTheDocument(),
    );
  };

  it("opens with an empty URL, even for a named character with a wiki link", () => {
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter({
          name: "Kagha",
          wikiLink: "https://bg3.wiki/wiki/Kagha",
        })}
      />,
    );

    expect(openImport()).toHaveValue("");
    expect(screen.getByRole("button", { name: "wiki.import" })).toBeDisabled();
  });

  it("only fills empty fields by default, without saving", async () => {
    const onSubmit = jest.fn();
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter({ name: "My Kagha", ac: 16 })}
        onSubmit={onSubmit}
      />,
    );

    await runImport(false);

    expect(mockedCreateFromWiki).toHaveBeenCalledWith(
      "https://bg3.wiki/wiki/Kagha",
    );
    expect(screen.getByTestId("name")).toHaveValue("My Kagha");
    expect(screen.getByLabelText("form.ac")).toHaveValue(16);
    expect(screen.getByTestId("shortDescription")).toHaveValue(
      "Wood elf Druid level 5",
    );
    expect(screen.getByTestId("wikiLink")).toHaveValue(
      "https://bg3.wiki/wiki/Kagha",
    );
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("fills the actions from the wiki and lists them with their details", async () => {
    mockedCreateFromWiki.mockResolvedValueOnce({
      character: {
        ...kaghaFromWiki,
        actions: [
          {
            name: "Moonbeam",
            costs: ["action", "2"],
            damages: [{ dice: "2d10", type: DamageTypeEnum.RADIANT }],
            save: "CON",
            isConcentration: true,
          },
        ],
      },
      loot: [],
    });
    const onSubmit = jest.fn();
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter()}
        onSubmit={onSubmit}
      />,
    );

    await runImport(false);

    const moonbeam = screen.getByTestId("action-chip");
    expect(moonbeam).toHaveTextContent(
      "2d10 damageType.radiant · CON · actions.concentration",
    );
    expect(
      within(moonbeam).getByTestId("action-cost-action"),
    ).toBeInTheDocument();
    expect(
      within(moonbeam).getByTestId("action-cost-actionResource"),
    ).toHaveTextContent("2");
    expect(screen.getByTestId("actions-fieldset")).toHaveClass(
      "container-box--highlighted",
    );
    fireEvent.submit(screen.getByTestId("edit-character-form"));
    expect(onSubmit.mock.calls[0][0].actions).toHaveLength(1);
  });

  it("marks a new character imported from the wiki as an NPC", async () => {
    render(<EditCharacterForm initialCharacter={null} />);
    expect(screen.getByLabelText("form.npc")).not.toBeChecked();

    await runImport(false);

    expect(screen.getByLabelText("form.npc")).toBeChecked();
    expect(screen.getByTestId("name")).toHaveValue("Kagha");
  });

  it("keeps the NPC status of an existing character", async () => {
    render(
      <EditCharacterForm initialCharacter={buildCharacter({ isNpc: false })} />,
    );

    await runImport(true);

    expect(screen.getByLabelText("form.npc")).not.toBeChecked();
  });

  it("lets every field be selected at once, or one by one", () => {
    render(<EditCharacterForm initialCharacter={buildCharacter()} />);
    openImport();

    const all = screen.getByTestId("wiki-override-all");
    const name = screen.getByTestId("wiki-override-name");
    const ac = screen.getByTestId("wiki-override-ac");
    expect(name).not.toBeChecked();

    fireEvent.click(all);
    expect(name).toBeChecked();
    expect(ac).toBeChecked();

    fireEvent.click(ac);
    expect(ac).not.toBeChecked();
    expect(all).not.toBeChecked();

    fireEvent.click(ac);
    expect(all).toBeChecked();

    fireEvent.click(all);
    expect(name).not.toBeChecked();
  });

  it("only replaces the fields selected in the dialog", async () => {
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter({ name: "My Kagha", ac: 16 })}
      />,
    );

    await runImport(["name"]);

    expect(screen.getByTestId("name")).toHaveValue("Kagha");
    expect(screen.getByLabelText("form.ac")).toHaveValue(16);
    // Not selected but empty before: filled anyway
    expect(screen.getByTestId("shortDescription")).toHaveValue(
      "Wood elf Druid level 5",
    );
  });

  it("replaces existing values when asked, and fields stay editable", async () => {
    const onSubmit = jest.fn();
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter({ name: "My Kagha", ac: 16 })}
        onSubmit={onSubmit}
      />,
    );

    await runImport(true);

    expect(screen.getByTestId("name")).toHaveValue("Kagha");
    expect(screen.getByLabelText("form.ac")).toHaveValue(14);
    expect(screen.getByTestId("maxHp")).toHaveValue(84);

    fireEvent.change(screen.getByTestId("name"), {
      target: { value: "Kagha the Archdruid" },
    });
    fireEvent.submit(screen.getByTestId("edit-character-form"));

    await waitFor(() =>
      expect(onSubmit).toHaveBeenCalledWith(
        expect.objectContaining({
          name: "Kagha the Archdruid",
          ac: 14,
          initiativeScore: 12,
          isNpc: false,
        }),
      ),
    );
  });

  const lineOf = (testId: string) => screen.getByTestId(`${testId}-field`);
  // The name is a text input, the other fields number inputs
  const HIGHLIGHTED_TEXT = "text-input--highlighted";
  const HIGHLIGHTED = "number-input--highlighted";

  it("lists and highlights the replaced fields, until they are edited", async () => {
    mockedCreateFromWiki.mockResolvedValueOnce({
      character: { ...kaghaFromWiki, movement: 9, abilities: { dex: 16 } },
      loot: [],
    });
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter({ name: "My Kagha", ac: 14 })}
      />,
    );

    await runImport(true);

    const abilitiesFieldset = screen.getByTestId("abilities-fieldset");
    expect(screen.getByTestId("imported-fields")).toHaveTextContent(
      "form.importedFields",
    );
    expect(lineOf("name")).toHaveClass(HIGHLIGHTED_TEXT);
    expect(lineOf("maxHp")).toHaveClass(HIGHLIGHTED);
    expect(lineOf("movement")).toHaveClass(HIGHLIGHTED);
    expect(abilitiesFieldset).toHaveClass("container-box--highlighted");
    // Same value as before (14): not highlighted
    expect(lineOf("ac")).not.toHaveClass(HIGHLIGHTED);
    // Never imported
    expect(lineOf("initiativeRoll")).not.toHaveClass(HIGHLIGHTED);

    fireEvent.change(screen.getByTestId("name"), {
      target: { value: "Kagha the Archdruid" },
    });
    fireEvent.change(screen.getByTestId("movement"), {
      target: { name: "movement", value: "6" },
    });
    fireEvent.change(screen.getByTestId("abilityScore-dex"), {
      target: { value: "14" },
    });

    expect(lineOf("name")).not.toHaveClass(HIGHLIGHTED_TEXT);
    expect(lineOf("movement")).not.toHaveClass(HIGHLIGHTED);
    expect(abilitiesFieldset).not.toHaveClass("container-box--highlighted");
    // The fields not edited, and the summary, stay
    expect(lineOf("maxHp")).toHaveClass(HIGHLIGHTED);
    expect(screen.getByTestId("imported-fields")).toBeInTheDocument();
  });

  it("says so when the import changed nothing", async () => {
    render(<EditCharacterForm initialCharacter={kaghaFromWiki} />);

    await runImport(true);

    expect(screen.getByTestId("imported-fields")).toHaveTextContent(
      "form.noImportedFields",
    );
    expect(screen.getByTestId("imported-fields")).not.toHaveTextContent(
      "form.missingData",
    );
  });

  it("tells to import again later when the wiki couldn't give some data", async () => {
    mockedCreateFromWiki.mockResolvedValue({
      character: kaghaFromWiki,
      hasMissingData: true,
      loot: [],
    });
    render(<EditCharacterForm initialCharacter={null} />);

    await runImport(false);

    expect(screen.getByTestId("imported-fields")).toHaveTextContent(
      "form.missingData",
    );
  });

  it("keeps the character's actions when the wiki couldn't give them all, even to replace them", async () => {
    const ownActions = [
      { name: "Moonbeam", costs: ["action", "2"] },
      { name: "Misty Step", costs: ["bonus", "2"] },
    ];
    mockedCreateFromWiki.mockResolvedValue({
      character: { ...kaghaFromWiki, actions: [{ name: "Dash", costs: [] }] },
      hasMissingData: true,
      loot: [],
    });
    const onSubmit = jest.fn();
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter({ actions: ownActions })}
        onSubmit={onSubmit}
      />,
    );

    await runImport(true);
    fireEvent.submit(screen.getByTestId("edit-character-form"));

    expect(onSubmit.mock.calls[0][0].actions).toEqual(ownActions);
  });

  const lootGroup = () =>
    screen.queryByRole("group", { name: "form.wikiLoot" });

  it("offers the loot to tick as consumables, and saves the ticked ones", async () => {
    mockedCreateFromWiki.mockResolvedValue({
      character: kaghaFromWiki,
      loot: ["Dagger", "Scroll of Grease"],
    });
    const onSubmit = jest.fn();
    const potion = {
      label: "Potion",
      quantity: 2,
      type: ConsumableTypeEnum.POTION,
    };
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter({ consumables: [potion] })}
        onSubmit={onSubmit}
      />,
    );
    expect(lootGroup()).not.toBeInTheDocument();

    await runImport(false);
    const dagger = screen.getByTestId("consumable-loot-0");
    fireEvent.click(dagger);
    fireEvent.click(screen.getByTestId("consumable-loot-1"));
    expect(screen.getAllByTestId("consumable-chip")).toHaveLength(3);
    // Unticked: removed from the consumables
    fireEvent.click(dagger);
    expect(dagger).not.toBeChecked();
    fireEvent.submit(screen.getByTestId("edit-character-form"));

    expect(onSubmit.mock.calls[0][0].consumables).toEqual([
      potion,
      {
        label: "Scroll of Grease",
        quantity: 1,
        type: ConsumableTypeEnum.SCROLL,
      },
    ]);
  });

  it("offers no loot when the page has none", async () => {
    render(<EditCharacterForm initialCharacter={null} />);

    await runImport(false);

    expect(lootGroup()).not.toBeInTheDocument();
  });
});

describe("consumables", () => {
  const potion = {
    label: "Potion de soin",
    quantity: 1,
    type: ConsumableTypeEnum.POTION,
  };
  const decrease = () => screen.getByTestId("consumable-decrease");
  const increase = () => screen.getByTestId("consumable-increase");

  it("are added in the form with their quantity (1 by default), type and recharge", () => {
    const onSubmit = jest.fn();
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter()}
        onSubmit={onSubmit}
      />,
    );
    expect(screen.getByTestId("consumableQuantity")).toHaveValue(1);

    fireEvent.change(screen.getByTestId("consumableName"), {
      target: { value: "Baguette de feu" },
    });
    fireEvent.change(screen.getByTestId("consumableQuantity"), {
      target: { value: "3" },
    });
    fireEvent.change(screen.getByTestId("consumableType"), {
      target: { value: ConsumableTypeEnum.OBJECT },
    });
    fireEvent.change(screen.getByTestId("consumableRecharge"), {
      target: { value: ConsumableRechargeEnum.LONG_REST },
    });
    fireEvent.click(screen.getByTestId("consumableName-add-button"));
    fireEvent.submit(screen.getByTestId("edit-character-form"));

    expect(onSubmit.mock.calls[0][0].consumables).toEqual([
      {
        label: "Baguette de feu",
        quantity: 3,
        type: ConsumableTypeEnum.OBJECT,
        recharge: ConsumableRechargeEnum.LONG_REST,
      },
    ]);
  });

  it("keep a quantity of 0 in the form, greyed out, until removed", () => {
    const onSubmit = jest.fn();
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter({ consumables: [potion] })}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.click(increase());
    fireEvent.click(decrease());
    fireEvent.click(decrease());

    expect(decrease()).toBeDisabled();
    expect(screen.getByTestId("consumable-chip")).toHaveClass(
      "detailed-chip--disabled",
    );
    fireEvent.submit(screen.getByTestId("edit-character-form"));
    expect(onSubmit.mock.calls[0][0].consumables).toEqual([
      { ...potion, quantity: 0 },
    ]);

    fireEvent.click(
      within(screen.getByTestId("consumable-chip")).getByRole("button", {
        name: "form.remove",
      }),
    );
    fireEvent.submit(screen.getByTestId("edit-character-form"));
    expect(onSubmit.mock.calls[1][0].consumables).toEqual([]);
  });

  it("change their quantity in the stats panel, or are removed there", () => {
    const character = buildCharacter({ consumables: [potion] });
    const onCharacterChange = jest.fn();
    render(
      <CharacterStats
        selectedCharacter={character}
        characters={[character]}
        onCharacterChange={onCharacterChange}
        onCharactersChange={jest.fn()}
        onHistoryEdited={jest.fn()}
        isCombatOngoing
      />,
    );

    fireEvent.click(decrease());

    expect(onCharacterChange).toHaveBeenCalledWith({
      ...character,
      consumables: [{ ...potion, quantity: 0 }],
    });

    fireEvent.click(
      within(screen.getByTestId("consumable-chip")).getByRole("button", {
        name: "form.remove",
      }),
    );
    expect(onCharacterChange).toHaveBeenLastCalledWith({
      ...character,
      consumables: [],
    });
  });
});

describe("EditCharacterForm NPC attitude", () => {
  it("is only asked for NPCs, and saved with the character", () => {
    const onSubmit = jest.fn();
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter({ isNpc: false })}
        onSubmit={onSubmit}
      />,
    );

    expect(screen.queryByTestId("attitude")).not.toBeInTheDocument();
    fireEvent.click(screen.getByLabelText("form.npc"));
    fireEvent.change(screen.getByTestId("attitude"), {
      target: { value: NpcAttitudeEnum.FRIEND },
    });
    fireEvent.submit(screen.getByTestId("edit-character-form"));

    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      isNpc: true,
      attitude: NpcAttitudeEnum.FRIEND,
    });
  });
});

describe("EditCharacterForm conditions", () => {
  it("shows the existing conditions and removes one", () => {
    const onSubmit = jest.fn();
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter({
          conditions: [
            {
              id: "s1",
              name: "Poisoned",
              numberOfTurns: 2,
              saveThrowStat: "CON",
              saveThrowDc: 13,
            },
            { id: "s2", name: "Blessed" },
          ],
        })}
        onSubmit={onSubmit}
      />,
    );

    const [poisoned] = screen.getAllByTestId("condition-item");
    expect(poisoned).toHaveTextContent("Poisoned");
    expect(poisoned).toHaveTextContent(
      "stats.conditionDuration · CON stats.saveDc 13",
    );
    fireEvent.click(within(poisoned).getByRole("button"));
    fireEvent.submit(screen.getByTestId("edit-character-form"));

    expect(onSubmit.mock.calls[0][0].conditions).toEqual([
      { id: "s2", name: "Blessed" },
    ]);
  });

  it("keeps a condition picked in the list until it's added with the button", () => {
    const onSubmit = jest.fn();
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter()}
        onSubmit={onSubmit}
      />,
    );
    const search = screen.getByRole("combobox", { name: "form.condition" });

    act(() => search.focus());
    fireEvent.change(search, { target: { value: "Frigh" } });
    fireEvent.click(screen.getByRole("option", { name: "Frightened" }));

    // Its duration and saving throw are still to be filled in
    expect(search).toHaveValue("Frightened");
    expect(screen.queryByTestId("condition-item")).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId("addCondition"));
    fireEvent.submit(screen.getByTestId("edit-character-form"));

    expect(onSubmit.mock.calls[0][0].conditions).toEqual([
      {
        id: expect.any(String),
        name: "Frightened",
        bg3ConditionId: "frightened",
      },
    ]);
  });

  it("adds a condition by name, with an id", () => {
    const onSubmit = jest.fn();
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter()}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.change(screen.getByTestId("conditionName"), {
      target: { value: "  Hasted  " },
    });
    fireEvent.click(screen.getByTestId("addCondition"));
    fireEvent.submit(screen.getByTestId("edit-character-form"));

    expect(onSubmit.mock.calls[0][0].conditions).toEqual([
      { id: expect.any(String), name: "Hasted" },
    ]);
  });

  it("adds a condition with its duration and saving throw", () => {
    const onSubmit = jest.fn();
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter()}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.change(screen.getByTestId("conditionName"), {
      target: { value: "Poisoned" },
    });
    fireEvent.change(screen.getByTestId("conditionDuration"), {
      target: { value: "3" },
    });
    fireEvent.change(screen.getByTestId("conditionSaveThrowStat"), {
      target: { value: " CON " },
    });
    fireEvent.change(screen.getByTestId("conditionSaveThrowDc"), {
      target: { value: "13" },
    });
    fireEvent.click(screen.getByTestId("addCondition"));

    // The fields are cleared for the next one
    expect(screen.getByTestId("conditionDuration")).toHaveValue(null);
    expect(screen.getByTestId("conditionSaveThrowStat")).toHaveValue("");
    fireEvent.submit(screen.getByTestId("edit-character-form"));

    expect(onSubmit.mock.calls[0][0].conditions).toEqual([
      {
        id: expect.any(String),
        name: "Poisoned",
        numberOfTurns: 3,
        saveThrowStat: "CON",
        saveThrowDc: 13,
      },
    ]);
  });

  it("stores the turn the condition was applied on during a combat", () => {
    const onSubmit = jest.fn();
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter()}
        onSubmit={onSubmit}
        currentTurn={4}
      />,
    );

    fireEvent.change(screen.getByTestId("conditionName"), {
      target: { value: "Blessed" },
    });
    fireEvent.change(screen.getByTestId("conditionDuration"), {
      target: { value: "2" },
    });
    fireEvent.click(screen.getByTestId("addCondition"));
    fireEvent.submit(screen.getByTestId("edit-character-form"));

    expect(onSubmit.mock.calls[0][0].conditions).toEqual([
      {
        id: expect.any(String),
        name: "Blessed",
        numberOfTurns: 2,
        appliedOnTurn: 4,
      },
    ]);
  });
});

describe("EditCharacterForm passives", () => {
  const renderForm = (character = buildCharacter()) => {
    const onSubmit = jest.fn();
    render(
      <EditCharacterForm initialCharacter={character} onSubmit={onSubmit} />,
    );
    return onSubmit;
  };
  const savedPassives = (onSubmit: jest.Mock) => {
    fireEvent.submit(screen.getByTestId("edit-character-form"));
    return onSubmit.mock.calls[0][0].passives;
  };
  // Focused like in the browser: MUI keeps a focused input's text
  const searchBg3Passive = (text: string) => {
    const search = screen.getByRole("combobox", {
      name: "feature.passive.search",
    });
    act(() => search.focus());
    fireEvent.change(search, { target: { value: text } });
  };
  const addPassive = () =>
    fireEvent.click(screen.getByTestId("passiveName-add-button"));

  const importFromWiki = async (url: string) => {
    fireEvent.click(screen.getByTestId("import-passive-from-wiki"));
    fireEvent.change(screen.getByTestId("wiki-url"), {
      target: { value: url },
    });
    fireEvent.click(screen.getByRole("button", { name: "wiki.import" }));
  };

  // The passives added to the list are kept in the local storage
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    mockedCreatePassiveFromWiki.mockReset();
  });

  it("adds a passive as soon as it's picked in the list, and clears the search", () => {
    const onSubmit = renderForm();

    searchBg3Passive("Fey");
    fireEvent.click(screen.getByRole("option", { name: "Fey Ancestry" }));

    expect(
      screen.getByRole("combobox", { name: "feature.passive.search" }),
    ).toHaveValue("");
    expect(savedPassives(onSubmit)).toEqual([feyAncestry]);
  });

  it("tells when the character already has the picked passive, without adding it again", () => {
    const onSubmit = renderForm(
      buildCharacter({
        passives: [feyAncestry],
      }),
    );

    searchBg3Passive("Fey");
    fireEvent.click(screen.getByRole("option", { name: "Fey Ancestry" }));

    expect(
      screen.getByRole("dialog", { name: "feature.passive.existing.title" }),
    ).toHaveTextContent("feature.passive.existing.onCharacter");
    expect(savedPassives(onSubmit)).toEqual([feyAncestry]);
  });

  it("keeps a typed passive the character already has in the fields", () => {
    const onSubmit = renderForm(
      buildCharacter({ passives: [{ name: "Rage" }] }),
    );

    fireEvent.change(screen.getByTestId("passiveName"), {
      target: { value: "rage" },
    });
    addPassive();

    expect(
      screen.getByRole("dialog", { name: "feature.passive.existing.title" }),
    ).toBeInTheDocument();
    expect(screen.getByTestId("passiveName")).toHaveValue("rage");
    expect(savedPassives(onSubmit)).toEqual([{ name: "Rage" }]);
  });

  it("adds a typed passive with its description", () => {
    const onSubmit = renderForm();

    fireEvent.change(screen.getByTestId("passiveName"), {
      target: { value: "Rage" },
    });
    fireEvent.change(screen.getByTestId("passiveDescription"), {
      target: { value: "Hits harder." },
    });
    addPassive();

    expect(savedPassives(onSubmit)).toEqual([
      { name: "Rage", description: "Hits harder." },
    ]);
  });

  it("fills the fields from the wiki to check them, then keeps the icon and link", async () => {
    mockedCreatePassiveFromWiki.mockResolvedValue({
      passive: {
        name: "Relentless Endurance",
        description: "If you reach 0 hit points…",
        iconUrl: "https://bg3.wiki/w/images/icon.webp",
        wikiLink: "https://bg3.wiki/wiki/Relentless_Endurance",
      },
    });
    const onSubmit = renderForm();

    await importFromWiki("https://bg3.wiki/wiki/Relentless_Endurance");
    await waitFor(() =>
      expect(screen.queryByTestId("wiki-url")).not.toBeInTheDocument(),
    );

    // Not added, nor the character saved: the game master checks it first
    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByTestId("passiveName")).toHaveValue(
      "Relentless Endurance",
    );
    expect(screen.getByTestId("passiveDescription")).toHaveValue(
      "If you reach 0 hit points…",
    );
    fireEvent.change(screen.getByTestId("passiveName"), {
      target: { value: "Endurance implacable" },
    });
    addPassive();

    expect(savedPassives(onSubmit)).toEqual([
      {
        name: "Endurance implacable",
        description: "If you reach 0 hit points…",
        iconUrl: "https://bg3.wiki/w/images/icon.webp",
        wikiLink: "https://bg3.wiki/wiki/Relentless_Endurance",
      },
    ]);
  });

  it("finds a passive of our list by its english name too", () => {
    renderForm();

    // The mocked dictionary only translates Darkvision, to its key
    searchBg3Passive("Darkvision");

    expect(
      screen.getByRole("option", { name: "darkvision.name" }),
    ).toBeInTheDocument();
  });

  it("offers a passive added by hand again, for another character", () => {
    renderForm();
    fireEvent.change(screen.getByTestId("passiveName"), {
      target: { value: "Rage" },
    });
    addPassive();
    cleanup();

    const onSubmit = renderForm();
    searchBg3Passive("Rage");
    fireEvent.click(screen.getByRole("option", { name: "Rage" }));

    expect(savedPassives(onSubmit)).toEqual([{ name: "Rage" }]);
  });

  it("tells when the imported passive is already in the list, and adds it from there", async () => {
    mockedCreatePassiveFromWiki.mockResolvedValue({
      passive: feyAncestry,
    });
    const onSubmit = renderForm();

    await importFromWiki("https://bg3.wiki/wiki/Fey_Ancestry");
    const dialog = await screen.findByRole("dialog", {
      name: "feature.passive.existing.title",
    });

    expect(within(dialog).getByTestId("passive-chip")).toHaveTextContent(
      "Fey Ancestry",
    );
    expect(screen.getByTestId("passiveName")).toHaveValue("");
    fireEvent.click(within(dialog).getByTestId("existing-feature-add"));

    expect(savedPassives(onSubmit)).toEqual([feyAncestry]);
  });

  it("doesn't offer to add an imported passive the character already has", async () => {
    mockedCreatePassiveFromWiki.mockResolvedValue({
      passive: feyAncestry,
    });
    renderForm(
      buildCharacter({
        passives: [feyAncestry],
      }),
    );

    await importFromWiki("https://bg3.wiki/wiki/Fey_Ancestry");
    const dialog = await screen.findByRole("dialog", {
      name: "feature.passive.existing.title",
    });

    expect(dialog).toHaveTextContent("feature.passive.existing.onCharacter");
    expect(
      within(dialog).queryByTestId("existing-feature-add"),
    ).not.toBeInTheDocument();
  });

  it("tells why the import failed, and stays open", async () => {
    mockedCreatePassiveFromWiki.mockResolvedValue({
      error: Bg3WikiErrorEnum.NO_PASSIVE,
    });
    renderForm();

    await importFromWiki("https://bg3.wiki/wiki/Kagha");

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "wiki.error.noPassive",
    );
    expect(screen.getByTestId("wiki-url")).toBeInTheDocument();
  });
});

describe("EditCharacterForm actions", () => {
  const submit = () =>
    fireEvent.submit(screen.getByTestId("edit-character-form"));

  it("keeps a whole character when an action is the first thing added", () => {
    const onSubmit = jest.fn();
    render(<EditCharacterForm initialCharacter={null} onSubmit={onSubmit} />);

    fireEvent.change(screen.getByTestId("actionName"), {
      target: { value: "Dodge" },
    });
    fireEvent.click(screen.getByTestId("actionName-add-button"));
    fireEvent.change(screen.getByTestId("initiativeRoll"), {
      target: { name: "initiativeRoll", value: "10" },
    });
    submit();

    expect(onSubmit.mock.calls[0][0]).toMatchObject({
      id: expect.any(String),
      hp: expect.any(Number),
      actions: [{ name: "Dodge", costs: ["action"] }],
    });
  });

  it("adds an action by name, as an action by default", () => {
    const onSubmit = jest.fn();
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter()}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.change(screen.getByTestId("actionName"), {
      target: { value: "  Dodge  " },
    });
    fireEvent.click(screen.getByTestId("actionName-add-button"));
    submit();

    expect(onSubmit.mock.calls[0][0].actions).toEqual([
      { name: "Dodge", costs: ["action"] },
    ]);
  });

  it("adds a typed action with its type and the character's resource it spends", () => {
    const onSubmit = jest.fn();
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter({
          actionResourcesLeft: { "2": 3, rage: 2 },
        })}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.change(screen.getByTestId("actionName"), {
      target: { value: "Healing Word" },
    });
    fireEvent.change(screen.getByTestId("actionType"), {
      target: { value: "bonus" },
    });
    fireEvent.change(screen.getByTestId("actionResource"), {
      target: { value: "2" },
    });
    fireEvent.click(screen.getByTestId("actionName-add-button"));
    submit();

    expect(onSubmit.mock.calls[0][0].actions).toEqual([
      { name: "Healing Word", costs: ["bonus", "2"] },
    ]);
  });

  it("keeps the default action type when only a resource is picked", () => {
    const onSubmit = jest.fn();
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter({ actionResourcesLeft: { rage: 2 } })}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.change(screen.getByTestId("actionName"), {
      target: { value: "Rage" },
    });
    fireEvent.change(screen.getByTestId("actionResource"), {
      target: { value: "rage" },
    });
    fireEvent.click(screen.getByTestId("actionName-add-button"));
    submit();

    expect(onSubmit.mock.calls[0][0].actions).toEqual([
      { name: "Rage", costs: ["action", "rage"] },
    ]);
  });

  it("ignores a blank name and removes an existing action", () => {
    const onSubmit = jest.fn();
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter({
          actions: [
            { name: "Moonbeam", costs: ["action", "2"] },
            { name: "Misty Step", costs: ["bonus", "2"] },
          ],
        })}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.change(screen.getByTestId("actionName"), {
      target: { value: "   " },
    });
    fireEvent.click(screen.getByTestId("actionName-add-button"));
    fireEvent.click(
      within(screen.getAllByTestId("action-chip")[0]).getByRole("button", {
        name: "form.remove",
      }),
    );
    submit();

    expect(onSubmit.mock.calls[0][0].actions).toEqual([
      { name: "Misty Step", costs: ["bonus", "2"] },
    ]);
  });

  describe("from our list and the wiki", () => {
    const mistyStep = BG3_ACTIONS.find(
      (action) => action.wikiLink === "https://bg3.wiki/wiki/Misty_Step",
    )!;
    const renderForm = (character = buildCharacter()) => {
      const onSubmit = jest.fn();
      render(
        <EditCharacterForm initialCharacter={character} onSubmit={onSubmit} />,
      );
      return onSubmit;
    };
    const savedActions = (onSubmit: jest.Mock) => {
      submit();
      return onSubmit.mock.calls[0][0].actions;
    };
    // Focused like in the browser: MUI keeps a focused input's text. Picked
    // by its wiki page: several actions share a name.
    const pickBg3Action = (text: string, wikiLink: string) => {
      const search = screen.getByRole("combobox", {
        name: "feature.action.search",
      });
      act(() => search.focus());
      fireEvent.change(search, { target: { value: text } });
      fireEvent.click(screen.getByTestId(`actionSearch-option-${wikiLink}`));
    };
    const importFromWiki = async (url: string) => {
      fireEvent.click(screen.getByTestId("import-action-from-wiki"));
      fireEvent.change(screen.getByTestId("wiki-url"), {
        target: { value: url },
      });
      fireEvent.click(screen.getByRole("button", { name: "wiki.import" }));
    };

    beforeEach(() => {
      localStorage.clear();
    });

    afterEach(() => {
      mockedCreateActionFromWiki.mockReset();
    });

    it("adds a whole action of our list as soon as it's picked", () => {
      const onSubmit = renderForm();

      pickBg3Action("Misty", mistyStep.wikiLink!);

      expect(savedActions(onSubmit)).toEqual([mistyStep]);
    });

    it("adds an attack of our list when the character makes it with a weapon", () => {
      const daggerAttack = {
        name: "Main Hand Attack",
        costs: ["action"],
        item: "Dagger",
        wikiLink: "https://bg3.wiki/wiki/Main_Hand_Attack",
      };
      const onSubmit = renderForm(buildCharacter({ actions: [daggerAttack] }));

      pickBg3Action("Main Hand", "https://bg3.wiki/wiki/Main_Hand_Attack");

      expect(savedActions(onSubmit)).toEqual([
        daggerAttack,
        expect.objectContaining({
          name: "Main Hand Attack",
          damages: [{ dice: "weapon" }],
        }),
      ]);
    });

    it("fills the fields from the wiki to check them, then keeps its costs, icon and link", async () => {
      // Not in our list
      const meteorSwarm = {
        name: "Meteor Swarm",
        costs: ["action", "9"],
        description: "Blazing orbs of fire plummet to the ground.",
        iconUrl: "https://bg3.wiki/w/images/icon.webp",
        wikiLink: "https://bg3.wiki/wiki/Meteor_Swarm",
      };
      mockedCreateActionFromWiki.mockResolvedValue({ action: meteorSwarm });
      const onSubmit = renderForm();

      await importFromWiki("https://bg3.wiki/wiki/Meteor_Swarm");
      await waitFor(() =>
        expect(screen.queryByTestId("wiki-url")).not.toBeInTheDocument(),
      );

      expect(screen.getByTestId("actionName")).toHaveValue("Meteor Swarm");
      expect(screen.getByTestId("actionDescription")).toHaveValue(
        "Blazing orbs of fire plummet to the ground.",
      );
      fireEvent.click(screen.getByTestId("actionName-add-button"));

      expect(savedActions(onSubmit)).toEqual([meteorSwarm]);
    });

    it("shows the costs of an imported action, to change them before adding it", async () => {
      mockedCreateActionFromWiki.mockResolvedValue({
        action: {
          name: "Meteor Swarm",
          costs: ["action", "9", "movement:half"],
          wikiLink: "https://bg3.wiki/wiki/Meteor_Swarm",
        },
      });
      const onSubmit = renderForm();

      await importFromWiki("https://bg3.wiki/wiki/Meteor_Swarm");
      await waitFor(() =>
        expect(screen.getByTestId("actionName")).toHaveValue("Meteor Swarm"),
      );

      // Its resource is shown, though the character doesn't have it
      expect(screen.getByTestId("actionResource")).toHaveValue("9");
      fireEvent.change(screen.getByTestId("actionType"), {
        target: { value: "reaction" },
      });
      fireEvent.click(screen.getByTestId("actionName-add-button"));

      expect(savedActions(onSubmit)).toEqual([
        {
          name: "Meteor Swarm",
          costs: ["reaction", "9", "movement:half"],
          wikiLink: "https://bg3.wiki/wiki/Meteor_Swarm",
        },
      ]);
    });

    it("tells when the imported action is already in our list, and adds it from there", async () => {
      mockedCreateActionFromWiki.mockResolvedValue({ action: mistyStep });
      const onSubmit = renderForm();

      await importFromWiki("https://bg3.wiki/wiki/Misty_Step");
      const dialog = await screen.findByRole("dialog", {
        name: "feature.action.existing.title",
      });

      expect(screen.getByTestId("actionName")).toHaveValue("");
      fireEvent.click(within(dialog).getByTestId("existing-feature-add"));

      expect(savedActions(onSubmit)).toEqual([mistyStep]);
    });
  });
});

describe("CharacterStats action tooltip and short description", () => {
  const renderStats = (character: CombatCharacter) =>
    render(
      <CharacterStats
        selectedCharacter={character}
        characters={[character]}
        onCharacterChange={jest.fn()}
        onCharactersChange={jest.fn()}
        onHistoryEdited={jest.fn()}
        isCombatOngoing={false}
      />,
    );

  it("shows the description of an action in its tooltip", async () => {
    renderStats(
      buildCharacter({
        actions: [
          {
            name: "Moonbeam",
            costs: ["action", "2"],
            description: "Call down a beam of light.",
          },
        ],
      }),
    );

    fireEvent.mouseOver(screen.getByTestId("action-chip"));

    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Call down a beam of light.",
    );
  });

  it.each([
    [0, true],
    [2, false],
  ])(
    "shows every detail of a spell of level %i in its tooltip, a cantrip with its 0 square in both: %s",
    async (spellLevel, hasCantripIcon) => {
      renderStats(
        buildCharacter({
          actions: [
            {
              name: "Moonbeam",
              costs: ["action"],
              spellLevel,
              save: "CON",
              recharge: "Short rest",
            },
          ],
        }),
      );

      const chip = screen.getByTestId("action-chip");
      expect(
        Boolean(within(chip).queryByRole("img", { name: "actions.cantrip" })),
      ).toBe(hasCantripIcon);

      fireEvent.mouseOver(chip);

      const tooltip = await screen.findByRole("tooltip");
      expect(
        Boolean(
          within(tooltip).queryByRole("img", { name: "actions.cantrip" }),
        ),
      ).toBe(hasCantripIcon);
      expect(tooltip).toHaveTextContent("CON");
      expect(tooltip).toHaveTextContent("actions.recharge.shortRest");
    },
  );

  it("shows the range, area, duration, push and applied conditions of an action in its tooltip only", async () => {
    renderStats(
      buildCharacter({
        actions: [
          {
            name: "Thunderwave",
            costs: ["action"],
            range: "melee",
            area: "cube",
            areaMeters: 5,
            duration: "2",
            push: "8",
            conditions: ["Prone (condition)", "Rage Impeded (condition)"],
          },
        ],
      }),
    );

    const chip = screen.getByTestId("action-chip");
    expect(chip).not.toHaveTextContent("actions.range.melee");

    fireEvent.mouseOver(chip);

    const tooltip = await screen.findByRole("tooltip");
    [
      "actions.range.melee",
      "actions.area.cube",
      "actions.duration.turns",
      "actions.push.push",
      // Ours, with its name from the list, and one we don't know
      "Prone",
      "Rage Impeded",
    ].forEach((text) => expect(tooltip).toHaveTextContent(text));
    expect(tooltip).not.toHaveTextContent("(condition)");
  });

  it("shows the cost icons in the action's tooltip without their own tooltip", async () => {
    renderStats(
      buildCharacter({
        actions: [{ name: "Moonbeam", costs: ["action", "2"] }],
      }),
    );

    fireEvent.mouseOver(screen.getByTestId("action-chip"));
    const tooltip = await screen.findByRole("tooltip");
    fireEvent.mouseOver(
      within(tooltip).getByTestId("action-cost-actionResource"),
    );

    await waitFor(() => expect(screen.getAllByRole("tooltip")).toHaveLength(1));
  });

  it("shows the duration of a condition in its tooltip", async () => {
    renderStats(
      buildCharacter({
        conditions: [{ id: "blessed", name: "Béni", numberOfTurns: 2 }],
      }),
    );

    fireEvent.mouseOver(screen.getByTestId("condition-blessed"));

    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "stats.conditionDuration",
    );
  });

  it("shows a translated action in french, and its english description on demand", async () => {
    renderStats(
      buildCharacter({
        actions: [
          {
            name: "Fire Bolt",
            costs: ["action"],
            description: "Hurl a mote of fire.",
            higherLevels: "Hurl another mote.",
            wikiLink: "https://bg3.wiki/wiki/Fire_Bolt",
          },
        ],
      }),
    );

    expect(screen.getByTestId("action-chip")).toHaveTextContent(
      "fire-bolt.name",
    );
    fireEvent.mouseOver(screen.getByTestId("action-chip"));
    const tooltip = await screen.findByRole("tooltip");
    expect(tooltip).toHaveTextContent("fire-bolt.name");
    expect(
      within(tooltip).getByTestId("tooltip-original-name"),
    ).toHaveTextContent("Fire Bolt");
    expect(tooltip).toHaveTextContent("fire-bolt.description");
    expect(
      within(tooltip).getByTestId("tooltip-higher-levels"),
    ).toHaveTextContent("stats.higherLevels fire-bolt.higherLevels");

    fireEvent.click(within(tooltip).getByTestId("language-switch"));

    expect(tooltip).toHaveTextContent("Hurl a mote of fire.");
    expect(
      within(tooltip).getByTestId("tooltip-higher-levels"),
    ).toHaveTextContent("Hurl another mote.");
  });

  it("shows one of our passives in french with its icon, and its english description on demand", async () => {
    renderStats(
      buildCharacter({
        passives: [darkvision],
      }),
    );

    expect(screen.getByTestId("passive-chip")).toHaveTextContent(
      "darkvision.name",
    );
    expect(
      within(screen.getByTestId("passive-chip")).getByRole("presentation"),
    ).toBeInTheDocument();
    fireEvent.mouseOver(screen.getByTestId("passive-chip"));
    const tooltip = await screen.findByRole("tooltip");
    expect(within(tooltip).getByTestId("tooltip-icon")).toBeInTheDocument();
    expect(tooltip).toHaveTextContent("darkvision.name");
    expect(
      within(tooltip).getByTestId("tooltip-original-name"),
    ).toHaveTextContent("Darkvision");
    expect(tooltip).toHaveTextContent("darkvision.description");
    expect(within(tooltip).getByTestId("wiki-link")).toHaveAttribute(
      "href",
      "https://bg3.wiki/wiki/Darkvision",
    );

    fireEvent.click(within(tooltip).getByTestId("language-switch"));

    expect(tooltip).toHaveTextContent(
      "Can see in the dark up to 12 m (40 ft).",
    );
  });

  it("shows a passive typed by hand with its name, without an english description", async () => {
    renderStats(
      buildCharacter({
        passives: [{ name: "Rage", description: "Hits harder." }],
      }),
    );

    fireEvent.mouseOver(screen.getByTestId("passive-chip"));
    const tooltip = await screen.findByRole("tooltip");

    expect(tooltip).toHaveTextContent("RageHits harder.");
    // Its name is its original one: not shown twice
    expect(
      within(tooltip).queryByTestId("tooltip-original-name"),
    ).not.toBeInTheDocument();
    expect(
      within(tooltip).queryByTestId("tooltip-icon"),
    ).not.toBeInTheDocument();
    expect(
      within(tooltip).queryByTestId("language-switch"),
    ).not.toBeInTheDocument();
  });

  it("links a passive we don't know to the wiki, with its name only", async () => {
    renderStats(
      buildCharacter({
        passives: [
          {
            name: "Bone Chill Aura",
            wikiLink: "https://bg3.wiki/wiki/Bone_Chill_Aura",
          },
        ],
      }),
    );

    expect(screen.getByTestId("passive-chip")).toHaveTextContent(
      "Bone Chill Aura",
    );
    fireEvent.mouseOver(screen.getByTestId("passive-chip"));
    const tooltip = await screen.findByRole("tooltip");
    expect(tooltip).toHaveTextContent("Bone Chill Aura");
    expect(within(tooltip).getByTestId("wiki-link")).toHaveAttribute(
      "href",
      "https://bg3.wiki/wiki/Bone_Chill_Aura",
    );
  });

  it("shows the name of an action named after its resource in its tooltip, even with nothing else", async () => {
    renderStats(
      buildCharacter({
        actions: [{ name: "Wild Shape: Bear", costs: ["bonus", "wldshp"] }],
      }),
    );

    fireEvent.mouseOver(screen.getByTestId("action-chip"));

    expect(await screen.findByRole("tooltip")).toHaveTextContent(
      "Wild Shape: Bear",
    );
  });

  it("greys out an action whose resource has no use left, until one comes back", () => {
    const wildShape = (wldshp: number) =>
      buildCharacter({
        actions: [{ name: "Wild Shape: Bear", costs: ["bonus", "wldshp"] }],
        actionResourcesLeft: { wldshp },
      });
    const { rerender } = renderStats(wildShape(0));

    expect(screen.getByTestId("action-chip")).toHaveClass(
      "detailed-chip--disabled",
    );

    rerender(
      <CharacterStats
        selectedCharacter={wildShape(1)}
        characters={[wildShape(1)]}
        onCharacterChange={jest.fn()}
        onCharactersChange={jest.fn()}
        onHistoryEdited={jest.fn()}
        isCombatOngoing={false}
      />,
    );

    expect(screen.getByTestId("action-chip")).not.toHaveClass(
      "detailed-chip--disabled",
    );
  });

  it("shows the resources in the actions tile, even without actions", () => {
    renderStats(buildCharacter({ actionResourcesLeft: { "1": 2, wldshp: 0 } }));

    const actions = screen.getByTestId("character-actions");
    expect(within(actions).getByTestId("action-resource-1")).toHaveTextContent(
      "2",
    );
    expect(
      within(actions).getByTestId("action-resource-wldshp"),
    ).toBeInTheDocument();
  });

  it("does not display the short description when there is none", () => {
    renderStats(buildCharacter());

    expect(
      screen.queryByTestId("character-short-description"),
    ).not.toBeInTheDocument();
  });
});

describe("CharacterStats conditions", () => {
  const renderStats = (character: CombatCharacter) => {
    const onCharacterChange = jest.fn();
    const onHistoryEdited = jest.fn();
    const result = render(
      <CharacterStats
        selectedCharacter={character}
        characters={[character]}
        onCharacterChange={onCharacterChange}
        onCharactersChange={jest.fn()}
        onHistoryEdited={onHistoryEdited}
        isCombatOngoing={false}
      />,
    );
    return { ...result, onCharacterChange, onHistoryEdited };
  };

  it("displays no conditions section when there are none", () => {
    renderStats(buildCharacter({ conditions: [] }));

    expect(
      screen.queryByTestId("character-conditions"),
    ).not.toBeInTheDocument();
  });

  it("removes a condition from its chip and logs it in the history", () => {
    const character = buildCharacter({
      name: "Goblin",
      conditions: [
        { id: "s1", name: "Poisoned" },
        { id: "s2", name: "Prone" },
      ],
    });
    const { onCharacterChange, onHistoryEdited } = renderStats(character);

    fireEvent.click(
      within(screen.getByTestId("condition-s1")).getByRole("button", {
        name: "form.remove",
      }),
    );

    expect(onCharacterChange).toHaveBeenCalledWith(
      expect.objectContaining({ conditions: [{ id: "s2", name: "Prone" }] }),
    );
    expect(onHistoryEdited).toHaveBeenCalledWith(["history.removeCondition"]);
  });
});

describe("EditCharacterForm action resources", () => {
  it("adds an action resource by its id, however it is written", () => {
    const onSubmit = jest.fn();
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter()}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.change(screen.getByTestId("actionResourceName"), {
      target: { value: " Rage " },
    });
    fireEvent.change(screen.getByLabelText("form.value"), {
      target: { value: "4" },
    });
    fireEvent.click(screen.getByTestId("addActionResource"));
    fireEvent.submit(screen.getByTestId("edit-character-form"));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ actionResourcesLeft: { rage: 4 } }),
    );
  });

  it("adds an action resource on Enter, without submitting the form", () => {
    const onSubmit = jest.fn();
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter()}
        onSubmit={onSubmit}
      />,
    );

    fireEvent.change(screen.getByTestId("actionResourceName"), {
      target: { value: "1" },
    });
    fireEvent.change(screen.getByTestId("actionResourceValue"), {
      target: { value: "3" },
    });
    fireEvent.keyDown(screen.getByTestId("actionResourceValue"), {
      key: "Enter",
    });

    expect(onSubmit).not.toHaveBeenCalled();
    expect(screen.getByTestId("actionResourceName")).toHaveValue("");

    fireEvent.submit(screen.getByTestId("edit-character-form"));
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ actionResourcesLeft: { 1: 3 } }),
    );
  });
});

describe("CombatActionForm isDying/isDead behavior", () => {
  it("submits registered spell and timed-condition values", async () => {
    const attacker = buildCharacter({
      id: "attacker",
      name: "Attacker",
      actionResourcesLeft: { 1: 2 },
    });
    const target = buildCharacter({ id: "target", name: "Target" });
    const onCharactersChange = jest.fn();

    render(
      <CombatActionForm
        characters={[attacker, target]}
        selectedCharacter={attacker}
        onCharactersChange={onCharactersChange}
        onHistoryEdited={jest.fn()}
      />,
    );

    fireEvent.change(screen.getByLabelText("form.nameOrLevel"), {
      target: { value: "1" },
    });
    fireEvent.change(screen.getByTestId("inflictedConditionTargetIds"), {
      target: { value: target.id },
    });
    fireEvent.change(screen.getByTestId("conditionName"), {
      target: { value: "Restrained" },
    });
    fireEvent.change(screen.getByLabelText("combatAction.duration"), {
      target: { value: "2" },
    });
    fireEvent.click(screen.getByRole("button", { name: "form.save" }));

    await waitFor(() => expect(onCharactersChange).toHaveBeenCalled());

    const [updatedCharacters] = onCharactersChange.mock.calls[0];
    expect(
      updatedCharacters.find(
        (character: CombatCharacter) => character.id === attacker.id,
      ).actionResourcesLeft[1],
    ).toBe(1);
    expect(
      updatedCharacters.find(
        (character: CombatCharacter) => character.id === target.id,
      ).conditions[0],
    ).toMatchObject({ name: "Restrained", numberOfTurns: 2 });
  });

  it("shows an attack in the turn's history as it's filled in, and records it on save", async () => {
    const attacker = buildCharacter({ id: "attacker", name: "Attacker" });
    const target = buildCharacter({ id: "target", name: "Target", hp: 5 });
    const onHistoryEdited = jest.fn();

    render(
      <CombatActionForm
        characters={[attacker, target]}
        selectedCharacter={attacker}
        onCharactersChange={jest.fn()}
        onHistoryEdited={onHistoryEdited}
      />,
    );

    fireEvent.change(screen.getByTestId("attackTargetIds"), {
      target: { value: target.id },
    });
    fireEvent.change(screen.getByTestId("attackDamage"), {
      target: { value: "3" },
    });

    expect(screen.getByText("history.attack")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "form.save" }));

    await waitFor(() => {
      expect(onHistoryEdited).toHaveBeenCalledWith(["history.attack"]);
    });
  });

  it("attacks the targets picked, each one shown as a chip that can be removed", async () => {
    const attacker = buildCharacter({ id: "attacker", name: "Attacker" });
    const goblin = buildCharacter({ id: "goblin", name: "Goblin", hp: 10 });
    const orc = buildCharacter({ id: "orc", name: "Orc", hp: 10 });
    const wolf = buildCharacter({ id: "wolf", name: "Wolf", hp: 10 });
    const onCharactersChange = jest.fn();

    render(
      <CombatActionForm
        characters={[attacker, goblin, orc, wolf]}
        selectedCharacter={attacker}
        onCharactersChange={onCharactersChange}
        onHistoryEdited={jest.fn()}
      />,
    );

    const targetInput = screen.getByTestId("attackTargetIds");
    fireEvent.change(targetInput, { target: { value: goblin.id } });
    fireEvent.change(targetInput, { target: { value: orc.id } });
    fireEvent.change(targetInput, { target: { value: wolf.id } });

    // A target picked is no longer offered, and the select is ready for another
    expect(targetInput).toHaveValue("");
    expect(
      within(targetInput).queryByRole("option", { name: "Goblin" }),
    ).not.toBeInTheDocument();

    fireEvent.click(
      within(screen.getByTestId("attackTargetIds-orc")).getByRole("button", {
        name: "form.remove",
      }),
    );
    expect(screen.queryByTestId("attackTargetIds-orc")).not.toBeInTheDocument();
    expect(
      within(targetInput).getByRole("option", { name: "Orc" }),
    ).toBeInTheDocument();

    fireEvent.change(screen.getByTestId("attackDamage"), {
      target: { value: "3" },
    });
    fireEvent.click(screen.getByRole("button", { name: "form.save" }));

    await waitFor(() => expect(onCharactersChange).toHaveBeenCalled());
    const [updatedCharacters] = onCharactersChange.mock.calls[0];
    expect(
      updatedCharacters.map((character: CombatCharacter) => character.hp),
    ).toEqual([attacker.hp, 7, 10, 7]);
  });

  it("applies and records nothing from fieldsets not filled in", async () => {
    const attacker = buildCharacter({
      id: "attacker",
      name: "Attacker",
      actionResourcesLeft: { "1": 2 },
    });
    const target = buildCharacter({ id: "target", name: "Target", hp: 5 });
    const onCharactersChange = jest.fn();
    const onHistoryEdited = jest.fn();
    render(
      <CombatActionForm
        characters={[attacker, target]}
        selectedCharacter={attacker}
        onCharactersChange={onCharactersChange}
        onHistoryEdited={onHistoryEdited}
      />,
    );

    // A heal without amount, a condition without target
    fireEvent.change(screen.getByTestId("healTargetIds"), {
      target: { value: target.id },
    });
    fireEvent.change(screen.getByTestId("conditionName"), {
      target: { value: "Restrained" },
    });
    expect(screen.queryByText(/^history\./)).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "form.save" }));

    await waitFor(() =>
      expect(screen.getByRole("button", { name: "form.save" })).toBeDisabled(),
    );
    expect(onCharactersChange).not.toHaveBeenCalled();
    expect(onHistoryEdited).not.toHaveBeenCalled();
  });

  it.each([
    "attackTargetIds",
    "healTargetIds",
    "inflictedConditionTargetIds",
    "removedConditionsTargetName",
  ])("does not offer a dead character as a target in %s", (inputName) => {
    const attacker = buildCharacter({
      id: "attacker",
      name: "Attacker",
      conditions: [{ id: "blessed", name: "Blessed" }],
    });
    const dead = buildCharacter({
      id: "dead",
      name: "Dead",
      isDead: true,
      conditions: [{ id: "poisoned", name: "Poisoned" }],
    });

    render(
      <CombatActionForm
        characters={[attacker, dead]}
        selectedCharacter={attacker}
        onCharactersChange={jest.fn()}
        onHistoryEdited={jest.fn()}
      />,
    );

    const targetInput = screen.getByTestId(inputName);
    expect(
      within(targetInput).getByRole("option", { name: "Attacker" }),
    ).toBeInTheDocument();
    expect(
      within(targetInput).queryByRole("option", { name: "Dead" }),
    ).not.toBeInTheDocument();
  });

  it("heals a target and records it before saving", async () => {
    const healer = buildCharacter({ id: "healer", name: "Healer" });
    const target = buildCharacter({
      id: "target",
      name: "Target",
      hp: 0,
      isDying: true,
      deathSaveThrowsLeft: 1,
    });
    const onCharactersChange = jest.fn();
    const onHistoryEdited = jest.fn();

    render(
      <CombatActionForm
        characters={[healer, target]}
        selectedCharacter={healer}
        onCharactersChange={onCharactersChange}
        onHistoryEdited={onHistoryEdited}
      />,
    );

    fireEvent.change(screen.getByTestId("healTargetIds"), {
      target: { value: target.id },
    });
    fireEvent.change(screen.getByTestId("healAmount"), {
      target: { value: "4" },
    });
    fireEvent.click(screen.getByRole("button", { name: "form.save" }));

    await waitFor(() => expect(onCharactersChange).toHaveBeenCalled());

    const [updatedCharacters] = onCharactersChange.mock.calls[0];
    expect(
      updatedCharacters.find(
        (character: CombatCharacter) => character.id === target.id,
      ),
    ).toMatchObject({ hp: 4, isDying: false, deathSaveThrowsLeft: 3 });
    expect(onHistoryEdited).toHaveBeenCalledWith(["history.heal"]);
  });

  it("sets isDying to true when an attack brings a target's hp to 0 or less", async () => {
    const attacker = buildCharacter({ id: "attacker", name: "Attacker" });
    const target = buildCharacter({ id: "target", name: "Target", hp: 5 });
    const onCharactersChange = jest.fn();

    render(
      <CombatActionForm
        characters={[attacker, target]}
        selectedCharacter={attacker}
        onCharactersChange={onCharactersChange}
        onHistoryEdited={jest.fn()}
      />,
    );

    fireEvent.change(screen.getByTestId("attackTargetIds"), {
      target: { value: target.id },
    });
    fireEvent.change(screen.getByTestId("attackDamage"), {
      target: { value: "10" },
    });
    fireEvent.click(screen.getByRole("button", { name: "form.save" }));

    await waitFor(() => expect(onCharactersChange).toHaveBeenCalled());

    const [updatedCharacters] = onCharactersChange.mock.calls[0];
    const updatedTarget = updatedCharacters.find(
      (character: CombatCharacter) => character.id === target.id,
    );

    expect(updatedTarget.hp).toBeLessThanOrEqual(0);
    expect(updatedTarget.isDying).toBe(true);
    expect(updatedTarget.isDead).toBe(false);
  });

  it("sets isDead to true when an already dying target takes more damage", async () => {
    const attacker = buildCharacter({ id: "attacker", name: "Attacker" });
    const target = buildCharacter({
      id: "target",
      name: "Target",
      hp: 0,
      isDying: true,
    });
    const onCharactersChange = jest.fn();

    render(
      <CombatActionForm
        characters={[attacker, target]}
        selectedCharacter={attacker}
        onCharactersChange={onCharactersChange}
        onHistoryEdited={jest.fn()}
      />,
    );

    fireEvent.change(screen.getByTestId("attackTargetIds"), {
      target: { value: target.id },
    });
    fireEvent.change(screen.getByTestId("attackDamage"), {
      target: { value: "3" },
    });
    fireEvent.click(screen.getByRole("button", { name: "form.save" }));

    await waitFor(() => expect(onCharactersChange).toHaveBeenCalled());

    const [updatedCharacters] = onCharactersChange.mock.calls[0];
    const updatedTarget = updatedCharacters.find(
      (character: CombatCharacter) => character.id === target.id,
    );

    expect(updatedTarget.isDying).toBe(false);
    expect(updatedTarget.isDead).toBe(true);
  });

  it('helps up ("Relever") a dying character: resets hp, isDying and isDead', async () => {
    const attacker = buildCharacter({ id: "attacker", name: "Attacker" });
    const dyingCharacter = buildCharacter({
      id: "dying",
      name: "Dying",
      hp: 0,
      isDying: true,
      deathSaveThrowsLeft: 1,
    });
    const onCharactersChange = jest.fn();

    render(
      <CombatActionForm
        characters={[attacker, dyingCharacter]}
        selectedCharacter={attacker}
        onCharactersChange={onCharactersChange}
        onHistoryEdited={jest.fn()}
      />,
    );

    fireEvent.change(screen.getByTestId("reviveTargetIds"), {
      target: { value: dyingCharacter.id },
    });
    fireEvent.click(screen.getByRole("button", { name: "form.save" }));

    await waitFor(() => expect(onCharactersChange).toHaveBeenCalled());

    const [updatedCharacters] = onCharactersChange.mock.calls[0];
    const updatedCharacter = updatedCharacters.find(
      (character: CombatCharacter) => character.id === dyingCharacter.id,
    );

    expect(updatedCharacter.hp).toBe(1);
    expect(updatedCharacter.isDying).toBe(false);
    expect(updatedCharacter.isDead).toBe(false);
    expect(updatedCharacter.deathSaveThrowsLeft).toBe(3);
  });

  it('revives ("Réanimer") a dead character: resets hp, isDying and isDead', async () => {
    const attacker = buildCharacter({ id: "attacker", name: "Attacker" });
    const deadCharacter = buildCharacter({
      id: "dead",
      name: "Dead",
      hp: 0,
      isDead: true,
    });
    const onCharactersChange = jest.fn();

    render(
      <CombatActionForm
        characters={[attacker, deadCharacter]}
        selectedCharacter={attacker}
        onCharactersChange={onCharactersChange}
        onHistoryEdited={jest.fn()}
      />,
    );

    fireEvent.change(screen.getByTestId("reanimateTargetIds"), {
      target: { value: deadCharacter.id },
    });
    fireEvent.click(screen.getByRole("button", { name: "form.save" }));

    await waitFor(() => expect(onCharactersChange).toHaveBeenCalled());

    const [updatedCharacters] = onCharactersChange.mock.calls[0];
    const updatedCharacter = updatedCharacters.find(
      (character: CombatCharacter) => character.id === deadCharacter.id,
    );

    expect(updatedCharacter.hp).toBe(1);
    expect(updatedCharacter.isDying).toBe(false);
    expect(updatedCharacter.isDead).toBe(false);
    expect(updatedCharacter.deathSaveThrowsLeft).toBe(3);
  });
});

describe("CombatActionForm removed conditions", () => {
  it("hides the removal of conditions when nobody has one", () => {
    const attacker = buildCharacter({ id: "attacker", name: "Attacker" });

    render(
      <CombatActionForm
        characters={[attacker]}
        selectedCharacter={attacker}
        onCharactersChange={jest.fn()}
        onHistoryEdited={jest.fn()}
      />,
    );

    expect(
      screen.queryByTestId("removedConditionsTargetName"),
    ).not.toBeInTheDocument();
  });

  it("removes the conditions picked from a target, and records it", async () => {
    const attacker = buildCharacter({ id: "attacker", name: "Attacker" });
    const target = buildCharacter({
      id: "target",
      name: "Target",
      conditions: [
        { id: "poisoned", name: "Poisoned" },
        { id: "blessed", name: "Blessed" },
      ],
    });
    const other = buildCharacter({
      id: "other",
      name: "Other",
      conditions: [{ id: "prone", name: "Prone" }],
    });
    const onCharactersChange = jest.fn();
    const onHistoryEdited = jest.fn();

    render(
      <CombatActionForm
        characters={[attacker, target, other]}
        selectedCharacter={attacker}
        onCharactersChange={onCharactersChange}
        onHistoryEdited={onHistoryEdited}
      />,
    );

    const targetInput = screen.getByTestId("removedConditionsTargetName");
    // Only the characters with conditions, after the empty option
    expect(
      within(targetInput)
        .getAllByRole("option")
        .map((option) => option.textContent),
    ).toEqual(["-", "Target", "Other"]);

    fireEvent.change(targetInput, { target: { value: target.id } });
    fireEvent.click(screen.getByTestId("removed-condition-poisoned"));
    expect(screen.getByText("history.removeConditions")).toBeInTheDocument();

    // The conditions picked belong to the previous target
    fireEvent.change(targetInput, { target: { value: other.id } });
    expect(screen.getByTestId("removed-condition-prone")).not.toBeChecked();
    expect(
      screen.queryByText("history.removeConditions"),
    ).not.toBeInTheDocument();

    fireEvent.change(targetInput, { target: { value: target.id } });
    fireEvent.click(screen.getByTestId("removed-condition-poisoned"));
    fireEvent.click(screen.getByRole("button", { name: "form.save" }));

    await waitFor(() => expect(onCharactersChange).toHaveBeenCalled());
    const [updatedCharacters] = onCharactersChange.mock.calls[0];
    expect(
      updatedCharacters.find(
        (character: CombatCharacter) => character.id === target.id,
      ).conditions,
    ).toEqual([{ id: "blessed", name: "Blessed" }]);
    expect(onHistoryEdited).toHaveBeenCalledWith(["history.removeConditions"]);
  });
});

describe("EditCharacterForm save and restart", () => {
  it("is hidden when the parent does not handle it", () => {
    render(<EditCharacterForm initialCharacter={null} />);

    expect(screen.queryByTestId("save-and-restart")).not.toBeInTheDocument();
  });

  it("saves the character, then empties the form for the next one", () => {
    const onSubmit = jest.fn();
    const onSaveAndRestart = jest.fn();
    render(
      <EditCharacterForm
        initialCharacter={null}
        onSubmit={onSubmit}
        onSaveAndRestart={onSaveAndRestart}
      />,
    );

    const fillCharacter = (name: string) => {
      fireEvent.change(screen.getByTestId("name"), {
        target: { name: "name", value: name },
      });
      fireEvent.change(screen.getByTestId("maxHp"), {
        target: { name: "maxHp", value: "7" },
      });
      fireEvent.change(screen.getByTestId("initiativeRoll"), {
        target: { name: "initiativeRoll", value: "10" },
      });
    };

    fillCharacter("Goblin");
    fireEvent.change(screen.getByTestId("passiveName"), {
      target: { value: "Unsaved draft" },
    });
    fireEvent.click(screen.getByTestId("save-and-restart"));

    expect(onSubmit).not.toHaveBeenCalled();
    expect(onSaveAndRestart).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Goblin" }),
    );
    expect(screen.getByTestId("name")).toHaveValue("");
    expect(screen.getByTestId("passiveName")).toHaveValue("");

    fillCharacter("Goblin 2");
    fireEvent.click(screen.getByTestId("save-and-restart"));

    const [first, second] = onSaveAndRestart.mock.calls.map(([c]) => c);
    expect(second.name).toBe("Goblin 2");
    expect(second.id).not.toBe(first.id);
  });

  it("is blocked by the same checks as the save button", () => {
    const onSaveAndRestart = jest.fn();
    render(
      <EditCharacterForm
        initialCharacter={null}
        onSaveAndRestart={onSaveAndRestart}
      />,
    );

    // Max HP stays at 0, under its minimum of 1
    fireEvent.change(screen.getByTestId("name"), {
      target: { name: "name", value: "Goblin" },
    });
    fireEvent.click(screen.getByTestId("save-and-restart"));

    expect(onSaveAndRestart).not.toHaveBeenCalled();
    expect(screen.getByTestId("name")).toHaveValue("Goblin");
  });

  it("is not blocked by a condition or action resource that was never added", () => {
    const onSaveAndRestart = jest.fn();
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter({ maxHp: 7 })}
        onSaveAndRestart={onSaveAndRestart}
      />,
    );

    // Invalid drafts, left without clicking "Add"
    fireEvent.change(screen.getByTestId("conditionDuration"), {
      target: { value: "0" },
    });
    fireEvent.change(screen.getByTestId("actionResourceValue"), {
      target: { value: "-1" },
    });
    fireEvent.click(screen.getByTestId("save-and-restart"));

    expect(onSaveAndRestart).toHaveBeenCalledTimes(1);
    const [saved] = onSaveAndRestart.mock.calls[0];
    expect(saved.conditions ?? []).toEqual([]);
    expect(saved.actionResourcesLeft ?? {}).toEqual({});
  });

  it("does nothing when the form is empty", () => {
    const onSaveAndRestart = jest.fn();
    render(
      <EditCharacterForm
        initialCharacter={null}
        onSaveAndRestart={onSaveAndRestart}
      />,
    );

    fireEvent.click(screen.getByTestId("save-and-restart"));

    expect(onSaveAndRestart).not.toHaveBeenCalled();
  });
});

describe("EditCharacterForm initiative", () => {
  const submit = () =>
    fireEvent.submit(screen.getByTestId("edit-character-form"));
  const enterRoll = (value: string) =>
    fireEvent.change(screen.getByTestId("initiativeRoll"), {
      target: { name: "initiativeRoll", value },
    });

  it("saves the roll plus the dexterity modifier as initiative", () => {
    const onSubmit = jest.fn();
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter({ abilities: { dex: 16 } })}
        onSubmit={onSubmit}
      />,
    );

    enterRoll("14");
    submit();

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ initiativeRoll: 14, initiativeScore: 17 }),
    );
  });

  it("saves the roll as initiative without dexterity", () => {
    const onSubmit = jest.fn();
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter()}
        onSubmit={onSubmit}
      />,
    );

    enterRoll("9");
    submit();

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ initiativeRoll: 9, initiativeScore: 9 }),
    );
  });

  it("shows the saved roll, not the initiative, when editing again", () => {
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter({
          abilities: { dex: 16 },
          initiativeRoll: 14,
          initiativeScore: 17,
        })}
      />,
    );

    expect(screen.getByTestId("initiativeRoll")).toHaveValue(14);
  });

  it("reminds to roll the initiative, then saves anyway on confirm", () => {
    const onSubmit = jest.fn();
    render(<EditCharacterForm initialCharacter={null} onSubmit={onSubmit} />);

    fireEvent.change(screen.getByTestId("name"), {
      target: { name: "name", value: "Goblin" },
    });
    submit();

    expect(screen.getByTestId("initiative-reminder")).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();

    fireEvent.click(screen.getByTestId("initiative-reminder-confirm"));

    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({
        name: "Goblin",
        initiativeRoll: 0,
        initiativeScore: 0,
      }),
    );
  });

  it("goes back to the roll field without saving", async () => {
    const onSubmit = jest.fn();
    render(
      <EditCharacterForm
        initialCharacter={buildCharacter({ initiativeRoll: 0 })}
        onSubmit={onSubmit}
      />,
    );

    submit();
    fireEvent.click(screen.getByTestId("initiative-reminder-back"));

    expect(onSubmit).not.toHaveBeenCalled();
    await waitFor(() =>
      expect(screen.getByTestId("initiativeRoll")).toHaveFocus(),
    );
  });

  it("reminds to roll the initiative on save and restart too", () => {
    const onSaveAndRestart = jest.fn();
    render(
      <EditCharacterForm
        initialCharacter={null}
        onSaveAndRestart={onSaveAndRestart}
      />,
    );

    fireEvent.change(screen.getByTestId("name"), {
      target: { name: "name", value: "Goblin" },
    });
    // Max HP is required by the form, before the reminder
    fireEvent.change(screen.getByTestId("maxHp"), {
      target: { name: "maxHp", value: "7" },
    });
    fireEvent.click(screen.getByTestId("save-and-restart"));

    expect(onSaveAndRestart).not.toHaveBeenCalled();
    fireEvent.click(screen.getByTestId("initiative-reminder-confirm"));
    expect(onSaveAndRestart).toHaveBeenCalledWith(
      expect.objectContaining({ name: "Goblin" }),
    );
    expect(screen.getByTestId("name")).toHaveValue("");
  });
});

describe("CharacterStats playing an action", () => {
  const moonbeam = { name: "Moonbeam", costs: ["action", "2"], spellLevel: 2 };
  const renderStats = (character: CombatCharacter, isCombatOngoing = true) => {
    const onCharactersChange = jest.fn();
    render(
      <CharacterStats
        selectedCharacter={character}
        characters={[character]}
        onCharacterChange={jest.fn()}
        onCharactersChange={onCharactersChange}
        onHistoryEdited={jest.fn()}
        isCombatOngoing={isCombatOngoing}
      />,
    );
    return onCharactersChange;
  };

  it("opens the turn form with the action's spell and slot, and spends it on save", async () => {
    const onCharactersChange = renderStats(
      buildCharacter({
        actions: [moonbeam],
        actionResourcesLeft: { "2": 1 },
      }),
    );

    fireEvent.click(screen.getByTestId("action-chip"));

    expect(screen.getByLabelText("form.name")).toHaveValue("Moonbeam");
    expect(screen.getByLabelText("form.nameOrLevel")).toHaveValue("2");
    expect(screen.getByText("history.spell")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "form.save" }));
    await waitFor(() =>
      expect(onCharactersChange).toHaveBeenCalledWith([
        expect.objectContaining({ actionResourcesLeft: { "2": 0 } }),
      ]),
    );
  });

  it("opens the turn form with the condition the action applies and its duration, without its save", () => {
    renderStats(
      buildCharacter({
        actions: [
          {
            name: "Piercing Shot",
            costs: ["action"],
            save: "CON",
            duration: "2",
            conditions: ["Gaping Wounds (condition)"],
          },
        ],
      }),
    );

    fireEvent.click(screen.getByTestId("action-chip"));

    expect(screen.getByTestId("conditionName")).toHaveValue("Gaping Wounds");
    expect(screen.getByTestId("conditionDuration")).toHaveValue(2);
    expect(screen.getByTestId("conditionSaveThrowStat")).toHaveValue("");
  });

  it("spends the uses of the action's resource after picking another one and back", async () => {
    const onCharactersChange = renderStats(
      buildCharacter({
        actions: [{ name: "Lay on Hands", costs: ["action", "layonh:2"] }],
        actionResourcesLeft: { layonh: 3, rage: 1 },
      }),
    );

    fireEvent.click(screen.getByTestId("action-chip"));
    const resource = screen.getByLabelText("form.nameOrLevel");
    fireEvent.change(resource, { target: { value: "rage" } });
    fireEvent.change(resource, { target: { value: "layonh" } });
    fireEvent.click(screen.getByRole("button", { name: "form.save" }));

    await waitFor(() =>
      expect(onCharactersChange).toHaveBeenCalledWith([
        expect.objectContaining({
          actionResourcesLeft: { layonh: 1, rage: 1 },
        }),
      ]),
    );
  });

  it.each([
    { case: "outside of a combat", isCombatOngoing: false, left: { "2": 1 } },
    { case: "without the resources", isCombatOngoing: true, left: { "2": 0 } },
  ])("doesn't play an action $case", ({ isCombatOngoing, left }) => {
    renderStats(
      buildCharacter({ actions: [moonbeam], actionResourcesLeft: left }),
      isCombatOngoing,
    );

    expect(
      within(screen.getByTestId("character-actions")).queryByRole("button", {
        name: /Moonbeam/,
      }),
    ).not.toBeInTheDocument();
  });
});

describe("CharacterStats death saves", () => {
  const renderStats = (character: CombatCharacter, isCombatOngoing = true) => {
    const onCharacterChange = jest.fn();
    render(
      <CharacterStats
        selectedCharacter={character}
        characters={[character]}
        onCharacterChange={onCharacterChange}
        onCharactersChange={jest.fn()}
        onHistoryEdited={jest.fn()}
        isCombatOngoing={isCombatOngoing}
      />,
    );
    return onCharacterChange;
  };
  const dying = (deathSaveThrowsLeft: number) =>
    buildCharacter({ hp: 0, isDying: true, deathSaveThrowsLeft });

  it("shows the death saves instead of the hit points of a downed character", () => {
    renderStats(dying(2));

    expect(screen.queryByTestId("hp-bar")).not.toBeInTheDocument();
    const track = screen.getByTestId("death-saves");
    expect(within(track).getAllByTestId("death-save-success")).toHaveLength(1);
    // The next save, then the last one
    expect(within(track).getByTestId("death-save-next")).toBeInTheDocument();
    expect(within(track).getAllByTestId("death-save-left")).toHaveLength(1);
    expect(track).toHaveAttribute("aria-label", "stats.deathSavesLeft");
  });

  it("shows the hit points of a character who is not down", () => {
    renderStats(buildCharacter());

    expect(screen.getByTestId("hp-bar")).toBeInTheDocument();
    expect(screen.queryByTestId("death-saves")).not.toBeInTheDocument();
  });

  it("records death saves during the combat only", () => {
    renderStats(dying(3), false);

    expect(screen.getAllByTestId("death-save-left")).toHaveLength(3);
    expect(screen.queryByTestId("death-save-next")).not.toBeInTheDocument();
  });

  it("asks whether the next death save succeeded, then records a success", () => {
    const onCharacterChange = renderStats(dying(3));

    expect(
      screen.queryByTestId("death-save-choice-success"),
    ).not.toBeInTheDocument();
    fireEvent.click(screen.getByTestId("death-save-next"));
    fireEvent.click(screen.getByTestId("death-save-choice-success"));

    expect(onCharacterChange).toHaveBeenCalledWith(
      expect.objectContaining({ deathSaveThrowsLeft: 2, isDying: true }),
    );
  });

  it("makes the character dead on the first failed death save", () => {
    const onCharacterChange = renderStats(dying(3));

    fireEvent.click(screen.getByTestId("death-save-next"));
    fireEvent.click(screen.getByTestId("death-save-choice-fail"));

    expect(onCharacterChange).toHaveBeenCalledWith(
      expect.objectContaining({
        isDead: true,
        isDying: false,
        deathSaveThrowsLeft: 3,
      }),
    );
  });

  it("closes the choice when another downed character is selected", () => {
    const props = {
      onCharacterChange: jest.fn(),
      onCharactersChange: jest.fn(),
      onHistoryEdited: jest.fn(),
      isCombatOngoing: true,
    };
    const first = { ...dying(3), id: "first" };
    const second = { ...dying(3), id: "second" };
    const { rerender } = render(
      <CharacterStats selectedCharacter={first} {...props} />,
    );

    fireEvent.click(screen.getByTestId("death-save-next"));
    expect(screen.getByTestId("death-save-choice-fail")).toBeInTheDocument();

    rerender(<CharacterStats selectedCharacter={second} {...props} />);

    expect(
      screen.queryByTestId("death-save-choice-fail"),
    ).not.toBeInTheDocument();
  });

  it("has nothing left to record after three successes", () => {
    renderStats(dying(0));

    expect(screen.getAllByTestId("death-save-success")).toHaveLength(3);
    expect(screen.queryByTestId("death-save-next")).not.toBeInTheDocument();
  });
});
