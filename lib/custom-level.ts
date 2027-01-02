import type { CustomKanjiItem, LevelConfig, NormalizedKanjiItem } from "@/types/kanji";

export const CUSTOM_STORAGE_KEY = "shikashi_custom_kanji";

export const CUSTOM_ACCENT = {
  hex: "#5B9BD5",
  shadedHex: "#3B6D9A",
  barStyle: "linear-gradient(90deg, #3B6D9A 0%, #5B9BD5 100%)",
};

export function normalizeCustomItems(items: CustomKanjiItem[]): NormalizedKanjiItem[] {
  return items.map((item, idx) => ({
    no: idx + 1,
    page: 1,
    kanji: item.kanji,
    meaning: item.imi,
    primaryReading: item.yomikata,
    yomikata: item.yomikata,
  }));
}

export function buildCustomLevelConfig(items: CustomKanjiItem[]): LevelConfig {
  const normalized = normalizeCustomItems(items);
  return {
    id: "custom",
    href: "/custom",
    shortLabel: "Kustom",
    title: "Kanji Kustom",
    subtitle: "Personal Deck",
    description:
      "Tambahkan, edit, dan pelajari daftar kanji buatanmu sendiri.",
    storageKey: CUSTOM_STORAGE_KEY,
    totalItems: normalized.length,
    totalPages: 1,
    perPage: Math.max(normalized.length, 1),
    accentHex: CUSTOM_ACCENT.hex,
    accentShadedHex: CUSTOM_ACCENT.shadedHex,
    accentSoftClass: "bg-[#5B9BD5]/15",
    accentTextClass: "text-[#8CC0EC]",
    accentBorderClass: "border-[#5B9BD5]/45",
    accentRingClass: "ring-[#5B9BD5]/35",
    accentGlowClass: "shadow-[#5B9BD5]/20",
    accentBarStyle: CUSTOM_ACCENT.barStyle,
    pages: [{ page: 1, items: normalized }],
    allItems: normalized,
  };
}
