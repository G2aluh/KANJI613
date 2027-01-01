"use client";

import { useState } from "react";
import { Check, Grid2X2, Rows3 } from "lucide-react";
import type { LevelConfig } from "@/types/kanji";

interface PageSelectorProps {
  level: LevelConfig;
  currentPage: number;
  onSelectPage: (page: number) => void;
  getPageStats: (page: number) => {
    total: number;
    memorized: number;
    permanent: number;
    due: number;
  };
}

export function PageSelector({
  level,
  currentPage,
  onSelectPage,
  getPageStats,
}: PageSelectorProps) {
  const [expanded, setExpanded] = useState(false);

  return (
    <section className="clay-surface rounded-[26px] p-3 sm:rounded-[28px] sm:p-4">
      <div className="mb-2 flex items-center justify-between gap-2 sm:mb-3">
        <div className="flex min-w-0 items-center gap-2">
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#9A94B0] sm:text-xs">
            Pilih Halaman
          </span>
          <span className="clay-inset rounded-full px-2 py-0.5 text-[10px] font-bold text-[#F4F2FA] sm:px-2.5 sm:text-[11px]">
            {currentPage}/{level.totalPages}
          </span>
          <span
            className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-300/90 sm:text-[11px]"
            title="Titik kuning menandakan ada kanji yang perlu di-review ulang"
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full bg-amber-400"
              aria-hidden="true"
            />
            <span className="hidden sm:inline">Perlu review</span>
            <span className="sm:hidden">Review</span>
          </span>
        </div>

        <button
          type="button"
          onClick={() => setExpanded((prev) => !prev)}
          className="clay-elevated clay-pressable inline-flex h-8 shrink-0 items-center gap-1.5 rounded-full px-2.5 text-[11px] font-bold text-[#9A94B0] sm:h-9 sm:px-3 sm:text-xs"
        >
          {expanded ? (
            <>
              <Rows3 className="h-3.5 w-3.5" />
              <span>Baris</span>
            </>
          ) : (
            <>
              <Grid2X2 className="h-3.5 w-3.5" />
              <span>Grid {level.totalPages}</span>
            </>
          )}
        </button>
      </div>

      <div
        className={
          expanded
            ? "grid grid-cols-4 gap-2 sm:grid-cols-7 lg:grid-cols-11"
            : "no-scrollbar flex gap-2 overflow-x-auto pb-0.5"
        }
      >
        {level.pages.map((p) => {
          const stats = getPageStats(p.page);
          const isActive = p.page === currentPage;
          const isAllPermanent = stats.total > 0 && stats.permanent === stats.total;
          const isComplete = stats.total > 0 && stats.memorized === stats.total;
          const progressPct =
            stats.total > 0 ? Math.round((stats.memorized / stats.total) * 100) : 0;

          return (
            <button
              key={p.page}
              type="button"
              onClick={() => onSelectPage(p.page)}
              className={`relative flex min-h-[52px] min-w-[56px] shrink-0 cursor-pointer flex-col items-center justify-center rounded-[16px] px-2 py-1.5 text-center sm:min-h-[58px] sm:min-w-[60px] sm:rounded-[18px] sm:px-2.5 sm:py-2 ${
                isActive
                  ? "text-[#F4F2FA]"
                  : isAllPermanent
                  ? "border border-sky-500/40 bg-sky-500/15 text-sky-300"
                  : isComplete
                  ? "border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                  : "clay-elevated text-[#F4F2FA]/85"
              }`}
              style={
                isActive
                  ? {
                      background: level.accentBarStyle,
                      boxShadow:
                        "inset 1.5px 1.5px 3px rgba(255,255,255,0.24), inset -2px -3px 6px rgba(0,0,0,0.35), 0 6px 14px rgba(0,0,0,0.35)",
                    }
                  : undefined
              }
              title={`Halaman ${p.page}: ${stats.memorized}/${stats.total} hafal${
                stats.permanent > 0 ? ` (${stats.permanent} hafal)` : ""
              }${stats.due > 0 ? `, ${stats.due} perlu review` : ""}`}
            >
              {/* Due review indicator dot */}
              {stats.due > 0 && !isComplete && (
                <span
                  className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-amber-400 shadow"
                  aria-hidden="true"
                />
              )}

              <div className="flex items-center gap-1 text-xs font-extrabold">
                <span>{p.page}</span>
                
              </div>

              <span
                className={`mt-0.5 text-[10px] font-bold ${
                  isActive ? "text-white/80" : "text-[#9A94B0]"
                }`}
              >
                {stats.memorized}/{stats.total}
              </span>

              {/* Mini inset progress bar */}
              <div className="mt-1.5 h-1.5 w-full overflow-hidden rounded-full bg-black/35">
                <div
                  className={`h-full rounded-full transition-all duration-300 ${
                    isActive
                      ? "bg-white"
                      : isAllPermanent
                      ? "bg-sky-400"
                      : isComplete
                      ? "bg-emerald-400"
                      : "bg-white/60"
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
