import { AdventureMapper } from "@lib/adventure/adventure.mapper";
import { AdventureWithActs } from "@lib/database/relations";

const rawAdventure: AdventureWithActs = {
  id: 1,
  name: "Baldur's Gate 3",
  uuid: "adventure-uuid",
  universe: { code: "DND", name: "Donjons & Dragons", icon: "dnd.png" },
  acts: [
    {
      id: 1,
      name: "Acte 1",
      description: "Les héros s'échappent du nautiloïde.",
      adventureId: 1,
      chapters: [
        {
          id: 1,
          name: "Camp de Gobelins",
          actId: 1,
          locationId: 1,
          location: {
            id: 1,
            name: "Camp de Gobelins",
            description: "Au-delà du ravin.",
            imageUrls: ["https://example.com/camp.jpg"],
          },
        },
        {
          id: 2,
          name: "Bosquet d'Émeraude",
          actId: 1,
          locationId: 2,
          location: {
            id: 2,
            name: "Bosquet d'Émeraude",
            description: null,
            imageUrls: null,
          },
        },
      ],
    },
    {
      id: 2,
      name: "Acte 2",
      description: null,
      adventureId: 1,
      chapters: [],
    },
  ],
};

describe("Map an adventure to its DTO", () => {
  it("nests the acts, their chapters and their location, without the foreign keys", () => {
    expect(new AdventureMapper().toAdventureDto(rawAdventure)).toEqual({
      id: 1,
      name: "Baldur's Gate 3",
      uuid: "adventure-uuid",
      universe: { code: "DND", name: "Donjons & Dragons", icon: "dnd.png" },
      acts: [
        {
          id: 1,
          name: "Acte 1",
          description: "Les héros s'échappent du nautiloïde.",
          chapters: [
            {
              id: 1,
              name: "Camp de Gobelins",
              location: {
                id: 1,
                name: "Camp de Gobelins",
                description: "Au-delà du ravin.",
                imageUrls: ["https://example.com/camp.jpg"],
              },
            },
            {
              id: 2,
              name: "Bosquet d'Émeraude",
              location: {
                id: 2,
                name: "Bosquet d'Émeraude",
                description: null,
                imageUrls: null,
              },
            },
          ],
        },
        { id: 2, name: "Acte 2", description: null, chapters: [] },
      ],
    });
  });
});
