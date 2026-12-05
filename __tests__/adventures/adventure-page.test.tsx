import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import AdventurePage from "@/app/adventures/[uuid]/page";
import { loadAdventure } from "@/app/adventures/_lib/load-adventure";
import { ActDto } from "@lib/act/dtos/act.dto";

jest.mock("../../app/_dictionaries/dictionnary", () => ({
  translate: (key: string) => key,
}));

jest.mock("../../app/adventures/_lib/load-adventure", () => ({
  loadAdventure: jest.fn(),
  generateAdventureMetadata: jest.fn(),
}));

const buildAct = (id: number): ActDto => ({
  id,
  name: `Acte ${id}`,
  description: null,
  chapters: [],
});

const renderPage = async (acts: Array<ActDto>) => {
  jest.mocked(loadAdventure).mockResolvedValue({
    id: 1,
    name: "Baldur's Gate 3",
    uuid: "adventure-uuid",
    universe: null,
    acts,
  });
  render(
    await AdventurePage({
      params: Promise.resolve({ uuid: "adventure-uuid" }),
    }),
  );
};

describe("Adventure page", () => {
  it("shows a card for each act", async () => {
    await renderPage([buildAct(1), buildAct(2)]);

    expect(screen.getAllByTestId("act-card")).toHaveLength(2);
  });

  it("shows no acts section when the adventure has no act", async () => {
    await renderPage([]);

    expect(screen.queryByTestId("adventure-acts")).not.toBeInTheDocument();
  });
});
