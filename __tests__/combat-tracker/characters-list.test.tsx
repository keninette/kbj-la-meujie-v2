import "@testing-library/jest-dom";
import {
  render,
  screen,
  fireEvent,
  waitFor,
  within,
} from "@testing-library/react";
import CombatTracker from "@/app/combat-tracker/_components/combat-tracker/CombatTracker";
import { saveCombat } from "@/app/combat-tracker/_lib/local-storage";
import { CombatStatusEnum } from "@/app/_lib/enums/combat-status.enum";
import {
  buildCharacter,
  buildCombat,
} from "./_fixtures/combat-tracker.fixtures";

// dictionnary.ts uses top-level await, unsupported by Jest's CJS environment.
// Keeps the values, e.g. "stats.hpSummary(stats.hp, 27, 31)"
jest.mock("../../app/_dictionaries/dictionnary", () => ({
  translate: (
    key: string,
    _namespace: string,
    values?: Record<string, string>,
  ) => (values ? `${key}(${Object.values(values).join(", ")})` : key),
  // No french texts: the chips show the original names
  hasTranslation: () => false,
}));

const aragorn = buildCharacter({ id: "aragorn", initiativeScore: 15 });
const legolas = buildCharacter({
  id: "legolas",
  name: "Legolas",
  initiativeScore: 10,
});

const renderPageWithCharacters = async () => {
  saveCombat(buildCombat([aragorn, legolas]));
  const view = render(<CombatTracker />);
  await screen.findByTestId("character-item-aragorn");
  return view;
};

// The actions of a character are in its kebab menu
const openMenu = (characterId: string) =>
  fireEvent.click(screen.getByTestId(`character-menu-${characterId}`));
const clickMenuItem = (characterId: string, itemTestId: string) => {
  openMenu(characterId);
  fireEvent.click(screen.getByTestId(itemTestId));
};

const activeList = () => screen.getByTestId("active-characters-list");
const idleList = () => screen.queryByTestId("idle-characters-list");

describe("CharacterList active and idle characters", () => {
  afterEach(() => {
    localStorage.clear();
  });

  it("displays all active characters and no idle list", async () => {
    await renderPageWithCharacters();

    expect(
      within(activeList()).getByTestId("character-item-aragorn"),
    ).toBeInTheDocument();
    expect(
      within(activeList()).getByTestId("character-item-legolas"),
    ).toBeInTheDocument();
    expect(idleList()).not.toBeInTheDocument();
  });

  it("moves a character from the active list to the idle list when deactivated", async () => {
    await renderPageWithCharacters();

    clickMenuItem("legolas", "deactivate-character-legolas");

    expect(
      within(activeList()).queryByTestId("character-item-legolas"),
    ).not.toBeInTheDocument();
    expect(
      within(screen.getByTestId("idle-characters-list")).getByTestId(
        "character-item-legolas",
      ),
    ).toBeInTheDocument();
    expect(
      within(activeList()).getByTestId("character-item-aragorn"),
    ).toBeInTheDocument();
  });

  it("moves a character back to the active list when reactivated", async () => {
    await renderPageWithCharacters();
    clickMenuItem("legolas", "deactivate-character-legolas");

    clickMenuItem("legolas", "reactivate-character-legolas");

    expect(
      within(activeList()).getByTestId("character-item-legolas"),
    ).toBeInTheDocument();
    expect(idleList()).not.toBeInTheDocument();
  });

  it("selects the next active character when the selected one is deactivated", async () => {
    await renderPageWithCharacters();
    expect(screen.getByTestId("character-item-aragorn")).toHaveClass(
      "characters-list__card--current",
    );

    clickMenuItem("aragorn", "deactivate-character-aragorn");

    expect(screen.getByTestId("character-item-legolas")).toHaveClass(
      "characters-list__card--current",
    );
  });

  it("drops idle NPCs but keeps idle players when stopping combat and keeping players", async () => {
    saveCombat({
      ...buildCombat([aragorn]),
      status: CombatStatusEnum.ONGOING,
      idleCharacters: [
        buildCharacter({ id: "gandalf", name: "Gandalf", isNpc: false }),
        buildCharacter({ id: "orc", name: "Orc", isNpc: true }),
      ],
    });
    render(<CombatTracker />);
    fireEvent.click(await screen.findByTestId("stop-combat"));

    fireEvent.click(await screen.findByTestId("stop-combat-keep-players"));

    const remainingIdleList = screen.getByTestId("idle-characters-list");
    expect(
      within(remainingIdleList).getByTestId("character-item-gandalf"),
    ).toBeInTheDocument();
    expect(
      within(remainingIdleList).queryByTestId("character-item-orc"),
    ).not.toBeInTheDocument();
  });

  it("puts a reactivated character at its initiative position", async () => {
    saveCombat({
      ...buildCombat([legolas]),
      idleCharacters: [aragorn],
    });
    render(<CombatTracker />);

    await screen.findByTestId("character-menu-aragorn");
    clickMenuItem("aragorn", "reactivate-character-aragorn");

    const ids = within(activeList())
      .getAllByTestId(/^character-item-/)
      .map((item) => item.getAttribute("data-testid"));
    expect(ids).toEqual(["character-item-aragorn", "character-item-legolas"]);
  });

  it("keeps a deactivated character idle after a page reload", async () => {
    const { unmount } = await renderPageWithCharacters();
    clickMenuItem("legolas", "deactivate-character-legolas");
    unmount();

    render(<CombatTracker />);

    expect(
      await within(
        await screen.findByTestId("idle-characters-list"),
      ).findByTestId("character-item-legolas"),
    ).toBeInTheDocument();
  });
});

