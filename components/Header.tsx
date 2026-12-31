"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Clock,
  Flower2,
  Infinity as InfinityIcon,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { LEVEL_ORDER, LEVELS } from "@/lib/kanji-data";
import type { LevelConfig } from "@/types/kanji";

interface HeaderProps {
  level: LevelConfig;
  totalMemorized: number;
  totalPermanent: number;
  totalDueReview: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onResetCurrentLevel: () => void;
  onResetAllLevels: () => void;
  mounted: boolean;
}

export function Header({
  level,
  totalMemorized,
  totalPermanent,
  totalDueReview,
  searchQuery,
  onSearchChange,
  onResetCurrentLevel,
  onResetAllLevels,
  mounted,
}: HeaderProps) {
  const [showResetModal, setShowResetModal] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);

  const percent =
    level.totalItems > 0
      ? Math.round((totalMemorized / level.totalItems) * 100)
      : 0;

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

  return (
    <>
      <header className="sticky top-0 z-30 border-b border-white/[0.06] bg-[#0D0C14]/95">
        <div className="mx-auto max-w-6xl px-3.5 py-3 sm:px-6 sm:py-3.5">
          <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
            {/* Brand + Level Switcher */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 sm:gap-3">
                <Link
                  href="/"
                  className="clay-pressable flex items-center gap-2.5 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C63C9]"
                  title="Kembali ke Home Shikashi"
                >
                  <div
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-[#F4F2FA] shadow-lg"
                    style={{
                      background: level.accentBarStyle,
                      boxShadow: `inset 1.5px 1.5px 3px rgba(255,255,255,0.28), inset -2px -3px 5px rgba(0,0,0,0.35), 0 6px 14px rgba(0,0,0,0.4)`,
                    }}
                  >
                    <Flower2 className="h-5 w-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="block text-base font-extrabold leading-tight tracking-tight text-[#F4F2FA]">
                      Shikashi
                    </span>
                    <span className="block text-[11px] font-medium text-[#9A94B0]">
                      {level.title}
                    </span>
                  </div>
                </Link>

                {/* Switch Level Pills */}
                <nav
                  aria-label="Pilih level kanji"
                  className="clay-inset ml-1 inline-flex items-center gap-1 rounded-full p-1"
                >
                  {LEVEL_ORDER.map((id) => {
                    const item = LEVELS[id];
                    const active = id === level.id;
                    return (
                      <Link
                        key={id}
                        href={item.href}
                        className={`clay-pressable inline-flex h-8 min-w-[40px] items-center justify-center rounded-full px-2.5 text-xs font-bold transition-colors sm:px-3 ${
                          active
                            ? "text-[#F4F2FA]"
                            : "text-[#9A94B0]"
                        }`}
                        style={
                          active
                            ? {
                                background: item.accentBarStyle,
                                boxShadow:
                                  "inset 1px 1px 2px rgba(255,255,255,0.25), 0 3px 8px rgba(0,0,0,0.35)",
                              }
                            : undefined
                        }
                      >
                        {item.shortLabel}
                      </Link>
                    );
                  })}
                </nav>
              </div>

              {/* Mobile reset button */}
              <button
                type="button"
                onClick={() => setShowResetModal(true)}
                className="clay-elevated clay-pressable inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl text-[#9A94B0] md:hidden"
                title="Reset Progress"
                aria-label="Reset Progress"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>

            {/* Search + Desktop Reset */}
            <div className="flex items-center gap-2.5 md:w-[370px] lg:w-[440px]">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A94B0]" />
                <input
                  ref={searchRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={`Cari kanji, bacaan, arti di ${level.shortLabel}...`}
                  className="clay-inset h-11 w-full rounded-full pl-10 pr-10 text-sm text-[#F4F2FA] placeholder-[#9A94B0]/70 transition-all focus:outline-none focus:ring-2 focus:ring-white/15"
                />
                {searchQuery ? (
                  <button
                    type="button"
                    onClick={() => onSearchChange("")}
                    className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#9A94B0] transition-colors"
                    aria-label="Hapus pencarian"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <kbd className="pointer-events-none absolute right-3.5 top-1/2 hidden -translate-y-1/2 rounded-md border border-white/10 bg-[#211E33] px-1.5 py-0.5 text-[10px] font-bold text-[#9A94B0] sm:inline-block">
                    /
                  </kbd>
                )}
              </div>

              <button
                type="button"
                onClick={() => setShowResetModal(true)}
                className="clay-elevated clay-pressable hidden h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-xs font-bold text-[#9A94B0] md:inline-flex"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>

          {/* Inset Pill Progress Bar */}
          <div className="mt-3 flex flex-col gap-1.5">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-bold text-[#F4F2FA]">
                  {mounted ? totalMemorized : 0} / {level.totalItems} Hafal
                </span>
                <span className="text-[#9A94B0]">({mounted ? percent : 0}%)</span>
                {mounted && totalPermanent > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-500/15 px-2 py-0.5 text-[11px] font-bold text-sky-300">
                    <InfinityIcon className="h-3 w-3" />
                    {totalPermanent} permanen
                  </span>
                )}
              </div>

              {mounted && totalDueReview > 0 && (
                <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300">
                  <Clock className="h-3 w-3" />
                  {totalDueReview} perlu review ulang
                </span>
              )}
            </div>
            <div className="clay-inset h-2.5 w-full overflow-hidden rounded-full p-0.5">
              <motion.div
                className="h-full rounded-full"
                style={{ background: level.accentBarStyle }}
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
              className="clay-surface w-full max-w-sm rounded-[30px] p-6"
              role="dialog"
              aria-modal="true"
              aria-labelledby="reset-modal-title"
            >
              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-500/15 text-rose-400 ring-1 ring-rose-500/30">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <h2
                id="reset-modal-title"
                className="mt-4 text-lg font-extrabold text-[#F4F2FA]"
              >
                Reset progress hafalan?
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-[#9A94B0]">
                Pilih ingin mereset hanya{" "}
                <span className="font-bold text-[#F4F2FA]">{level.title}</span>{" "}
                ({totalMemorized} hafal) atau seluruh level (JFT, N5, dan N4).
                Tindakan ini tidak dapat dibatalkan.
              </p>

              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onResetCurrentLevel();
                    setShowResetModal(false);
                  }}
                  className="clay-pressable h-11 w-full rounded-[18px] bg-rose-600 px-4 text-sm font-bold text-white shadow-lg"
                >
                  Reset {level.title} Saja
                </button>
                <button
                  type="button"
                  onClick={() => {
                    onResetAllLevels();
                    setShowResetModal(false);
                  }}
                  className="clay-elevated clay-pressable h-11 w-full rounded-[18px] px-4 text-sm font-bold text-rose-300"
                >
                  Reset Semua Level (JFT, N5, N4)
                </button>
                <button
                  type="button"
                  onClick={() => setShowResetModal(false)}
                  className="clay-pressable h-11 w-full rounded-[18px] px-4 text-sm font-bold text-[#9A94B0]"
                >
                  Batal
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
