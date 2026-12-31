"use client";

import { useState } from "react";
import { Check, Grid2X2, Rows3 } from "lucide-react";
import { allKanjiPages } from "@/lib/kanji-data";

interface PageSelectorProps {
  currentPage: number;
  onSelectPage: (page: number) => void;
  getPageStats: (page: number) => { total: number; memorized: number; due: number };
}

export function PageSelector({
  currentPage,
  onSelectPage,
  getPageStats,
}: PageSelectorProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="rounded-2xl border border-zinc-800/90 bg-zinc-900/50 p-3 sm:p-4">
      <div className="mb-2.5 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            Pilih Halaman
          </span>
          <span className="rounded-md bg-zinc-800 px-2 py-0.5 text-[11px] font-medium text-zinc-300">
            Hal. {currentPage} / {allKanjiPages.length}
          </span>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs font-medium text-zinc-400 transition-colors hover:border-zinc-700 hover:text-zinc-200"
        >
          {expanded ? (
            <>
              <Rows3 className="h-3.5 w-3.5" />
              <span>Baris</span>
            </>
          ) : (
            <>
              <Grid2X2 className="h-3.5 w-3.5" />
              <span>Grid 21</span>
            </>
          )}
        </button>
      </div>

      <div
        className={
          expanded
            ? "grid grid-cols-4 gap-2 sm:grid-cols-7 lg:grid-cols-11"
            : "custom-scrollbar flex gap-2 overflow-x-auto pb-1.5"
        }
      >
        {allKanjiPages.map((p) => {
          const stats = getPageStats(p.page);
          const isActive = p.page === currentPage;
          const isComplete = stats.total > 0 && stats.memorized === stats.total;
          const progressPct =
            stats.total > 0 ? Math.round((stats.memorized / stats.total) * 100) : 0;

          return (
            <button
              key={p.page}
              type="button"
              onClick={() => onSelectPage(p.page)}
              className={`group relative flex min-w-[58px] shrink-0 flex-col items-center justify-center rounded-xl border px-2.5 py-2 text-center transition-all ${
                isActive
                  ? "border-indigo-500/80 bg-indigo-500/15 text-indigo-200 shadow-sm shadow-indigo-500/10"
                  : isComplete
                  ? "border-emerald-500/40 bg-emerald-500/10 text-emerald-300 hover:border-emerald-500/60"
                  : "border-zinc-800 bg-zinc-900/90 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800/80"
              }`}
              title={`Halaman ${p.page}: ${stats.memorized}/${stats.total} hafal${
                stats.due > 0 ? `, ${stats.due} perlu review` : ""
              }`}
            >
              {/* Due review indicator dot */}
              {stats.due > 0 && !isComplete && (
                <span
                  className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full bg-amber-400"
                  aria-hidden="true"
                />
              )}

              <div className="flex items-center gap-1 text-xs font-semibold">
                <span>{p.page}</span>
                {isComplete && <Check className="h-3 w-3 text-emerald-400" />}
              </div>

              <span className="mt-0.5 text-[10px] text-zinc-500 group-hover:text-zinc-400">
                {stats.memorized}/{stats.total}
              </span>

              {/* Mini progress bar */}
              <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-zinc-800">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isComplete
                      ? "bg-emerald-500"
                      : isActive
                      ? "bg-indigo-400"
                      : "bg-violet-500/80"
                  }`}
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