describe("CharacterList wiki link", () => {
  afterEach(() => {
    localStorage.clear();
  });

  it("links to the wiki page of a character, in a new tab", async () => {
    saveCombat(
      buildCombat([
        buildCharacter({
          id: "kagha",
          name: "Kagha",
          wikiLink: "https://bg3.wiki/wiki/Kagha",
        }),
      ]),
    );
    render(<CombatTracker />);

    await screen.findByTestId("character-menu-kagha");
    openMenu("kagha");
    const link = screen.getByTestId("wiki-link-kagha");
    expect(link).toHaveAttribute("href", "https://bg3.wiki/wiki/Kagha");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).toHaveTextContent("list.wiki");
  });

  it("does not display the wiki link when the character has none", async () => {
    await renderPageWithCharacters();
    openMenu("aragorn");

    expect(screen.queryByTestId("wiki-link-aragorn")).not.toBeInTheDocument();
  });
});

describe("Combat turn box", () => {
  afterEach(() => {
    localStorage.clear();
  });

  it("shows the turn and whose turn it is, and follows the next player", async () => {
    saveCombat({
      ...buildCombat([aragorn, legolas]),
      status: CombatStatusEnum.ONGOING,
      currentTurn: 2,
    });
    render(<CombatTracker />);

    const turnBox = await screen.findByTestId("combat-turn");
    expect(turnBox).toHaveTextContent("manager.turn");
    expect(within(turnBox).getByText(aragorn.name)).toBeInTheDocument();

    fireEvent.click(within(turnBox).getByText("manager.nextPlayer"));

    expect(
      within(screen.getByTestId("combat-turn")).getByText("Legolas"),
    ).toBeInTheDocument();
  });
});

describe("CharacterList active character cards", () => {
  afterEach(() => {
    localStorage.clear();
  });

  it("shows the alternative hit points first, with the temporary ones", async () => {
    saveCombat(
      buildCombat([
        buildCharacter({
          id: "aragorn",
          hp: 27,
          maxHp: 31,
          alternativeHp: 12,
          maxAlternativeHp: 20,
          tempHp: 5,
        }),
      ]),
    );
    render(<CombatTracker />);

    const hpBar = within(
      await screen.findByTestId("character-item-aragorn"),
    ).getByTestId("character-hp-aragorn");
    const summary =
      "stats.hpSummary(stats.alternativeHp, 12, 20) (stats.tempHpBonus(5))";
    expect(hpBar).toHaveAccessibleName(summary);
    // Also shown on hover: the values are not written in the list
    fireEvent.mouseOver(hpBar);
    expect(await screen.findByRole("tooltip")).toHaveTextContent(summary);
  });

  it("shows the hit points without alternative or temporary ones", async () => {
    saveCombat(
      buildCombat([
        buildCharacter({ id: "aragorn", hp: 27, maxHp: 31, alternativeHp: 0 }),
      ]),
    );
    render(<CombatTracker />);

    const card = await screen.findByTestId("character-item-aragorn");
    expect(
      within(card).getByTestId("character-hp-aragorn"),
    ).toHaveAccessibleName("stats.hpSummary(stats.hp, 27, 31)");
  });

  it("shows play instead of the initiative of the current character", async () => {
    saveCombat({
      ...buildCombat([aragorn, legolas]),
      status: CombatStatusEnum.ONGOING,
      currentTurn: 1,
    });
    render(<CombatTracker />);

    const current = await screen.findByTestId("character-item-aragorn");
    expect(current).toHaveAttribute("aria-current", "true");
    expect(
      within(current).getByTestId("current-turn-icon"),
    ).toBeInTheDocument();
    expect(within(current).queryByText("15")).not.toBeInTheDocument();
    expect(
      within(screen.getByTestId("character-item-legolas")).getByText("10"),
    ).toBeInTheDocument();
  });

  it("shows the initiative of everyone before the combat starts", async () => {
    await renderPageWithCharacters();

    expect(screen.queryByTestId("current-turn-icon")).not.toBeInTheDocument();
    expect(
      within(screen.getByTestId("character-item-aragorn")).getByText("15"),
    ).toBeInTheDocument();
  });
});

