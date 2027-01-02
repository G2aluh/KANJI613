"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  AlertTriangle,
  Clock,
  Flower2,
  RotateCcw,
  Search,
  X,
} from "lucide-react";
import { LEVEL_ORDER, LEVELS } from "@/lib/kanji-data";
import { CUSTOM_ACCENT } from "@/lib/custom-level";
import type { LevelConfig } from "@/types/kanji";

interface HeaderProps {
  level: LevelConfig;
  totalMemorized: number;
  totalPermanent?: number;
  totalDueReview: number;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onReviewClick?: () => void;
  onResetCurrentLevel: () => void;
  onResetAllLevels: () => void;
  mounted: boolean;
}

export function Header({
  level,
  totalMemorized,
  totalDueReview,
  searchQuery,
  onSearchChange,
  onReviewClick,
  onResetCurrentLevel,
  onResetAllLevels,
  mounted,
}: HeaderProps) {
  const [showResetModal, setShowResetModal] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const mobileSearchRef = useRef<HTMLInputElement>(null);

  const percent =
    level.totalItems > 0
      ? Math.round((totalMemorized / level.totalItems) * 100)
      : 0;

  const isMobileSearchVisible = mobileSearchOpen || Boolean(searchQuery);

  useEffect(() => {
    if (mobileSearchOpen) {
      mobileSearchRef.current?.focus();
    }
  }, [mobileSearchOpen]);

  useEffect(() => {
    function handleKeyDown(e: KeyboardEvent) {
      if (
        e.key === "/" &&
        document.activeElement?.tagName !== "INPUT" &&
        document.activeElement?.tagName !== "TEXTAREA"
      ) {
        e.preventDefault();
        if (window.innerWidth < 768) {
          setMobileSearchOpen(true);
        } else {
          searchRef.current?.focus();
        }
      } else if (e.key === "Escape" && showResetModal) {
        setShowResetModal(false);
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [showResetModal]);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-white/[0.08] bg-[#0D0C14] shadow-[0_6px_18px_rgba(0,0,0,0.45)]">
        <div className="mx-auto max-w-6xl px-3.5 py-2.5 sm:px-6 sm:py-2.5">
          <div className="flex flex-col gap-2 md:flex-row md:items-center md:justify-between md:gap-3">
            {/* Brand + Level Switcher + Mobile Action Icons */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 sm:gap-3">
                <Link
                  href="/"
                  className="clay-pressable flex items-center gap-2 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7C63C9]"
                  title="Kembali ke Home Shikashi"
                >
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl text-[#F4F2FA] shadow-lg sm:h-10 sm:w-10"
                    style={{
                      background: level.accentBarStyle,
                      boxShadow: `inset 1.5px 1.5px 3px rgba(255,255,255,0.28), inset -2px -3px 5px rgba(0,0,0,0.35), 0 6px 14px rgba(0,0,0,0.4)`,
                    }}
                  >
                    <Flower2 className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                  </div>
                  <div className="min-w-0">
                    <span className="block whitespace-nowrap text-sm font-extrabold leading-tight tracking-tight text-[#F4F2FA] sm:text-base">
                      Shikashi
                    </span>
                    <span className="hidden whitespace-nowrap text-[10px] font-medium text-[#9A94B0] sm:block sm:text-[11px]">
                      {level.title}
                    </span>
                  </div>
                </Link>

                {/* Switch Level Pills */}
                <nav
                  aria-label="Pilih level kanji"
                  className="clay-inset ml-0.5 inline-flex items-center gap-0.5 rounded-full p-0.5 sm:ml-1 sm:gap-1 sm:p-1"
                >
                  {LEVEL_ORDER.map((id) => {
                    const item = LEVELS[id];
                    const active = id === level.id;
                    return (
                      <Link
                        key={id}
                        href={item.href}
                        className={`clay-pressable inline-flex h-7 min-w-[34px] items-center justify-center rounded-full px-1.5 text-[11px] font-bold transition-colors sm:h-8 sm:min-w-[40px] sm:px-3 sm:text-xs ${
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
                  <Link
                    href="/custom"
                    className={`clay-pressable inline-flex h-7 min-w-[44px] items-center justify-center rounded-full px-2 text-[11px] font-bold transition-colors sm:h-8 sm:px-3 sm:text-xs ${
                      level.id === "custom" ? "text-[#F4F2FA]" : "text-[#9A94B0]"
                    }`}
                    style={
                      level.id === "custom"
                        ? {
                            background: CUSTOM_ACCENT.barStyle,
                            boxShadow:
                              "inset 1px 1px 2px rgba(255,255,255,0.25), 0 3px 8px rgba(0,0,0,0.35)",
                          }
                        : undefined
                    }
                  >
                    Kustom
                  </Link>
                </nav>
              </div>

              {/* Mobile Search & Reset icon buttons */}
              <div className="flex items-center gap-1.5 md:hidden">
                <button
                  type="button"
                  onClick={() => {
                    if (isMobileSearchVisible && !searchQuery) {
                      setMobileSearchOpen(false);
                    } else if (isMobileSearchVisible && searchQuery) {
                      onSearchChange("");
                      setMobileSearchOpen(false);
                    } else {
                      setMobileSearchOpen(true);
                    }
                  }}
                  className={`clay-pressable inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl ${
                    isMobileSearchVisible
                      ? "text-white"
                      : "clay-elevated text-[#9A94B0]"
                  }`}
                  style={
                    isMobileSearchVisible
                      ? { background: level.accentBarStyle }
                      : undefined
                  }
                  title={isMobileSearchVisible ? "Tutup Pencarian" : "Cari Kanji"}
                  aria-label={isMobileSearchVisible ? "Tutup Pencarian" : "Cari Kanji"}
                >
                  {isMobileSearchVisible ? (
                    <X className="h-4 w-4" />
                  ) : (
                    <Search className="h-4 w-4" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowResetModal(true)}
                  className="clay-elevated clay-pressable inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl text-[#9A94B0]"
                  title="Reset Progress"
                  aria-label="Reset Progress"
                >
                  <RotateCcw className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Collapsible Mobile Search Bar */}
            {isMobileSearchVisible && (
              <div className="relative md:hidden">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A94B0]" />
                <input
                  ref={mobileSearchRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => onSearchChange(e.target.value)}
                  placeholder={`Cari kanji, bacaan, arti di ${level.shortLabel}...`}
                  className="clay-inset h-10 w-full rounded-full pl-10 pr-10 text-sm text-[#F4F2FA] placeholder-[#9A94B0]/70 focus:outline-none focus:ring-2 focus:ring-white/15"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => onSearchChange("")}
                    className="absolute right-2.5 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded-full text-[#9A94B0]"
                    aria-label="Hapus pencarian"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}

            {/* Desktop Search + Reset */}
            <div className="hidden items-center gap-2.5 md:flex md:w-[370px] lg:w-[440px]">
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
                className="clay-elevated clay-pressable inline-flex h-11 shrink-0 items-center gap-1.5 rounded-full px-4 text-xs font-bold text-[#9A94B0]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Reset
              </button>
            </div>
          </div>

          {/* Inset Pill Progress Bar */}
          <div className="mt-2 flex flex-col gap-1 sm:mt-2 sm:gap-1">
            <div className="flex items-center justify-between gap-2 text-xs">
              <div className="flex items-center gap-1.5">
                <span className="font-bold text-[#F4F2FA]">
                  {mounted ? totalMemorized : 0} / {level.totalItems} Hafal
                </span>
                <span className="text-[#9A94B0]">({mounted ? percent : 0}%)</span>
              </div>

              {mounted && totalDueReview > 0 && (
                <button
                  type="button"
                  onClick={onReviewClick}
                  title="Tampilkan kanji yang perlu di-review ulang"
                  className="inline-flex cursor-pointer items-center gap-1 rounded-full bg-amber-500/15 px-2.5 py-0.5 text-[11px] font-bold text-amber-300 ring-1 ring-amber-400/25"
                >
                  <Clock className="h-3 w-3" />
                  {totalDueReview} perlu review
                </button>
              )}
            </div>
            <div className="clay-inset h-2 w-full overflow-hidden rounded-full p-0.5 sm:h-2.5">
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
