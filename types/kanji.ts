export type BuiltInLevelId = "jft" | "n5" | "n4";
export type LevelId = BuiltInLevelId | "custom";

export interface JftKanjiItem {
  no: number;
  kanji: string;
  yomikata: string;
  imi: string;
}

export interface KosakataItem {
  word: string;
  reading: string;
  meaning: string;
}

export interface N5KanjiItem {
  no: number;
  kanji: string;
  arti: string;
  onyomi: string[];
  kunyomi: string[];
  kosakata: KosakataItem[];
}

export interface N4KanjiItem {
  no: number;
  kanji: string;
  arti: string;
  onyomi: string[];
  kunyomi: string[];
}

export interface KanjiDataset<T> {
  total_items: number;
  per_page: number;
  total_pages: number;
  pages: {
    page: number;
    items: T[];
  }[];
}

/** Normalized item used across List, Flashcard, Quiz, and Search modes. */
export interface NormalizedKanjiItem {
  no: number;
  page: number;
  kanji: string;
  /** Short primary meaning used in Quiz and cards. */
  meaning: string;
  /** Primary reading spoken by TTS and used in Quiz ("tebak bacaan"). */
  primaryReading: string;
  /** JFT-specific reading field. */
  yomikata?: string;
  /** N5/N4 readings. */
  onyomi?: string[];
  kunyomi?: string[];
  /** N5 example vocabulary list. */
  kosakata?: KosakataItem[];
}

export interface LevelConfig {
  id: LevelId;
  href: `/${LevelId}`;
  shortLabel: string;
  title: string;
  subtitle: string;
  description: string;
  storageKey: string;
  legacyStorageKey?: string;
  totalItems: number;
  totalPages: number;
  perPage: number;
  accentHex: string;
  accentShadedHex: string;
  accentSoftClass: string;
  accentTextClass: string;
  accentBorderClass: string;
  accentRingClass: string;
  accentGlowClass: string;
  accentBarStyle: string;
  pages: {
    page: number;
    items: NormalizedKanjiItem[];
  }[];
  allItems: NormalizedKanjiItem[];
}

export type StudyMode = "list" | "flashcard" | "quiz";
export type ListFilter = "all" | "unmemorized" | "memorized" | "review";
export type QuizType = "imi" | "yomikata";

export interface KanjiProgressEntry {
  /** Timestamp (ms) when marked as memorized or scheduled for review. */
  at: number;
  /** Optional timestamp (ms) when the item should reappear for review. */
  reviewAt?: number;
  /** True when permanently marked as memorized ("Hafal"). */
  permanent?: boolean;
}

/** Maps kanji `no` -> progress entry (timestamp + optional permanent flag). */
export type MemorizedMap = Record<number, KanjiProgressEntry>;

export type CustomKanjiStatus = "unlearned" | "mastered";

export interface CustomKanjiItem {
  id: string;
  kanji: string;
  yomikata: string;
  imi: string;
  note?: string;
  status: CustomKanjiStatus;
  reviewAt?: number;
  createdAt: number;
}