describe("CharacterList summary", () => {
  afterEach(() => {
    localStorage.clear();
  });

  const toggle = (characterId: string) =>
    screen.getByTestId(`summary-toggle-${characterId}`);
  const summary = (characterId: string) =>
    screen.queryByTestId(`character-summary-${characterId}`);

  it("opens and closes the summary of one character from its card", async () => {
    await renderPageWithCharacters();
    expect(summary("aragorn")).not.toBeInTheDocument();

    fireEvent.click(toggle("aragorn"));

    expect(summary("aragorn")).toBeInTheDocument();
    expect(toggle("aragorn")).toHaveAttribute("aria-expanded", "true");
    expect(summary("legolas")).not.toBeInTheDocument();

    fireEvent.click(toggle("aragorn"));

    expect(summary("aragorn")).not.toBeInTheDocument();
    expect(toggle("aragorn")).toHaveAttribute("aria-expanded", "false");
  });

  it("shows the armor class, saving throws, reactions, conditions and passives", async () => {
    saveCombat(
      buildCombat([
        buildCharacter({
          id: "aragorn",
          ac: 17,
          savingThrows: { dex: 3, wis: -1 },
          actions: [
            { name: "Opportunity Attack", costs: ["reaction"] },
            { name: "Longsword", costs: ["action"] },
          ],
          conditions: [{ id: "blessed", name: "Béni" }],
          passives: [{ name: "Darkvision" }],
        }),
      ]),
    );
    render(<CombatTracker />);
    fireEvent.click(await screen.findByTestId("summary-toggle-aragorn"));

    const opened = within(summary("aragorn")!);
    expect(opened.getByTestId("summary-ac")).toHaveTextContent("17");
    expect(opened.getByTestId("summary-saving-throw-dex")).toHaveTextContent(
      "+3",
    );
    expect(opened.getByTestId("summary-saving-throw-wis")).toHaveTextContent(
      "−1",
    );
    expect(
      opened.queryByTestId("summary-saving-throw-str"),
    ).not.toBeInTheDocument();
    expect(opened.getByTestId("summary-reactions")).toHaveTextContent(
      "Opportunity Attack",
    );
    expect(opened.queryByText("Longsword")).not.toBeInTheDocument();
    expect(opened.getByTestId("summary-conditions")).toHaveTextContent("Béni");
    expect(opened.getByTestId("summary-passives")).toHaveTextContent(
      "Darkvision",
    );
  });

  it("shows small chips, with the details they leave out in their tooltip", async () => {
    saveCombat(
      buildCombat([
        buildCharacter({
          id: "aragorn",
          conditions: [{ id: "blessed", name: "Béni", numberOfTurns: 2 }],
        }),
      ]),
    );
    render(<CombatTracker />);
    fireEvent.click(await screen.findByTestId("summary-toggle-aragorn"));

    const conditions = screen.getByTestId("summary-conditions");
    expect(conditions).toHaveTextContent("Béni");
    expect(conditions).not.toHaveTextContent("stats.conditionDuration");

    fireEvent.mouseOver(within(conditions).getByText("Béni"));

    // The summary toggle's tooltip is open too, since its click
    await waitFor(() =>
      expect(
        screen
          .getAllByRole("tooltip")
          .find((tooltip) => tooltip.textContent?.includes("Béni")),
      ).toHaveTextContent("stats.conditionDuration(2)"),
    );
  });

  it("greys out a reaction whose resource has no use left, and shows its cost in its tooltip", async () => {
    saveCombat(
      buildCombat([
        buildCharacter({
          id: "aragorn",
          actions: [{ name: "Deflect Missiles", costs: ["reaction", "ki"] }],
          actionResourcesLeft: { ki: 0 },
        }),
      ]),
    );
    render(<CombatTracker />);
    fireEvent.click(await screen.findByTestId("summary-toggle-aragorn"));

    const reaction = within(
      screen.getByTestId("summary-reactions"),
    ).getByTestId("action-chip");
    expect(reaction).toHaveClass("detailed-chip--disabled");
    expect(
      within(reaction).queryByTestId(/^action-cost-/),
    ).not.toBeInTheDocument();

    fireEvent.mouseOver(reaction);

    await waitFor(() => {
      const tooltip = screen
        .getAllByRole("tooltip")
        .find((tooltip) => tooltip.textContent?.includes("Deflect Missiles"));
      expect(within(tooltip!).getByTestId(/^action-cost-/)).toBeInTheDocument();
    });
  });

  it("shows no tooltip on a passive typed by hand, which would only repeat its name", async () => {
    saveCombat(
      buildCombat([
        buildCharacter({ id: "aragorn", passives: [{ name: "Robuste" }] }),
      ]),
    );
    render(<CombatTracker />);
    fireEvent.click(await screen.findByTestId("summary-toggle-aragorn"));

    fireEvent.mouseOver(
      within(screen.getByTestId("summary-passives")).getByTestId(
        "passive-chip",
      ),
    );

    await waitFor(() =>
      expect(
        screen
          .queryAllByRole("tooltip")
          .some((tooltip) => tooltip.textContent?.includes("Robuste")),
      ).toBe(false),
    );
  });

  it("shows only the armor class when the character has nothing else", async () => {
    await renderPageWithCharacters();
    fireEvent.click(toggle("aragorn"));

    const opened = within(summary("aragorn")!);
    expect(opened.getByTestId("summary-ac")).toHaveTextContent("15");
    expect(
      opened.queryByTestId(/^summary-saving-throw-/),
    ).not.toBeInTheDocument();
    expect(opened.queryByTestId("summary-reactions")).not.toBeInTheDocument();
    expect(opened.queryByTestId("summary-conditions")).not.toBeInTheDocument();
    expect(opened.queryByTestId("summary-passives")).not.toBeInTheDocument();
  });

  it("has no summary for an idle character", async () => {
    await renderPageWithCharacters();

    clickMenuItem("legolas", "deactivate-character-legolas");

    expect(
      screen.queryByTestId("summary-toggle-legolas"),
    ).not.toBeInTheDocument();
  });
});

