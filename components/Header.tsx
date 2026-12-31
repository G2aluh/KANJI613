"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  BookOpen,
  Clock,
  RotateCcw,
  Search,
  X,
} from "lucide-react";

interface HeaderProps {
  totalItems: number;
  totalMemorized: number;
  totalDueReview: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onResetProgress: () => void;
  mounted: boolean;
}

export function Header({
  totalItems,
  totalMemorized,
  totalDueReview,
  searchQuery,
  onSearchChange,
  onResetProgress,
  mounted,
}: HeaderProps) {
  const [showResetModal, setShowResetModal] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const percent = totalItems > 0 ? Math.round((totalMemorized / totalItems) * 100) : 0;

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        searchRef.current?.focus();
      } else if (e.key === "Escape" && showResetModal) {
        setShowResetModal(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showResetModal]);

  const handleConfirmReset = () => {
    onResetProgress();
    setShowResetModal(false);
  };

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-zinc-800/80 bg-[#09090b]/90 backdrop-blur-md">
        <div className="mx-auto max-w-6xl px-4 py-3.5 sm:px-6">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            {/* Brand + Progress */}
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-500/15 text-indigo-400 ring-1 ring-indigo-500/30">
                  <BookOpen className="h-5 w-5" />
                </div>
                <div>
                  <h1 className="text-base font-semibold tracking-tight text-zinc-100 sm:text-lg">
                    Kanji 613
                  </h1>
                  <p className="text-xs text-zinc-400">
                    Belajar mandiri • 21 halaman
                  </p>
                </div>
              </div>

              {/* Mobile reset button */}
              <button
                type="button"
                onClick={() => setShowResetModal(true)}
                className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-400 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-400 md:hidden"
                title="Reset Progress"
                aria-label="Reset Progress"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            {/* Search + Desktop Reset */}
            <div className="flex items-center gap-2.5 md:w-[400px] lg:w-[460px]">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-500" />
                <input
                  ref={searchRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder="Cari kanji, yomikata, atau arti..."
                  className="h-10 w-full rounded-xl border border-zinc-800 bg-zinc-900/90 pl-9 pr-9 text-sm text-zinc-100 placeholder-zinc-500 transition-colors focus:border-indigo-500/60 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => onSearchChange("")}
                    className="absolute right-2.5 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-zinc-400 transition-colors hover:bg-zinc-800 hover:text-zinc-200"
                    aria-label="Hapus pencarian"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <kbd className="pointer-events-none absolute right-3 top-1/2 hidden -translate-y-1/2 rounded border border-zinc-700/80 bg-zinc-800/80 px-1.5 py-0.5 text-[10px] font-medium text-zinc-400 sm:inline-block">
                    /
                  </kbd>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowResetModal(true)}
                className="hidden h-10 shrink-0 items-center gap-1.5 rounded-xl border border-zinc-800 bg-zinc-900 px-3 text-xs font-medium text-zinc-400 transition-colors hover:border-rose-500/40 hover:bg-rose-500/10 hover:text-rose-300 md:inline-flex"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>

          {/* Overall Progress Bar */}
          <div className="mt-3 flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="font-medium text-zinc-200">
                  {mounted ? totalMemorized : 0} / {totalItems} Kanji Hafal
                </span>
                <span className="text-zinc-500">({mounted ? percent : 0}%)</span>
              </div>
              {mounted && totalDueReview > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-400 ring-1 ring-amber-500/20">
                  <Clock className="h-3 w-3" />
                  {totalDueReview} perlu review ulang
                </span>
              )}
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800/90">
              <motion.div
                className="h-full rounded-full bg-gradient-to-r from-indigo-500 via-violet-500 to-emerald-500"
                initial={{ width: 0 }}
                animate={{ width: `${mounted ? percent : 0}%` }}
                transition={{ duration: 0.45, ease: "easeOut" }}
              />
            </div>
          </div>
        </div>
      </header>

      {/* Reset Confirmation Modal */}
      <AnimatePresence>
        {showResetModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
            onClick={() => setShowResetModal(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 10 }}
              transition={{ duration: 0.18 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-2xl border border-zinc-800 bg-zinc-900 p-6 shadow-2xl"
              role="dialog"
              aria-modal="true"
              aria-labelledby="reset-modal-title"
            >
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <h2
                id="reset-modal-title"
                className="mt-4 text-base font-semibold text-zinc-100"
              >
                Reset semua progress hafalan?
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">
                Semua catatan kanji yang sudah ditandai hafal ({totalMemorized}{" "}
                aktif{totalDueReview > 0 ? `, ${totalDueReview} menunggu review` : ""}) akan
                dihapus dari perangkat ini. Tindakan ini tidak dapat dibatalkan.
              </p>
              <div className="mt-6 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setShowResetModal(false)}
                  className="h-10 rounded-xl border border-zinc-700 bg-zinc-800/80 px-4 text-sm font-medium text-zinc-200 transition-colors hover:bg-zinc-800"
                >
                  Batal
                </button>
                <button
                  type="button"
                  onClick={handleConfirmReset}
                  className="h-10 rounded-xl bg-rose-600 px-4 text-sm font-medium text-white transition-colors hover:bg-rose-500"
                >
                  Ya, Reset
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
