import {
  generateAdventureMetadata,
  loadAdventure,
} from "@/app/adventures/_lib/load-adventure";
import { notFound } from "next/navigation";

jest.mock("@lib/registry", () => ({
  getAdventureService: () => ({ getOne: async () => undefined }),
}));

jest.mock("next/navigation", () => ({
  notFound: jest.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

describe("Load an adventure page", () => {
  const params = Promise.resolve({ uuid: "unknown-uuid" });

  it.each([
    ["the page", () => loadAdventure(params)],
    ["its metadata", () => generateAdventureMetadata({ params })],
  ])(
    "shows the not found page when %s asks for an unknown adventure",
    async (_, load) => {
      await expect(load()).rejects.toThrow("NEXT_NOT_FOUND");
      expect(notFound).toHaveBeenCalled();
    },
  );
});
