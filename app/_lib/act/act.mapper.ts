import { ActDto } from "@lib/act/dtos/act.dto";
import { ChapterMapper } from "@lib/chapter/chapter.mapper";
import { ActWithChapters } from "@lib/database/relations";

export class ActMapper {
  private chapterMapper = new ChapterMapper();

  toActDto(rawAct: ActWithChapters): ActDto {
    return {
      id: rawAct.id,
      name: rawAct.name,
      description: rawAct.description,
      chapters: rawAct.chapters.map((rawChapter) =>
        this.chapterMapper.toChapterDto(rawChapter),
      ),
    };
  }
}
