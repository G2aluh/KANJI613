"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  ArrowRight,
  CheckCircle2,
  Circle,
  Clock,
  Infinity as InfinityIcon,
  Sparkles,
  Trophy,
  Volume2,
} from "lucide-react";
import { allKanjiPages, formatRemainingTime } from "@/lib/kanji-data";
import { speakJapanese } from "@/lib/speech";
import type { KanjiItem, ListFilter } from "@/types/kanji";

interface ListModeProps {
  items: KanjiItem[];
  pageNumber: number;
  isMemorized: (no: number) => boolean;
  isPermanent: (no: number) => boolean;
  isDueReview: (no: number) => boolean;
  getRemainingMs: (no: number) => number;
  onToggleMemorized: (no: number) => void;
  onGoToPage?: (page: number) => void;
}

export function ListMode({
  items,
  pageNumber,
  isMemorized,
  isPermanent,
  isDueReview,
  getRemainingMs,
  onToggleMemorized,
  onGoToPage,
}: ListModeProps) {
  const [filter, setFilter] = useState<ListFilter>("all");

  const counts = useMemo(() => {
    let memorized = 0;
    let unmemorized = 0;
    let permanent = 0;
    for (const item of items) {
      if (isMemorized(item.no)) memorized += 1;
      else unmemorized += 1;
      if (isPermanent(item.no)) permanent += 1;
    }
    return { all: items.length, unmemorized, memorized, permanent };
  }, [items, isMemorized, isPermanent]);

  const allMemorized = items.length > 0 && counts.memorized === items.length;
  const allPermanent = items.length > 0 && counts.permanent === items.length;
  const hasNextPage = pageNumber < allKanjiPages.length;

  const filteredItems = useMemo(() => {
    if (filter === "memorized") {
      return items.filter((item) => isMemorized(item.no));
    }
    if (filter === "unmemorized") {
      return items.filter((item) => !isMemorized(item.no));
    }
    return items;
  }, [items, filter, isMemorized]);

  const filters: { id: ListFilter; label: string; count: number; hint?: string }[] = [
    { id: "all", label: "Semua", count: counts.all },
    { id: "unmemorized", label: "Belum Hafal", count: counts.unmemorized },
    {
      id: "memorized",
      label: "Sudah Hafal",
      count: counts.memorized,
      hint: "muncul lagi 1 jam",
    },
  ];

  return (
    <div className="space-y-4">
      {/* Page Completed Banner */}
      {allMemorized && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className={`flex flex-col gap-3 rounded-2xl border bg-gradient-to-r to-zinc-900/60 p-4 sm:flex-row sm:items-center sm:justify-between ${
            allPermanent
              ? "border-sky-500/40 from-sky-950/40 via-sky-900/20"
              : "border-emerald-500/40 from-emerald-950/40 via-emerald-900/20"
          }`}
        >
          <div className="flex items-center gap-3">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${
                allPermanent
                  ? "bg-sky-500/15 text-sky-400 ring-sky-500/30"
                  : "bg-emerald-500/15 text-emerald-400 ring-emerald-500/30"
              }`}
            >
              <Trophy className="h-5 w-5" />
            </div>
            <div>
              <p
                className={`text-sm font-semibold ${
                  allPermanent ? "text-sky-200" : "text-emerald-200"
                }`}
              >
                {allPermanent
                  ? `Halaman ${pageNumber} Sudah Dihafal Permanen!`
                  : `Halaman ${pageNumber} Sudah Dihafal!`}
              </p>
              <p className="text-xs text-zinc-400">
                {allPermanent
                  ? `Seluruh ${items.length} kanji di halaman ini sudah hafal permanen.`
                  : `Semua ${items.length} kanji sudah ditandai hafal. Kanji sementara akan muncul lagi setelah 1 jam.`}
              </p>
            </div>
          </div>

          {hasNextPage && onGoToPage && (
            <button
              type="button"
              onClick={() => onGoToPage(pageNumber + 1)}
              className={`inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl px-4 text-xs font-semibold text-white transition-colors sm:text-sm ${
                allPermanent
                  ? "bg-sky-600 hover:bg-sky-500"
                  : "bg-emerald-600 hover:bg-emerald-500"
              }`}
            >
              <span>Halaman {pageNumber + 1}</span>
              <ArrowRight className="h-4 w-4" />
            </button>
          )}
        </motion.div>
      )}

      {/* Filter Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {filters.map((f) => {
            const active = filter === f.id;
            return (
              <button
                key={f.id}
                type="button"
                onClick={() => setFilter(f.id)}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-medium transition-colors sm:text-sm ${
                  active
                    ? f.id === "memorized"
                      ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-300"
                      : "border-indigo-500/50 bg-indigo-500/15 text-indigo-200"
                    : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                }`}
              >
                <span>{f.label}</span>
                {f.hint && (
                  <span className="hidden text-[11px] opacity-75 sm:inline">
                    ({f.hint})
                  </span>
                )}
                <span
                  className={`ml-0.5 rounded-md px-1.5 py-0.5 text-[11px] ${
                    active ? "bg-black/25 text-current" : "bg-zinc-800 text-zinc-400"
                  }`}
                >
                  {f.count}
                </span>
              </button>
            );
          })}
        </div>

        <p className="text-xs text-zinc-500">
          Halaman {pageNumber} • Kanji hafal akan muncul lagi setelah 1 jam untuk review.
        </p>
      </div>

      {/* Cards Grid */}
      {filteredItems.length === 0 ? (
        <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/40 px-6 py-14 text-center">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/20">
            <Sparkles className="h-5 w-5" />
          </div>
          <p className="mt-3 text-sm font-medium text-zinc-200">
            {filter === "unmemorized"
              ? "Hebat! Semua kanji di halaman ini sudah hafal."
              : "Belum ada kanji yang ditandai hafal di halaman ini."}
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            {filter === "unmemorized"
              ? "Kanji akan otomatis kembali ke sini setelah 1 jam untuk review ulang."
              : "Klik tombol 'Tandai Hafal' pada kartu kanji untuk mulai melacak progress."}
          </p>
          <button
            type="button"
            onClick={() => setFilter("all")}
            className="mt-4 rounded-xl border border-zinc-700 bg-zinc-800/80 px-4 py-2 text-xs font-medium text-zinc-200 transition-colors hover:bg-zinc-800"
          >
            Tampilkan semua
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item, idx) => {
            const memorized = isMemorized(item.no);
            const permanent = isPermanent(item.no);
            const due = isDueReview(item.no);
            const remaining = getRemainingMs(item.no);

            return (
              <motion.article
                key={item.no}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, delay: Math.min(idx * 0.015, 0.25) }}
                className={`group flex flex-col justify-between rounded-2xl border p-4 transition-all ${
                  permanent
                    ? "border-sky-500/35 bg-sky-500/[0.06]"
                    : memorized
                    ? "border-emerald-500/35 bg-emerald-500/[0.06]"
                    : due
                    ? "border-amber-500/35 bg-amber-500/[0.05]"
                    : "border-zinc-800 bg-[#18181b] hover:border-zinc-700"
                }`}
              >
                <div>
                  {/* Top row */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-zinc-800/90 px-2 py-0.5 text-[11px] font-medium text-zinc-400">
                        #{item.no}
                      </span>
                      {!memorized && due && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-amber-500/15 px-2 py-0.5 text-[11px] font-medium text-amber-300">
                          <Clock className="h-3 w-3" />
                          Review ulang
                        </span>
                      )}
                      {memorized && permanent && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-sky-500/20 px-2 py-0.5 text-[11px] font-medium text-sky-300">
                          <InfinityIcon className="h-3 w-3" />
                          Permanen
                        </span>
                      )}
                      {memorized && !permanent && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/15 px-2 py-0.5 text-[11px] font-medium text-emerald-300">
                          <Clock className="h-3 w-3" />
                          {formatRemainingTime(remaining)}
                        </span>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={() => speakJapanese(item.yomikata)}
                      className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-950/60 text-zinc-400 transition-colors hover:border-indigo-500/40 hover:bg-indigo-500/10 hover:text-indigo-300 active:scale-95"
                      title={`Putar pengucapan ${item.kanji} (${item.yomikata})`}
                      aria-label={`Putar pengucapan ${item.kanji} (${item.yomikata})`}
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>

                  {/* Kanji content */}
                  <div className="mt-3">
                    <h3 className="font-jp text-3xl font-semibold tracking-tight text-zinc-100 sm:text-4xl">
                      {item.kanji}
                    </h3>
                    <p className="font-jp mt-2 text-sm font-medium text-indigo-300">
                      {item.yomikata}
                    </p>
                    <p className="mt-1 text-sm text-zinc-300">{item.imi}</p>
                  </div>
                </div>

                {/* Footer action */}
                <div className="mt-4 border-t border-zinc-800/80 pt-3">
                  <button
                    type="button"
                    onClick={() => onToggleMemorized(item.no)}
                    className={`flex h-10 w-full items-center justify-center gap-2 rounded-xl text-xs font-medium transition-all active:scale-[0.98] sm:text-sm ${
                      permanent
                        ? "bg-sky-500/15 text-sky-300 ring-1 ring-sky-500/30 hover:bg-sky-500/25"
                        : memorized
                        ? "bg-emerald-500/15 text-emerald-300 ring-1 ring-emerald-500/30 hover:bg-emerald-500/25"
                        : "bg-zinc-800/90 text-zinc-200 hover:bg-indigo-500/20 hover:text-indigo-200 hover:ring-1 hover:ring-indigo-500/40"
                    }`}
                  >
                    {memorized ? (
                      <>
                        <CheckCircle2 className="h-4 w-4" />
                        {permanent ? "Hafal Permanen" : "Sudah Hafal"}
                      </>
                    ) : (
                      <>
                        <Circle className="h-4 w-4" />
                        {due ? "Hafal Lagi" : "Tandai Hafal"}
                      </>
                    )}
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </div>
  );
}
