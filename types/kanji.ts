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

export interface KanjiProgressEntry {
  /** Timestamp (ms) when marked as memorized. */
  at: number;
  /** True once the user confirms memorized again after the 1-hour review. */
  permanent?: boolean;
}

/** Maps kanji `no` -> progress entry (timestamp + optional permanent flag). */
export type MemorizedMap = Record<number, KanjiProgressEntry>;
