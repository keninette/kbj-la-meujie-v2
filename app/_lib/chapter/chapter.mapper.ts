import { ChapterDto } from "@lib/chapter/dtos/chapter.dto";
import { ChapterWithLocation } from "@lib/database/relations";
import { LocationMapper } from "@lib/location/location.mapper";

export class ChapterMapper {
  private locationMapper = new LocationMapper();

  toChapterDto(rawChapter: ChapterWithLocation): ChapterDto {
    return {
      id: rawChapter.id,
      name: rawChapter.name,
      location: this.locationMapper.toLocationDto(rawChapter.location),
    };
  }
}
