import { LocationDto } from "@lib/location/dtos/location.dto";
import { Location } from "@lib/location/location.entity";

export class LocationMapper {
  toLocationDto(rawLocation: Location): LocationDto {
    return {
      id: rawLocation.id,
      name: rawLocation.name,
      description: rawLocation.description,
      imageUrls: rawLocation.imageUrls,
    };
  }
}
