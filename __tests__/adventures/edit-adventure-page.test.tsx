import EditAdventurePage, {
  generateMetadata,
} from "@/app/adventures/[uuid]/edit/page";
import { notFound } from "next/navigation";

// dictionnary.ts uses top-level await, unsupported by Jest's CJS environment.
jest.mock("../../app/_dictionaries/dictionnary", () => ({
  translate: (key: string) => key,
}));

jest.mock("@lib/registry", () => ({
  getAdventureService: () => ({ getOne: async () => undefined }),
  getUniverseService: () => ({ getAll: async () => [] }),
}));

jest.mock("next/navigation", () => ({
  notFound: jest.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

describe("Edit adventure page", () => {
  const params = Promise.resolve({ uuid: "unknown-uuid" });

  it.each([
    ["the page", () => EditAdventurePage({ params })],
    ["its metadata", () => generateMetadata({ params })],
  ])(
    "shows the not found page when %s asks for an unknown adventure",
    async (_, render) => {
      await expect(render()).rejects.toThrow("NEXT_NOT_FOUND");
      expect(notFound).toHaveBeenCalled();
    },
  );
});
