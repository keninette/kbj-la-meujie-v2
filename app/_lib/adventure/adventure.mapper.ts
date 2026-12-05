import { Adventure } from "@/app/_lib/adventure/adventure.entity";
import { AdventureWithActs } from "@lib/database/relations";
import { AdventureListDto } from "@lib/adventure/dtos/adventure-list.dto";
import { UniverseMapper } from "@lib/universe/universe.mapper";
import { AdventureDto } from "@lib/adventure/dtos/adventure.dto";
import { ActMapper } from "@lib/act/act.mapper";

export class AdventureMapper {
  toAdventureListDto(
    rawAdventure: Adventure,
    universeMapper: UniverseMapper,
  ): AdventureListDto {
    return {
      name: rawAdventure.name,
      uuid: rawAdventure.uuid,
      universe:
        rawAdventure.universe &&
        universeMapper.toUniverseDto(rawAdventure.universe),
    };
  }

  toAdventureDto(
    rawAdventure: AdventureWithActs,
    universeMapper: UniverseMapper,
    actMapper: ActMapper,
  ): AdventureDto {
    return {
      id: rawAdventure.id,
      name: rawAdventure.name,
      uuid: rawAdventure.uuid,
      universe:
        rawAdventure.universe &&
        universeMapper.toUniverseDto(rawAdventure.universe),
      acts: rawAdventure.acts.map((rawAct) => actMapper.toActDto(rawAct)),
    };
  }

  toAdventureListDtos(
    rawAdventures: Adventure[],
    universeMapper: UniverseMapper,
  ): AdventureListDto[] {
    return rawAdventures.map((rawAdventure) =>
      this.toAdventureListDto(rawAdventure, universeMapper),
    );
  }
}
