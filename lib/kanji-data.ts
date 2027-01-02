import rawJft from "@/data/kanji_613-v2.json";
import rawN4 from "@/data/kanji_n4.json";
import rawN5 from "@/data/kanji_n5_satuan.json";
import type {
  BuiltInLevelId,
  JftKanjiItem,
  KanjiDataset,
  LevelConfig,
  N4KanjiItem,
  N5KanjiItem,
  NormalizedKanjiItem,
} from "@/types/kanji";

export const ONE_HOUR_MS = 60 * 60 * 1000;

function pickPrimaryReading(
  kunyomi?: string[],
  onyomi?: string[],
  fallback?: string
): string {
  const firstKun = kunyomi?.find((r) => r.trim().length > 0);
  if (firstKun) return firstKun;
  const firstOn = onyomi?.find((r) => r.trim().length > 0);
  if (firstOn) return firstOn;
  return fallback ?? "";
}

const jftRaw = rawJft as KanjiDataset<JftKanjiItem>;
const jftPages = jftRaw.pages.map((p) => ({
  page: p.page,
  items: p.items.map<NormalizedKanjiItem>((item) => ({
    no: item.no,
    page: p.page,
    kanji: item.kanji,
    meaning: item.imi,
    primaryReading: item.yomikata,
    yomikata: item.yomikata,
  })),
}));

const n5Raw = rawN5 as KanjiDataset<N5KanjiItem>;
const n5Pages = n5Raw.pages.map((p) => ({
  page: p.page,
  items: p.items.map<NormalizedKanjiItem>((item) => ({
    no: item.no,
    page: p.page,
    kanji: item.kanji,
    meaning: item.arti,
    primaryReading: pickPrimaryReading(
      item.kunyomi,
      item.onyomi,
      item.kosakata?.[0]?.reading
    ),
    onyomi: item.onyomi,
    kunyomi: item.kunyomi,
    kosakata: item.kosakata,
  })),
}));

const n4Raw = rawN4 as KanjiDataset<N4KanjiItem>;
const n4Pages = n4Raw.pages.map((p) => ({
  page: p.page,
  items: p.items.map<NormalizedKanjiItem>((item) => ({
    no: item.no,
    page: p.page,
    kanji: item.kanji,
    meaning: item.arti,
    primaryReading: pickPrimaryReading(item.kunyomi, item.onyomi),
    onyomi: item.onyomi,
    kunyomi: item.kunyomi,
  })),
}));

export const LEVELS: Record<BuiltInLevelId, LevelConfig> = {
  jft: {
    id: "jft",
    href: "/jft",
    shortLabel: "JFT",
    title: "JFT 613",
    subtitle: "JFT-Basic Kosakata & Kanji",
    description:
      "613 kosakata & kanji penting untuk persiapan ujian JFT-Basic dalam 21 halaman.",
    storageKey: "shikashi_progress_jft",
    legacyStorageKey: "kanji-613-progress-v2",
    totalItems: jftRaw.total_items,
    totalPages: jftRaw.total_pages,
    perPage: jftRaw.per_page,
    accentHex: "#7C63C9",
    accentShadedHex: "#523B96",
    accentSoftClass: "bg-[#7C63C9]/15",
    accentTextClass: "text-[#B8A6F0]",
    accentBorderClass: "border-[#7C63C9]/45",
    accentRingClass: "ring-[#7C63C9]/35",
    accentGlowClass: "shadow-[#7C63C9]/20",
    accentBarStyle: "linear-gradient(90deg, #523B96 0%, #7C63C9 100%)",
    pages: jftPages,
    allItems: jftPages.flatMap((p) => p.items),
  },
  n5: {
    id: "n5",
    href: "/n5",
    shortLabel: "N5",
    title: "JLPT N5",
    subtitle: "Kanji Dasar & Kosakata",
    description:
      "102 kanji dasar JLPT N5 lengkap dengan onyomi, kunyomi, dan contoh kosakata.",
    storageKey: "shikashi_progress_n5",
    totalItems: n5Raw.total_items,
    totalPages: n5Raw.total_pages,
    perPage: n5Raw.per_page,
    accentHex: "#5E9E82",
    accentShadedHex: "#3B6D57",
    accentSoftClass: "bg-[#5E9E82]/15",
    accentTextClass: "text-[#92D1B4]",
    accentBorderClass: "border-[#5E9E82]/45",
    accentRingClass: "ring-[#5E9E82]/35",
    accentGlowClass: "shadow-[#5E9E82]/20",
    accentBarStyle: "linear-gradient(90deg, #3B6D57 0%, #5E9E82 100%)",
    pages: n5Pages,
    allItems: n5Pages.flatMap((p) => p.items),
  },
  n4: {
    id: "n4",
    href: "/n4",
    shortLabel: "N4",
    title: "JLPT N4",
    subtitle: "Kanji Menengah Awal",
    description:
      "166 kanji JLPT N4 lengkap dengan bacaan onyomi & kunyomi dalam 17 halaman.",
    storageKey: "shikashi_progress_n4",
    totalItems: n4Raw.total_items,
    totalPages: n4Raw.total_pages,
    perPage: n4Raw.per_page,
    accentHex: "#D48772",
    accentShadedHex: "#9E5947",
    accentSoftClass: "bg-[#D48772]/15",
    accentTextClass: "text-[#F0B4A2]",
    accentBorderClass: "border-[#D48772]/45",
    accentRingClass: "ring-[#D48772]/35",
    accentGlowClass: "shadow-[#D48772]/20",
    accentBarStyle: "linear-gradient(90deg, #9E5947 0%, #D48772 100%)",
    pages: n4Pages,
    allItems: n4Pages.flatMap((p) => p.items),
  },
};

export const LEVEL_ORDER: BuiltInLevelId[] = ["jft", "n5", "n4"];

export const TOTAL_ALL_KANJI = LEVEL_ORDER.reduce(
  (sum, id) => sum + LEVELS[id].totalItems,
  0
);

export function getLevelConfig(levelId: BuiltInLevelId): LevelConfig {
  return LEVELS[levelId];
}

export function getLevelPageItems(
  levelId: BuiltInLevelId,
  pageNumber: number
): NormalizedKanjiItem[] {
  const found = LEVELS[levelId].pages.find((p) => p.page === pageNumber);
  return found ? found.items : [];
}

export function formatRemainingTime(ms: number): string {
  if (ms <= 0) return "Siap review";
  if (ms < 60_000) {
    const secs = Math.max(1, Math.ceil(ms / 1000));
    return `${secs}d lagi`;
  }
  const totalMinutes = Math.ceil(ms / 60_000);
  if (totalMinutes >= 60) return "60m lagi";
  return `${totalMinutes}m lagi`;
}

export function getShortMeaning(meaning: string): string {
  const first = meaning.split(",")[0]?.trim();
  return first || meaning;
}
