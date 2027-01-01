"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  CheckCircle2,
  Circle,
  Clock,
  Infinity as InfinityIcon,
  Sparkles,
  Trophy,
  Volume2,
} from "lucide-react";
import { formatRemainingTime } from "@/lib/kanji-data";
import { speakJapanese } from "@/lib/speech";
import type { LevelConfig, ListFilter, NormalizedKanjiItem } from "@/types/kanji";

interface ListModeProps {
  level: LevelConfig;
  items: NormalizedKanjiItem[];
  pageNumber: number;
  isMemorized: (no: number) => boolean;
  isPermanent: (no: number) => boolean;
  isDueReview: (no: number) => boolean;
  getRemainingMs: (no: number) => number;
  onToggleMemorized: (no: number) => void;
  onGoToPage?: (page: number) => void;
  filter?: ListFilter;
  onFilterChange?: (filter: ListFilter) => void;
}

export function ListMode({
  level,
  items,
  pageNumber,
  isMemorized,
  isPermanent,
  isDueReview,
  getRemainingMs,
  onToggleMemorized,
  onGoToPage,
  filter: controlledFilter,
  onFilterChange,
}: ListModeProps) {
  const [internalFilter, setInternalFilter] = useState<ListFilter>("all");
  const filter = controlledFilter ?? internalFilter;
  const setFilter = (next: ListFilter) => {
    if (onFilterChange) onFilterChange(next);
    else setInternalFilter(next);
  };

  const counts = useMemo(() => {
    let memorized = 0;
    let unmemorized = 0;
    let permanent = 0;
    let due = 0;
    for (const item of items) {
      if (isMemorized(item.no)) memorized += 1;
      else unmemorized += 1;
      if (isPermanent(item.no)) permanent += 1;
      if (isDueReview(item.no)) due += 1;
    }
    return { all: items.length, unmemorized, memorized, permanent, due };
  }, [items, isMemorized, isPermanent, isDueReview]);

  const allMemorized = items.length > 0 && counts.memorized === items.length;
  const allPermanent = items.length > 0 && counts.permanent === items.length;
  const hasNextPage = pageNumber < level.totalPages;

  const filteredItems = useMemo(() => {
    if (filter === "review") {
      return items.filter((item) => isDueReview(item.no));
    }
    if (filter === "memorized") {
      return items.filter((item) => isMemorized(item.no));
    }
    if (filter === "unmemorized") {
      return items.filter((item) => !isMemorized(item.no));
    }
    return items;
  }, [items, filter, isMemorized, isDueReview]);

  const showReviewFilter = filter === "review" || counts.due > 0;

  const filters: { id: ListFilter; label: string; count: number; hint?: string }[] = [
    { id: "all", label: "Semua", count: counts.all },
    { id: "unmemorized", label: "Belum", count: counts.unmemorized },
    {
      id: "memorized",
      label: "Hafal",
      count: counts.memorized,
      hint: "muncul lagi 1 jam",
    },
    ...(showReviewFilter
      ? [{ id: "review" as const, label: "Review", count: counts.due }]
      : []),
  ];

  return (
    <div className="space-y-3 sm:space-y-4">
      {/* Page Completed Banner */}
      {allMemorized && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className={`flex flex-col gap-3 rounded-3xl border bg-[#181625] p-4 sm:flex-row sm:items-center sm:justify-between ${
            allPermanent
              ? "border-sky-400/15 shadow-[inset_3px_3px_8px_rgba(56,189,248,0.08),inset_-4px_-6px_12px_rgba(0,0,0,0.4),0_10px_24px_-8px_rgba(0,0,0,0.5)]"
              : "border-emerald-400/15 shadow-[inset_3px_3px_8px_rgba(52,211,153,0.08),inset_-4px_-6px_12px_rgba(0,0,0,0.4),0_10px_24px_-8px_rgba(0,0,0,0.5)]"
          }`}
        >
          <div className="flex items-center gap-3.5">
            <div
              className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full border bg-gradient-to-b shadow-[inset_2px_2px_5px_rgba(255,255,255,0.18),inset_-2px_-3px_6px_rgba(0,0,0,0.35),0_6px_12px_rgba(0,0,0,0.35)] ${
                allPermanent
                  ? "border-sky-400/20 from-sky-500/25 to-sky-900/40 text-sky-300"
                  : "border-emerald-400/20 from-emerald-500/25 to-emerald-900/40 text-emerald-300"
              }`}
            >
              <Trophy className="h-5 w-5 drop-shadow-[0_2px_4px_rgba(0,0,0,0.4)]" />
            </div>
            <div>
              <p
                className={`text-sm font-extrabold ${
                  allPermanent ? "text-sky-200" : "text-emerald-200"
                }`}
              >
                {`Halaman ${pageNumber} Sudah Dihafal!`}
              </p>
              <p className="text-xs text-[#9A94B0]">
                {allPermanent
                  ? `Seluruh ${items.length} kanji di halaman ini sudah hafal.`
                  : `Semua ${items.length} kanji sudah ditandai hafal. Kanji sementara akan muncul lagi setelah 1 jam.`}
              </p>
            </div>
          </div>

          {hasNextPage && onGoToPage && (
            <button
              type="button"
              onClick={() => onGoToPage(pageNumber + 1)}
              className={`inline-flex h-11 shrink-0 cursor-pointer items-center justify-center rounded-2xl bg-gradient-to-b px-5 text-xs font-extrabold text-white transition-all hover:-translate-y-0.5 active:translate-y-[3px] sm:text-sm ${
                allPermanent
                  ? "from-sky-400 to-sky-600 shadow-[inset_2px_3px_6px_rgba(255,255,255,0.3),inset_-2px_-3px_6px_rgba(0,0,0,0.22),0_4px_0_#0369a1,0_10px_18px_-4px_rgba(14,165,233,0.45)] active:shadow-[inset_2px_3px_6px_rgba(0,0,0,0.25),0_1px_0_#0369a1,0_4px_8px_rgba(0,0,0,0.3)]"
                  : "from-emerald-400 to-emerald-600 shadow-[inset_2px_3px_6px_rgba(255,255,255,0.3),inset_-2px_-3px_6px_rgba(0,0,0,0.22),0_4px_0_#047857,0_10px_18px_-4px_rgba(16,185,129,0.45)] active:shadow-[inset_2px_3px_6px_rgba(0,0,0,0.25),0_1px_0_#047857,0_4px_8px_rgba(0,0,0,0.3)]"
              }`}
            >
              Halaman {pageNumber + 1}
            </button>
          )}
        </motion.div>
      )}

      {/* Filter Bar */}
      <div
        className={`grid gap-2 sm:flex sm:flex-wrap sm:items-center ${
          showReviewFilter ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"
        }`}
      >
        {filters.map((f) => {
          const active = filter === f.id;
          const isReview = f.id === "review";
          return (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilter(f.id)}
              className={`clay-pressable inline-flex min-h-[40px] items-center justify-center gap-1 rounded-full px-2.5 py-1.5 text-xs font-bold transition-colors sm:px-3.5 sm:py-2 sm:text-sm ${
                active
                  ? isReview
                    ? "border border-amber-400/50 bg-amber-500/20 text-amber-200"
                    : "text-white"
                  : isReview
                  ? "border border-amber-400/25 bg-amber-500/10 text-amber-300"
                  : "clay-elevated text-[#9A94B0]"
              }`}
              style={
                active && !isReview
                  ? {
                      background: level.accentBarStyle,
                      boxShadow:
                        "inset 1px 1px 2px rgba(255,255,255,0.22), 0 4px 10px rgba(0,0,0,0.3)",
                    }
                  : undefined
              }
            >
              <span className="truncate">{f.label}</span>
              {f.hint && (
                <span className="hidden text-[11px] opacity-80 sm:inline">
                  ({f.hint})
                </span>
              )}
              <span
                className={`rounded-full px-1.5 py-0.5 text-[10px] sm:ml-0.5 sm:px-2 sm:text-[11px] ${
                  active
                    ? "bg-black/25 text-current"
                    : "bg-black/30 text-[#9A94B0]"
                }`}
              >
                {f.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Cards Grid */}
      {filteredItems.length === 0 ? (
        <div className="clay-surface flex flex-col items-center justify-center rounded-[28px] px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 ring-1 ring-emerald-500/25">
            <Sparkles className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-bold text-[#F4F2FA]">
            {filter === "review"
              ? "Tidak ada kanji yang perlu di-review ulang di halaman ini."
              : filter === "unmemorized"
              ? "Hebat! Semua kanji di halaman ini sudah hafal."
              : "Belum ada kanji yang ditandai hafal di halaman ini."}
          </p>
          <p className="mt-1 text-xs text-[#9A94B0]">
            {filter === "review"
              ? "Semua kanji review di halaman ini sudah selesai ditandai hafal."
              : filter === "unmemorized"
              ? "Kanji sementara akan otomatis kembali ke sini setelah 1 jam untuk review ulang."
              : "Klik tombol 'Tandai Hafal' pada kartu kanji untuk mulai melacak progress."}
          </p>
          <button
            type="button"
            onClick={() => setFilter("all")}
            className="clay-elevated clay-pressable mt-4 h-10 rounded-full px-5 text-xs font-bold text-[#F4F2FA]"
          >
            Tampilkan semua
          </button>
        </div>
      ) : (
        <div
          className={`grid grid-cols-1 gap-4 sm:grid-cols-2 ${
            level.id === "n5" ? "lg:grid-cols-2" : "lg:grid-cols-3"
          }`}
        >
          {filteredItems.map((item) => {
            const memorized = isMemorized(item.no);
            const permanent = isPermanent(item.no);
            const due = isDueReview(item.no);
            const remaining = getRemainingMs(item.no);

            return (
              <article
                key={item.no}
                className={`clay-surface group flex flex-col justify-between rounded-[28px] p-5 ${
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
                  {/* Top row */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="clay-inset rounded-full px-2.5 py-0.5 text-[11px] font-bold text-[#9A94B0]">
                        #{item.no}
                      </span>
                      {!memorized && due && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                          <Clock className="h-3 w-3" />
                          Review ulang
                        </span>
                      )}
                      {memorized && permanent && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/20 px-2.5 py-0.5 text-[11px] font-bold text-sky-300">
                          <InfinityIcon className="h-3 w-3" />
                          Hafal
                        </span>
                      )}
                      {memorized && !permanent && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                          <Clock className="h-3 w-3" />
                          {formatRemainingTime(remaining)}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => speakJapanese(item.primaryReading)}
                      className="clay-elevated clay-pressable flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-[#9A94B0]"
                      title={`Putar pengucapan ${item.kanji} (${item.primaryReading})`}
                      aria-label={`Putar pengucapan ${item.kanji} (${item.primaryReading})`}
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Kanji content */}
                  <div className="mt-3">
                    <h3 className="font-jp text-4xl font-bold tracking-tight text-[#F4F2FA]">
                      {item.kanji}
                    </h3>

                    {/* JFT reading */}
                    {item.yomikata && (
                      <p
                        className={`font-jp mt-2 text-sm font-bold ${level.accentTextClass}`}
                      >
                        {item.yomikata}
                      </p>
                    )}

                    {/* Meaning */}
                    <p className="mt-1.5 text-sm font-semibold leading-snug text-[#F4F2FA]/90">
                      {item.meaning}
                    </p>

                    {/* N5 / N4 Onyomi & Kunyomi pills */}
                    {(item.onyomi?.length || item.kunyomi?.length) && (
                      <div className="mt-3 space-y-2">
                        {item.onyomi && item.onyomi.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#9A94B0]">
                              On
                            </span>
                            {item.onyomi.map((r) => (
                              <span
                                key={r}
                                className="font-jp rounded-full bg-white/[0.06] px-2.5 py-0.5 text-xs font-medium text-[#F4F2FA]"
                              >
                                {r}
                              </span>
                            ))}
                          </div>
                        )}

                        {item.kunyomi && item.kunyomi.length > 0 && (
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#9A94B0]">
                              Kun
                            </span>
                            {item.kunyomi.map((r) => (
                              <span
                                key={r}
                                className={`font-jp rounded-full px-2.5 py-0.5 text-xs font-medium ${level.accentSoftClass} ${level.accentTextClass}`}
                              >
                                {r}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* N5 example kosakata */}
                    {item.kosakata && item.kosakata.length > 0 && (
                      <div className="clay-inset mt-3.5 space-y-1.5 rounded-[18px] p-3">
                        <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#9A94B0]">
                          Contoh Kosakata
                        </p>
                        {item.kosakata.map((k, kIdx) => (
                          <div
                            key={`${k.word}-${kIdx}`}
                            className="flex items-center justify-between gap-2 text-xs"
                          >
                            <div className="min-w-0">
                              <span className="font-jp font-bold text-[#F4F2FA]">
                                {k.word}
                              </span>
                              <span className="font-jp ml-1.5 text-[#92D1B4]">
                                ({k.reading})
                              </span>
                              <span className="ml-1.5 text-[#9A94B0]">
                                — {k.meaning}
                              </span>
                            </div>
                            <button
                              type="button"
                              onClick={() => speakJapanese(k.reading)}
                              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-white/[0.06] text-[#9A94B0] transition-colors"
                              aria-label={`Putar audio ${k.word} (${k.reading})`}
                            >
                              <Volume2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Footer action */}
                <div className="mt-4 pt-2">
                  <button
                    type="button"
                    onClick={() => onToggleMemorized(item.no)}
                    className={`clay-pressable flex h-11 w-full items-center justify-center gap-2 rounded-[18px] text-xs font-extrabold transition-all sm:text-sm ${
                      permanent
                        ? "border border-sky-500/40 bg-sky-500/15 text-sky-300"
                        : memorized
                        ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                        : "clay-elevated text-[#F4F2FA]"
                    }`}
                  >
                    {memorized ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        {permanent ? "Hafal" : "Sudah Hafal"}
                      </>
                    ) : (
                      <>
                        <Circle className="h-4 w-4" />
                        {due ? "Hafal Lagi" : "Tandai Hafal"}
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
