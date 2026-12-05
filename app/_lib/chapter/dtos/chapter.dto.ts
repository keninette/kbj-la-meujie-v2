import { LocationDto } from "@lib/location/dtos/location.dto";

export class ChapterDto {
  id!: number;
  name!: string;
  location!: LocationDto;
}
