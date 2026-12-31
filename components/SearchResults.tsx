"use client";

import { ArrowRight, CheckCircle2, Circle, Clock, Infinity as InfinityIcon, Volume2, X } from "lucide-react";
import { formatRemainingTime } from "@/lib/kanji-data";
import { speakJapanese } from "@/lib/speech";
import type { KanjiItem } from "@/types/kanji";

interface SearchResultItem extends KanjiItem {
  page: number;
}

interface SearchResultsProps {
  query: string;
  results: SearchResultItem[];
  onClear: () => void;
  onJumpToPage: (page: number) => void;
  isMemorized: (no: number) => boolean;
  isPermanent: (no: number) => boolean;
  isDueReview: (no: number) => boolean;
  getRemainingMs: (no: number) => number;
  onToggleMemorized: (no: number) => void;
}

export function SearchResults({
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
          <h2 className="text-base font-semibold text-zinc-100">
            Hasil pencarian untuk{" "}
            <span className="text-indigo-400">&ldquo;{query}&rdquo;</span>
          </h2>
          <p className="text-xs text-zinc-400">
            Ditemukan {results.length} kanji dari seluruh halaman
          </p>
        </div>
        <button
          type="button"
          onClick={onClear}
          className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-3 py-2 text-xs font-medium text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-800"
        >
          <X className="h-3.5 w-3.5" />
          Tutup pencarian
        </button>
      </div>

      {results.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/40 px-6 py-12 text-center">
          <p className="text-sm font-medium text-zinc-300">
            Tidak ada kanji yang cocok.
          </p>
          <p className="mt-1 text-xs text-zinc-500">
            Coba cari dengan huruf kanji, cara baca (hiragana), arti bahasa Indonesia, atau nomor.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {results.map((item) => {
            const memorized = isMemorized(item.no);
            const permanent = isPermanent(item.no);
            const due = isDueReview(item.no);
            const remaining = getRemainingMs(item.no);

            return (
              <div
                key={item.no}
                className={`flex flex-col justify-between rounded-2xl border p-4 transition-colors ${
                  permanent
                    ? "border-sky-500/35 bg-sky-500/[0.06]"
                    : memorized
                    ? "border-emerald-500/35 bg-emerald-500/[0.06]"
                    : due
                    ? "border-amber-500/35 bg-amber-500/[0.05]"
                    : "border-zinc-800 bg-zinc-900/90"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="rounded-md bg-zinc-800 px-2 py-0.5 text-[11px] font-medium text-zinc-400">
                        #{item.no}
                      </span>
                      <button
                        type="button"
                        onClick={() => onJumpToPage(item.page)}
                        className="inline-flex items-center gap-1 rounded-md bg-indigo-500/10 px-2 py-0.5 text-[11px] font-medium text-indigo-300 transition-colors hover:bg-indigo-500/20"
                      >
                        Hal. {item.page}
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => speakJapanese(item.yomikata)}
                      className="flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-950/60 text-zinc-400 transition-colors hover:border-indigo-500/40 hover:text-indigo-300"
                      aria-label={`Putar audio ${item.kanji} (${item.yomikata})`}
                    >
                      <Volume2 className="h-4 w-4" />
                    </button>
                  </div>

                  <p className="font-jp mt-3 text-3xl font-semibold tracking-tight text-zinc-100">
                    {item.kanji}
                  </p>
                  <p className="font-jp mt-1.5 text-sm font-medium text-indigo-300">
                    {item.yomikata}
                  </p>
                  <p className="mt-1 text-sm text-zinc-300">{item.imi}</p>
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-zinc-800/80 pt-3">
                  <button
                    type="button"
                    onClick={() => onToggleMemorized(item.no)}
                    className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      permanent
                        ? "bg-sky-500/15 text-sky-300 hover:bg-sky-500/25"
                        : memorized
                        ? "bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                        : "bg-zinc-800 text-zinc-300 hover:bg-zinc-700"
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
                    <span className="inline-flex items-center gap-1 text-[11px] text-sky-400">
                      <InfinityIcon className="h-3 w-3" />
                      Permanen
                    </span>
                  )}
                  {memorized && !permanent && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400/90">
                      <Clock className="h-3 w-3" />
                      {formatRemainingTime(remaining)}
                    </span>
                  )}
                  {!memorized && due && (
                    <span className="inline-flex items-center gap-1 text-[11px] text-amber-400">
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
