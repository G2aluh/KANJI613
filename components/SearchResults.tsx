"use client";

import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  Infinity as InfinityIcon,
  Volume2,
  X,
} from "lucide-react";
import { formatRemainingTime } from "@/lib/kanji-data";
import { speakJapanese } from "@/lib/speech";
import type { LevelConfig, NormalizedKanjiItem } from "@/types/kanji";

interface SearchResultsProps {
  level: LevelConfig;
  query: string;
  results: NormalizedKanjiItem[];
  onClear: () => void;
  onJumpToPage: (page: number) => void;
  isMemorized: (no: number) => boolean;
  isPermanent: (no: number) => boolean;
  isDueReview: (no: number) => boolean;
  getRemainingMs: (no: number) => number;
  onToggleMemorized: (no: number) => void;
}

export function SearchResults({
  level,
  query,
  results,
  onClear,
  onJumpToPage,
  isMemorized,
  isPermanent,
  isDueReview,
  getRemainingMs,
  onToggleMemorized,
}: SearchResultsProps) {
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-extrabold text-[#F4F2FA]">
            Hasil pencarian di {level.title} untuk{" "}
            <span className={level.accentTextClass}>&ldquo;{query}&rdquo;</span>
          </h2>
          <p className="text-xs font-medium text-[#9A94B0]">
            Ditemukan {results.length} kanji dari seluruh halaman
          </p>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="clay-elevated clay-pressable inline-flex h-10 items-center gap-1.5 rounded-full px-4 text-xs font-bold text-[#F4F2FA]"
        >
          <X className="h-3.5 w-3.5" />
          Tutup pencarian
        </button>
      </div>

      {results.length === 0 ? (
        <div className="clay-surface rounded-[28px] px-6 py-12 text-center">
          <p className="text-sm font-bold text-[#F4F2FA]">
            Tidak ada kanji yang cocok.
          </p>
          <p className="mt-1 text-xs text-[#9A94B0]">
            Coba cari dengan huruf kanji, bacaan (hiragana/katakana), arti, atau nomor.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((item) => {
            const memorized = isMemorized(item.no);
            const permanent = isPermanent(item.no);
            const due = isDueReview(item.no);
            const remaining = getRemainingMs(item.no);

            return (
              <div
                key={item.no}
                className={`clay-surface flex flex-col justify-between rounded-[26px] p-5 ${
                  permanent
                    ? "border border-sky-500/40"
                    : memorized
                    ? "border border-emerald-500/40"
                    : due
                    ? "border border-amber-500/40"
                    : ""
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="clay-inset rounded-full px-2.5 py-0.5 text-[11px] font-bold text-[#9A94B0]">
                        #{item.no}
                      </span>
                      <button
                        type="button"
                        onClick={() => onJumpToPage(item.page)}
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-bold transition-opacity ${level.accentSoftClass} ${level.accentTextClass}`}
                      >
                        Hal. {item.page}
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakJapanese(item.primaryReading)}
                      className="clay-elevated clay-pressable flex h-9 w-9 items-center justify-center rounded-2xl text-[#9A94B0]"
                      aria-label={`Putar audio ${item.kanji} (${item.primaryReading})`}
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="font-jp mt-3 text-3xl font-bold tracking-tight text-[#F4F2FA]">
                    {item.kanji}
                  </p>
                  <p className={`font-jp mt-1.5 text-sm font-bold ${level.accentTextClass}`}>
                    {item.primaryReading}
                  </p>
                  <p className="mt-1 text-sm text-[#F4F2FA]/90">{item.meaning}</p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 pt-3">
                  <button
                    type="button"
                    onClick={() => onToggleMemorized(item.no)}
                    className={`clay-pressable inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-bold ${
                      permanent
                        ? "bg-sky-500/15 text-sky-300"
                        : memorized
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "clay-elevated text-[#F4F2FA]"
                    }`}
                  >
                    {memorized ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {permanent ? "Hafal Permanen" : "Sudah Hafal"}
                      </>
                    ) : (
                      <>
                        <Circle className="h-3.5 w-3.5" />
                        {due ? "Hafal Lagi" : "Tandai Hafal"}
                      </>
                    )}
                  </button>

                  {memorized && permanent && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-sky-400">
                      <InfinityIcon className="h-3 w-3" />
                      Permanen
                    </span>
                  )}
                  {memorized && !permanent && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-400">
                      <Clock className="h-3 w-3" />
                      {formatRemainingTime(remaining)}
                    </span>
                  )}
                  {!memorized && due && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-amber-400">
                      <Clock className="h-3 w-3" />
                      Review ulang
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