describe("CharacterList dead characters", () => {
  afterEach(() => {
    localStorage.clear();
  });

  const boromir = buildCharacter({
    id: "boromir",
    name: "Boromir",
    initiativeScore: 12,
    hp: 0,
    isDead: true,
  });

  it("lists dead characters apart, between active and inactive ones", async () => {
    saveCombat({
      ...buildCombat([aragorn, boromir, legolas]),
      idleCharacters: [buildCharacter({ id: "gandalf", name: "Gandalf" })],
    });
    render(<CombatTracker />);

    const deadList = await screen.findByTestId("dead-characters-list");
    expect(
      within(deadList).getByTestId("character-item-boromir"),
    ).toBeInTheDocument();
    expect(
      within(activeList()).queryByTestId("character-item-boromir"),
    ).not.toBeInTheDocument();

    const sections = screen
      .getAllByTestId(/-characters-list$/)
      .map((section) => section.getAttribute("data-testid"));
    expect(sections).toEqual([
      "active-characters-list",
      "dead-characters-list",
      "idle-characters-list",
    ]);
  });

  it("has no dead section when nobody is dead", async () => {
    await renderPageWithCharacters();

    expect(
      screen.queryByTestId("dead-characters-list"),
    ).not.toBeInTheDocument();
  });

  it("passes the turn of a dead character to the next one who can play", async () => {
    saveCombat({
      ...buildCombat([aragorn, boromir, legolas]),
      status: CombatStatusEnum.ONGOING,
      currentTurn: 1,
      selectedCharacterIndex: 1,
    });
    render(<CombatTracker />);

    expect(await screen.findByTestId("character-item-legolas")).toHaveClass(
      "characters-list__card--current",
    );
    expect(screen.getByTestId("character-item-boromir")).not.toHaveClass(
      "characters-list__card--current",
    );
  });

  it("does not give the turn to a dead character after a deactivation", async () => {
    saveCombat({
      ...buildCombat([aragorn, boromir, legolas]),
      status: CombatStatusEnum.ONGOING,
      currentTurn: 1,
    });
    render(<CombatTracker />);
    await screen.findByTestId("character-item-aragorn");

    clickMenuItem("aragorn", "deactivate-character-aragorn");

    expect(screen.getByTestId("character-item-legolas")).toHaveClass(
      "characters-list__card--current",
    );
  });

  it("skips dead characters when going to the next player", async () => {
    saveCombat({
      ...buildCombat([aragorn, boromir, legolas]),
      status: CombatStatusEnum.ONGOING,
      currentTurn: 1,
    });
    render(<CombatTracker />);

    fireEvent.click(
      within(await screen.findByTestId("combat-turn")).getByText(
        "manager.nextPlayer",
      ),
    );

    expect(screen.getByTestId("character-item-legolas")).toHaveClass(
      "characters-list__card--current",
    );
  });
});

