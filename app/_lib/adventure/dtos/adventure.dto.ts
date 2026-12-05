import { ActDto } from "@lib/act/dtos/act.dto";
import { UniverseDto } from "@lib/universe/dtos/universe.dto";

export class AdventureDto {
  id!: number;
  name!: string;
  uuid!: string;
  universe!: UniverseDto | null;
  acts!: Array<ActDto>;
}
