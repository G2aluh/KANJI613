export interface KanjiItem {
  no: number;
  kanji: string;
  yomikata: string;
  imi: string;
}

export interface KanjiPage {
  page: number;
  items: KanjiItem[];
}

export interface KanjiDataset {
  total_items: number;
  per_page: number;
  total_pages: number;
  pages: KanjiPage[];
}

export type StudyMode = "list" | "flashcard" | "quiz";
export type ListFilter = "all" | "unmemorized" | "memorized";
export type QuizType = "imi" | "yomikata";

/** Maps kanji `no` -> timestamp (ms) when marked as memorized. */
export type MemorizedMap = Record<number, number>;
