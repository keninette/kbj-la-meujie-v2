import { ChapterDto } from "@lib/chapter/dtos/chapter.dto";

export class ActDto {
  id!: number;
  name!: string;
  description!: string | null;
  chapters!: Array<ChapterDto>;
}
