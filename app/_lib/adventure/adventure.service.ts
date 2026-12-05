import "server-only";

import { cache } from "react";
import { AdventureRepository } from "@/app/_lib/adventure/adventure.repository";
import { AdventureMapper } from "@/app/_lib/adventure/adventure.mapper";
import { UniverseMapper } from "@lib/universe/universe.mapper";
import { ActMapper } from "@lib/act/act.mapper";

export class AdventureService {
  private repository: AdventureRepository;
  private mapper: AdventureMapper;
  private universeMapper: UniverseMapper;
  private actMapper: ActMapper;

  constructor(repository: AdventureRepository) {
    this.repository = repository;
    this.mapper = new AdventureMapper();
    this.universeMapper = new UniverseMapper();
    this.actMapper = new ActMapper();
  }

  getAll = cache(async () => {
    const adventures = await this.repository.getAll();

    return this.mapper.toAdventureListDtos(adventures, this.universeMapper);
  });

  getOne = cache(async (uuid: string) => {
    const adventure = await this.repository.getOne(uuid);

    return (
      adventure &&
      this.mapper.toAdventureDto(adventure, this.universeMapper, this.actMapper)
    );
  });
}