describe("CharacterStats hit points bars", () => {
  afterEach(() => {
    localStorage.clear();
  });

  it("shows only the alternative hit points, and switches to the regular ones", async () => {
    saveCombat(
      buildCombat([
        buildCharacter({
          id: "druid",
          hp: 30,
          maxHp: 30,
          alternativeHp: 12,
          maxAlternativeHp: 20,
          tempHp: 5,
        }),
      ]),
    );
    render(<CombatTracker />);

    const alternative = await screen.findByTestId("alternative-hp-bar");
    expect(alternative).toHaveTextContent("12 / 20");
    expect(screen.getByText("stats.alternativeHitPoints")).toBeInTheDocument();
    expect(screen.getByTestId("alternative-hp-bar-temp")).toBeInTheDocument();
    expect(screen.queryByTestId("hp-bar")).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId("alternative-hp-bar-switch"));
    expect(screen.getByTestId("hp-bar")).toHaveTextContent("30 / 30");
    expect(screen.getByText("stats.hitPoints")).toBeInTheDocument();
    // Temporary > alternative > regular: never on the regular bar while
    // there are alternative hit points
    expect(screen.queryByTestId("hp-bar-temp")).not.toBeInTheDocument();
    expect(screen.getByTestId("hp-bar-fill-temp")).toHaveStyle({
      width: "0%",
    });
    expect(screen.queryByTestId("alternative-hp-bar")).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId("hp-bar-switch"));
    expect(screen.getByTestId("alternative-hp-bar")).toBeInTheDocument();
  });

  it("shows only the hit points bar, with the temporary ones, otherwise", async () => {
    saveCombat(
      buildCombat([
        buildCharacter({ id: "fighter", hp: 8, maxHp: 10, tempHp: 4 }),
      ]),
    );
    render(<CombatTracker />);

    await screen.findByTestId("hp-bar");
    expect(screen.queryByTestId("alternative-hp-bar")).not.toBeInTheDocument();
    expect(screen.getByTestId("hp-bar-temp")).toBeInTheDocument();
    expect(screen.queryByTestId("hp-bar-switch")).not.toBeInTheDocument();
  });
});

describe("CharacterStats abilities", () => {
  afterEach(() => {
    localStorage.clear();
  });

  it("shows nothing when they are unknown", async () => {
    saveCombat(buildCombat([buildCharacter({ id: "fighter" })]));
    render(<CombatTracker />);

    await screen.findByTestId("ac-tile");
    expect(screen.queryByTestId("movement-tile")).not.toBeInTheDocument();
    expect(
      screen.queryByTestId("proficiency-bonus-tile"),
    ).not.toBeInTheDocument();
    expect(screen.queryByTestId("abilities-tile")).not.toBeInTheDocument();
  });

  it("hides the saving throws row when there are none", async () => {
    saveCombat(
      buildCombat([buildCharacter({ id: "fighter", abilities: { str: 16 } })]),
    );
    render(<CombatTracker />);

    expect(await screen.findByTestId("abilities-tile")).not.toHaveTextContent(
      "stats.savingThrows",
    );
    expect(screen.queryByTestId("saving-throw-str")).not.toBeInTheDocument();
  });

  // The modifier itself is tested in ability.helper.test.ts
  it("shows the dexterity modifier as initiative bonus", async () => {
    saveCombat(
      buildCombat([buildCharacter({ id: "rogue", abilities: { dex: 16 } })]),
    );
    render(<CombatTracker />);

    expect(await screen.findByTestId("abilities-tile")).toHaveTextContent(
      "stats.initiativeBonus",
    );
    expect(screen.getByTestId("initiative-bonus")).toHaveTextContent("+3");
  });

  it("shows no initiative bonus without dexterity", async () => {
    saveCombat(
      buildCombat([buildCharacter({ id: "fighter", abilities: { str: 16 } })]),
    );
    render(<CombatTracker />);

    expect(await screen.findByTestId("abilities-tile")).not.toHaveTextContent(
      "stats.initiativeBonus",
    );
    expect(screen.queryByTestId("initiative-bonus")).not.toBeInTheDocument();
  });
});
