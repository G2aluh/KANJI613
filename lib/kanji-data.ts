import rawData from "@/data/kanji_613-v2.json";
import type { KanjiDataset, KanjiItem, KanjiPage } from "@/types/kanji";

export const ONE_HOUR_MS = 60 * 60 * 1000;

export const kanjiData = rawData as KanjiDataset;

export const allKanjiPages: KanjiPage[] = kanjiData.pages;

export const allKanjiItems: (KanjiItem & { page: number })[] = kanjiData.pages.flatMap(
  (p) => p.items.map((item) => ({ ...item, page: p.page }))
);

export function getPageItems(pageNumber: number): KanjiItem[] {
  const found = allKanjiPages.find((p) => p.page === pageNumber);
  return found ? found.items : [];
}

export function formatRemainingTime(ms: number): string {
  if (ms <= 0) return "Siap review";
  const totalMinutes = Math.ceil(ms / 60000);
  if (totalMinutes >= 60) return "60m lagi";
  return `${totalMinutes}m lagi`;
}
