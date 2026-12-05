import { ChapterDto } from "@lib/chapter/dtos/chapter.dto";

export class ActDto {
  id!: number;
  name!: string;
  chapters!: Array<ChapterDto>;
}
