import { getAdventureService } from "@lib/registry";
import type { Metadata } from "next";
import { notFound } from "next/navigation";

type AdventurePageParams = Promise<{ uuid: string }>;

/** The adventure of an `/adventures/[uuid]` page, else the not found page */
export const loadAdventure = async (params: AdventurePageParams) => {
  const { uuid } = await params;
  const adventure = await getAdventureService().getOne(uuid);

  if (!adventure) {
    notFound();
  }

  return adventure;
};

export const generateAdventureMetadata = async ({
  params,
}: {
  params: AdventurePageParams;
}): Promise<Metadata> => ({ title: (await loadAdventure(params)).name });
