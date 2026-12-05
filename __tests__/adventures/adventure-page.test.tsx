import AdventurePage, { generateMetadata } from "@/app/adventures/[uuid]/page";
import { notFound } from "next/navigation";

jest.mock("@lib/registry", () => ({
  getAdventureService: () => ({ getOne: async () => undefined }),
}));

jest.mock("next/navigation", () => ({
  notFound: jest.fn(() => {
    throw new Error("NEXT_NOT_FOUND");
  }),
}));

describe("Adventure page", () => {
  const params = Promise.resolve({ uuid: "unknown-uuid" });

  it.each([
    ["the page", () => AdventurePage({ params })],
    ["its metadata", () => generateMetadata({ params })],
  ])(
    "shows the not found page when %s asks for an unknown adventure",
    async (_, render) => {
      await expect(render()).rejects.toThrow("NEXT_NOT_FOUND");
      expect(notFound).toHaveBeenCalled();
    },
  );
});
